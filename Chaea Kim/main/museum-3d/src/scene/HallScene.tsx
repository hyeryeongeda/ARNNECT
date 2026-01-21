import { Environment, Html, ContactShadows, CameraControls } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useMuseumStore } from "../store/museumStore";
import type { StandId } from "../store/museumStore";

type Stand = {
  id: StandId;
  label: string;
  pos: [number, number, number];
  lookAt: [number, number, number];
};

export default function HallScene() {
  const controls = useRef<CameraControls | null>(null);
  const select = useMuseumStore((s) => s.select);

  // 임시 “스탠드” 배치 (나중에 GLB에 맞춰 좌표만 조정)
  const stands: Stand[] = useMemo(
    () => [
      { id: "youth", label: "Youth 1917–1941", pos: [-3, 1, 0], lookAt: [-3, 1, -2] },
      { id: "war", label: "War 1941–1945", pos: [-1.5, 1, -1], lookAt: [-1.5, 1, -3] },
      { id: "beginning", label: "Beginning 1945–1950", pos: [0, 1, -1.5], lookAt: [0, 1, -4] },
      { id: "chairman", label: "Chairman 1950–1959", pos: [1.5, 1, -1], lookAt: [1.5, 1, -3] },
      { id: "firstSecretary", label: "First secretary 1959–1983", pos: [3, 1, 0], lookAt: [3, 1, -2] },
    ],
    []
  );

  const focusStand = async (s: Stand) => {
    const c = controls.current;
    if (!c) return;

    // 카메라 이동(“unusual navigation” 느낌의 스냅/트랜지션)
    // CameraControls 자체 애니메이션 + gsap로 미세 튜닝 가능
    await c.setLookAt(
      s.pos[0], s.pos[1], s.pos[2],
      s.lookAt[0], s.lookAt[1], s.lookAt[2],
      true
    );

    // 클릭 후 상세 패널 오픈
    select(s.id);
  };

  return (
    <>
      {/* 조명/무드 */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 8, 4]} intensity={1.2} castShadow />

      <Environment preset="city" />

      {/* 카메라 컨트롤: 드래그로 둘러보기 + 각도 제한 */}
      <CameraControls
        ref={controls}
        enabled
        // 각도/거리 제한으로 “전시홀” 느낌 유지
        minPolarAngle={THREE.MathUtils.degToRad(65)}
        maxPolarAngle={THREE.MathUtils.degToRad(95)}
        minDistance={3}
        maxDistance={10}
        truckSpeed={0} // 평면 이동(트럭) 막아 “고정된 관람” 무드
      />

      {/* 임시 홀(바닥/벽) — 나중에 GLB로 교체 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#10131a" roughness={0.9} metalness={0.0} />
      </mesh>

      {/* 스탠드(핫스팟): 보이지 않는 콜라이더 + 라벨 */}
      {stands.map((s) => (
        <group key={s.id} position={s.pos}>
          <mesh
            onPointerEnter={() => (document.body.style.cursor = "pointer")}
            onPointerLeave={() => (document.body.style.cursor = "default")}
            onPointerDown={() => focusStand(s)}
          >
            <boxGeometry args={[0.8, 1.2, 0.6]} />
            <meshStandardMaterial color="#22283a" roughness={0.8} />
          </mesh>

          <Html center distanceFactor={10} style={{ pointerEvents: "none" }}>
            <div
              style={{
                padding: "6px 10px",
                borderRadius: 999,
                background: "rgba(0,0,0,0.55)",
                color: "white",
                fontSize: 12,
                whiteSpace: "nowrap",
                border: "1px solid rgba(255,255,255,0.12)",
                backdropFilter: "blur(6px)",
              }}
            >
              {s.label}
            </div>
          </Html>
        </group>
      ))}

      <ContactShadows opacity={0.35} scale={20} blur={2} far={10} />
    </>
  );
}
