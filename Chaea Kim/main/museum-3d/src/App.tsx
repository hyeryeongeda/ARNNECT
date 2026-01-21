import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import HallScene from "./scene/HallScene";
import OverlayUI from "./ui/OverlayUI";

export default function App() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.6, 6], fov: 45, near: 0.1, far: 200 }}
      >
        <color attach="background" args={["#0b0c10"]} />
        <fog attach="fog" args={["#0b0c10", 8, 30]} />
        <Suspense fallback={null}>
          <HallScene />
        </Suspense>
      </Canvas>

      <OverlayUI />
    </div>
  );
}
