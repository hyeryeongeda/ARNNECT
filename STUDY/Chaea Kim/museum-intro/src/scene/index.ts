// src/scene/index.ts
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import gsap from "gsap";

import type { UiApi } from "../ui";
import type { Mode } from "./state";

import { loadMuseumExterior } from "./exterior";
import { runEnterSequence } from "./enterSequence";
import { frameFrontView } from "./math";
import { mountExhibition } from "../exhibition/mount";

export function createScene(canvas: HTMLCanvasElement, ui: UiApi) {
  const uiAny = ui as any;
  const uiCall = (name: string, ...args: any[]) => {
    const fn = uiAny?.[name];
    if (typeof fn === "function") fn(...args);
  };

  // =========================
  // Renderer (투명)
  // =========================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  // =========================
  // Scene
  // =========================
  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = null;

  // =========================
  // Camera / Controls (✅ window 기준)
  // =========================
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 4000);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;

  // ✅ 외부에서 줌/회전 가능하도록 원복
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.minPolarAngle = THREE.MathUtils.degToRad(25);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(80);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 0.6);
  sun.position.set(10, 20, 10);
  scene.add(sun);

  // =========================
  // State
  // =========================
  const exterior = new THREE.Group();
  scene.add(exterior);

  let mode: Mode = "EXTERIOR";
  let isAnimating = false;
  let glbLoaded = false;

  let animationMixer: THREE.AnimationMixer | null = null;
  let doorAnimationAction: THREE.AnimationAction | null = null;
  let museumScene: THREE.Object3D | null = null;
  let enterTimeline: any = null;

  const exteriorStart = {
    cam: new THREE.Vector3(),
    target: new THREE.Vector3(),
    exposure: renderer.toneMappingExposure,
  };

  const artUrl = (n: number) => new URL(`../exhibition/img/a${n}.jpg`, import.meta.url).toString();

  const exhibition = mountExhibition(document.body, {
    defaultRooms: [
      {
        back: [],
        left: [],
        right: [],
        slide: { nameLines: ["welcome", "reception"], title: "Reception", roomLabel: "reception", date: "2026.01.26" },
        subject: "reception",
        location: "Welcome Desk",
      },
      {
        back: [artUrl(9), artUrl(10)],
        left: [artUrl(1), artUrl(2), artUrl(3)],
        right: [artUrl(4), artUrl(5), artUrl(6)],
        slide: { nameLines: ["main", "room"], title: "Room 1", roomLabel: "room1", date: "2026.01.26" },
        subject: "room1",
        location: "",
      },
      {
        back: [artUrl(11), artUrl(12)],
        left: [artUrl(7), artUrl(8), artUrl(1)],
        right: [artUrl(2), artUrl(3), artUrl(4)],
        slide: { nameLines: ["sub", "room"], title: "Room 2", roomLabel: "room2", date: "2026.01.26" },
        subject: "room2",
        location: "",
      },
    ],
    onExit: () => {
      if (mode !== ("EXHIBITION_CSS" as Mode)) return;
      restoreExterior();
    },
    onOpenArtwork: ({ roomIndex, side, src }) => {
      const q = new URLSearchParams({ room: String(roomIndex), side, src });
      history.pushState(null, "", `/artwork?${q.toString()}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    },
  });

  function applyExteriorBackground() {
    scene.background = null;
    scene.fog = null;
    renderer.setClearColor(0x000000, 0);
    renderer.toneMappingExposure = exteriorStart.exposure;
  }

  function restoreExterior() {
    mode = "TRANSITION";
    isAnimating = true;

    if (enterTimeline) {
      enterTimeline.kill();
      enterTimeline = null;
    }

    gsap.killTweensOf(scene);
    gsap.killTweensOf(renderer);
    gsap.killTweensOf(camera);
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    exhibition.hide();
    canvas.style.display = "block";
    exterior.visible = true;

    if (doorAnimationAction) {
      doorAnimationAction.stop();
      doorAnimationAction.time = 0;
    }

    applyExteriorBackground();

    camera.position.copy(exteriorStart.cam);
    controls.target.copy(exteriorStart.target);

    controls.enableZoom = false;
    controls.enableRotate = false;
    controls.update();

    uiCall("setHeroVisible", true);
    uiCall("setEnterEnabled", true, "Hold for 1s");

    uiCall("flash", 1);
    requestAnimationFrame(() => {
      uiCall("flash", 0);
      applyExteriorBackground();
      mode = "EXTERIOR";
      isAnimating = false;
    });
  }

  (window as any).__SCENE_API__ = { restoreExterior };

  // UI init
  uiCall("setHeroVisible", true);
  uiCall("setLoadingVisible", true);
  uiCall("setLoadingProgress", 0);
  uiCall("setEnterEnabled", false, "Loading…");
  uiCall("flash", 0);

  // =========================
  // Load GLB
  // =========================
  loadMuseumExterior({
    parent: exterior,
    url: `${import.meta.env.BASE_URL}models/simu_museum.glb`,
    overrideFloorPattern: true,
    floorColor: "#f6f4ef",
    onProgress: (p01) => uiCall("setLoadingProgress", p01),
    onLoaded: (loadedScene, _museumBox, animations = []) => {
      museumScene = loadedScene;

      if (animations.length > 0) {
        animationMixer = new THREE.AnimationMixer(museumScene);
        const doorClip = animations.find((clip) => clip.name.toLowerCase().includes("door"));
        const clipToUse = doorClip ?? animations[0];
        if (clipToUse) {
          doorAnimationAction = animationMixer.clipAction(clipToUse);
          doorAnimationAction.setLoop(THREE.LoopOnce, 1);
          doorAnimationAction.clampWhenFinished = true;
        }
      }

      // ✅ 원래대로: 화면(윈도우) 기준 프레이밍
      const { dist } = frameFrontView(camera, controls, museumScene, {
        fill: 1.15,
        yawDeg: 270,
        pitchDeg: -12,
        lift: -0.05,
      });

      // ✅ 줌/회전 가능하도록 유지
      controls.enableZoom = true;
      controls.enableRotate = true;
      controls.minDistance = Math.max(3, dist * 0.3);
      controls.maxDistance = dist * 3.5;

      exteriorStart.cam.copy(camera.position);
      exteriorStart.target.copy(controls.target);
      exteriorStart.exposure = renderer.toneMappingExposure;

      glbLoaded = true;

      uiCall("setLoadingVisible", false);
      uiCall("setLoadingProgress", 1);
      uiCall("setEnterEnabled", true, "Hold for 1s");

      applyExteriorBackground();
      resize(); // 첫 사이즈 적용
    },
    onError: (err) => {
      console.error("museum glb load failed:", err);
      uiCall("setLoadingVisible", false);
      uiCall("setEnterEnabled", false, "Load failed");
    },
  });

  // =========================
  // Enter
  // =========================
  const enterHandler = () => {
    if (!glbLoaded) return;
    if (mode !== "EXTERIOR") return;
    if (isAnimating) return;

    isAnimating = true;
    mode = "TRANSITION";

    uiCall("setEnterEnabled", false, "Entering…");
    uiCall("setHeroVisible", false);

    const prevZoom = controls.enableZoom;
    const prevRot = controls.enableRotate;
    controls.enableZoom = false;
    controls.enableRotate = false;

    if (doorAnimationAction) {
      doorAnimationAction.reset();
      doorAnimationAction.play();
    }

    // (원래 너 코드처럼 딜레이가 있었으면 그대로 유지)
    setTimeout(() => {
      enterTimeline = runEnterSequence({
        camera,
        controls,
        renderer,
        scene,
        exterior,
        ui: { flash: (a) => uiCall("flash", a) },
        onSwap: async () => {
          canvas.style.display = "none";
          exterior.visible = false;
          exhibition.show();
        },
        onDone: () => {
          controls.enableZoom = prevZoom;
          controls.enableRotate = prevRot;

          mode = "EXHIBITION_CSS" as Mode;
          isAnimating = false;
        },
      });
    }, 1200);
  };

  ui.onEnterHold(enterHandler);

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (isAnimating) return;
    if (mode !== ("EXHIBITION_CSS" as Mode)) return;
    restoreExterior();
  });

  // =========================
  // Resize (✅ window 기준 원복)
  // =========================
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  window.addEventListener("resize", resize);
  resize();

  // =========================
  // Tick
  // =========================
  let lastTime = performance.now();
  function tick() {
    const now = performance.now();
    const delta = (now - lastTime) / 1000;
    lastTime = now;

    if (animationMixer) animationMixer.update(delta);

    controls.update();
    renderer.render(scene, camera);

    requestAnimationFrame(tick);
  }
  tick();
}
