// import { Canvas } from '@react-three/fiber';
// import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
// import * as THREE from 'three';

// // 바닥
// function Floor() {
//   return (
//     <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
//       <planeGeometry args={[30, 40]} />
//       <meshStandardMaterial color="#d4c4b0" />
//     </mesh>
//   );
// }

// // 벽
// interface WallProps {
//   position: [number, number, number];
//   rotation: [number, number, number];
//   width: number;
//   height: number;
// }

// function Wall({ position, rotation, width, height }: WallProps) {
//   return (
//     <mesh position={position} rotation={rotation} receiveShadow castShadow>
//       <boxGeometry args={[width, height, 0.5]} />
//       <meshStandardMaterial color="#e8dcc8" />
//     </mesh>
//   );
// }

// // 기둥
// interface ColumnProps {
//   position: [number, number, number];
// }

// function Column({ position }: ColumnProps) {
//   return (
//     <group position={position}>
//       {/* 기둥 본체 */}
//       <mesh castShadow>
//         <cylinderGeometry args={[0.4, 0.4, 6, 16]} />
//         <meshStandardMaterial color="#c9b8a0" />
//       </mesh>
//       {/* 기둥 상단 */}
//       <mesh position={[0, 3.3, 0]} castShadow>
//         <cylinderGeometry args={[0.6, 0.5, 0.6, 16]} />
//         <meshStandardMaterial color="#b8a890" />
//       </mesh>
//       {/* 기둥 하단 */}
//       <mesh position={[0, -3.3, 0]} castShadow>
//         <cylinderGeometry args={[0.5, 0.6, 0.6, 16]} />
//         <meshStandardMaterial color="#b8a890" />
//       </mesh>
//     </group>
//   );
// }

// // 그림
// interface PaintingProps {
//   position: [number, number, number];
//   rotation: [number, number, number];
//   title: string;
//   color: string;
// }

// function Painting({ position, rotation, title, color }: PaintingProps) {
//   return (
//     <group position={position} rotation={rotation}>
//       {/* 액자 */}
//       <mesh castShadow>
//         <boxGeometry args={[3, 4, 0.1]} />
//         <meshStandardMaterial color="#1a1a1a" />
//       </mesh>
//       {/* 캔버스 */}
//       <mesh position={[0, 0, 0.06]}>
//         <planeGeometry args={[2.6, 3.6]} />
//         <meshStandardMaterial color={color} />
//       </mesh>
//       {/* 제목 */}
//       <Text
//         position={[0, -2.5, 0.1]}
//         fontSize={0.2}
//         color="#333333"
//         anchorX="center"
//         anchorY="middle"
//       >
//         {title}
//       </Text>
//     </group>
//   );
// }

// // 천장
// function Ceiling() {
//   return (
//     <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7, 0]}>
//       <planeGeometry args={[30, 40]} />
//       <meshStandardMaterial color="#f5f0e8" />
//     </mesh>
//   );
// }

// // 페디먼트 (삼각형 장식)
// function Pediment() {
//   const shape = new THREE.Shape();
//   shape.moveTo(0, 0);
//   shape.lineTo(6, 0);
//   shape.lineTo(3, 2);
//   shape.lineTo(0, 0);

//   return (
//     <mesh position={[0, 7.5, -19.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
//       <extrudeGeometry args={[shape, { depth: 0.5, bevelEnabled: false }]} />
//       <meshStandardMaterial color="#c9b8a0" />
//     </mesh>
//   );
// }

// // 메인 박물관
// function Museum() {
//   return (
//     <>
//       {/* 조명 */}
//       <ambientLight intensity={0.4} />
//       <directionalLight
//         position={[10, 15, 5]}
//         intensity={0.8}
//         castShadow
//         shadow-mapSize-width={2048}
//         shadow-mapSize-height={2048}
//       />
//       <pointLight position={[0, 5, 0]} intensity={0.5} />
//       <pointLight position={[0, 5, -15]} intensity={0.5} />

//       {/* 바닥과 천장 */}
//       <Floor />
//       <Ceiling />

//       {/* 벽 */}
//       <Wall position={[0, 3.5, -20]} rotation={[0, 0, 0]} width={30} height={7} />
//       <Wall position={[0, 3.5, 20]} rotation={[0, 0, 0]} width={30} height={7} />
//       <Wall position={[-15, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} width={40} height={7} />
//       <Wall position={[15, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} width={40} height={7} />

//       {/* 페디먼트 */}
//       <Pediment />

//       {/* 기둥들 - 앞쪽 */}
//       <Column position={[-8, 3, -18]} />
//       <Column position={[-4, 3, -18]} />
//       <Column position={[0, 3, -18]} />
//       <Column position={[4, 3, -18]} />
//       <Column position={[8, 3, -18]} />

//       {/* 기둥들 - 중앙 */}
//       <Column position={[-10, 3, 0]} />
//       <Column position={[10, 3, 0]} />

//       {/* 기둥들 - 뒤쪽 */}
//       <Column position={[-8, 3, 18]} />
//       <Column position={[8, 3, 18]} />

//       {/* 그림들 - 왼쪽 벽 */}
//       <Painting
//         position={[-14.7, 4, -12]}
//         rotation={[0, Math.PI / 2, 0]}
//         title="모나리자"
//         color="#8b7355"
//       />
//       <Painting
//         position={[-14.7, 4, -4]}
//         rotation={[0, Math.PI / 2, 0]}
//         title="별이 빛나는 밤"
//         color="#4a5f8f"
//       />
//       <Painting
//         position={[-14.7, 4, 4]}
//         rotation={[0, Math.PI / 2, 0]}
//         title="진주 귀걸이 소녀"
//         color="#6b5d4f"
//       />
//       <Painting
//         position={[-14.7, 4, 12]}
//         rotation={[0, Math.PI / 2, 0]}
//         title="절규"
//         color="#d97c4f"
//       />

//       {/* 그림들 - 오른쪽 벽 */}
//       <Painting
//         position={[14.7, 4, -12]}
//         rotation={[0, -Math.PI / 2, 0]}
//         title="최후의 만찬"
//         color="#9b8b7e"
//       />
//       <Painting
//         position={[14.7, 4, -4]}
//         rotation={[0, -Math.PI / 2, 0]}
//         title="대사 위의 마돈나"
//         color="#7a6b5d"
//       />
//       <Painting
//         position={[14.7, 4, 4]}
//         rotation={[0, -Math.PI / 2, 0]}
//         title="키스"
//         color="#c9a66b"
//       />
//       <Painting
//         position={[14.7, 4, 12]}
//         rotation={[0, -Math.PI / 2, 0]}
//         title="아테네 학당"
//         color="#a89b8e"
//       />

//       {/* 그림들 - 뒤쪽 벽 */}
//       <Painting
//         position={[-6, 4, 19.7]}
//         rotation={[0, Math.PI, 0]}
//         title="수련"
//         color="#6b8e9f"
//       />
//       <Painting
//         position={[6, 4, 19.7]}
//         rotation={[0, Math.PI, 0]}
//         title="해바라기"
//         color="#d9a857"
//       />

//       {/* 카메라 컨트롤 */}
//       <OrbitControls
//         enablePan={true}
//         enableZoom={true}
//         enableRotate={true}
//         minDistance={5}
//         maxDistance={30}
//         maxPolarAngle={Math.PI / 2.2}
//         target={[0, 3, 0]}
//       />

//       {/* 카메라 */}
//       <PerspectiveCamera makeDefault position={[0, 4, 15]} fov={60} />
//     </>
//   );
// }

// // 메인 App
// export default function App() {
//   return (
//     <div style={{ width: '100vw', height: '100vh', background: '#87ceeb' }}>
//       <Canvas shadows>
//         <Museum />
//       </Canvas>
//       <div
//         style={{
//           position: 'absolute',
//           top: 20,
//           left: 20,
//           color: 'white',
//           background: 'rgba(0,0,0,0.7)',
//           padding: '15px 20px',
//           borderRadius: 8,
//           fontFamily: 'sans-serif',
//         }}
//       >
//         <h2 style={{ margin: '0 0 10px 0', fontSize: 18 }}>🏛️ 클래식 박물관</h2>
//         <p style={{ margin: 0, fontSize: 14 }}>
//           마우스로 드래그하여 시점 회전<br />
//           스크롤하여 줌 인/아웃<br />
//           우클릭 드래그로 이동
//         </p>
//       </div>
//     </div>
//   );
// }

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

// 기단부 (건물 아래 받침)
function BasePlatform() {
  return (
    <group>
      {/* 메인 기단 */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[22, 0.6, 14]} />
        <meshStandardMaterial color="#555555" />
      </mesh>
      {/* 계단 1단 */}
      <mesh position={[0, 0.1, 7.5]} castShadow receiveShadow>
        <boxGeometry args={[18, 0.2, 1]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      {/* 계단 2단 */}
      <mesh position={[0, 0.2, 7.8]} castShadow receiveShadow>
        <boxGeometry args={[17, 0.4, 0.6]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      {/* 계단 3단 */}
      <mesh position={[0, 0.3, 8]} castShadow receiveShadow>
        <boxGeometry args={[16, 0.6, 0.4]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
    </group>
  );
}

// 1층 건물 본체
function FirstFloor() {
  return (
    <group position={[0, 2.5, 0]}>
      {/* 메인 벽체 */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[20, 4, 12]} />
        <meshStandardMaterial color="#d4c4b0" />
      </mesh>
      
      {/* 좌측 돌출부 */}
      <mesh position={[-10.5, 0, -1]} castShadow receiveShadow>
        <boxGeometry args={[1, 4, 10]} />
        <meshStandardMaterial color="#c9b8a0" />
      </mesh>
      
      {/* 우측 돌출부 */}
      <mesh position={[10.5, 0, -1]} castShadow receiveShadow>
        <boxGeometry args={[1, 4, 10]} />
        <meshStandardMaterial color="#c9b8a0" />
      </mesh>

      {/* 좌측 벽면 장식 */}
      <mesh position={[-9.8, 0, 3]} castShadow>
        <boxGeometry args={[0.4, 3.5, 2]} />
        <meshStandardMaterial color="#b8a890" />
      </mesh>
      <mesh position={[-9.8, 0, -1]} castShadow>
        <boxGeometry args={[0.4, 3.5, 2]} />
        <meshStandardMaterial color="#b8a890" />
      </mesh>

      {/* 우측 벽면 장식 */}
      <mesh position={[9.8, 0, 3]} castShadow>
        <boxGeometry args={[0.4, 3.5, 2]} />
        <meshStandardMaterial color="#b8a890" />
      </mesh>
      <mesh position={[9.8, 0, -1]} castShadow>
        <boxGeometry args={[0.4, 3.5, 2]} />
        <meshStandardMaterial color="#b8a890" />
      </mesh>
    </group>
  );
}

// 중간층 (코니스)
function Cornice() {
  return (
    <group position={[0, 4.8, 0]}>
      <mesh castShadow>
        <boxGeometry args={[21, 0.6, 13]} />
        <meshStandardMaterial color="#c9b8a0" />
      </mesh>
    </group>
  );
}

// 기둥
interface ColumnProps {
  position: [number, number, number];
}

function Column({ position }: ColumnProps) {
  return (
    <group position={position}>
      {/* 기둥 본체 */}
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.35, 7, 16]} />
        <meshStandardMaterial color="#e8dcc8" />
      </mesh>
      {/* 기둥 상단 장식 (캐피털) */}
      <mesh position={[0, 3.7, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.4, 0.6, 16]} />
        <meshStandardMaterial color="#d4c4b0" />
      </mesh>
      {/* 기둥 하단 */}
      <mesh position={[0, -3.5, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.5, 0.5, 16]} />
        <meshStandardMaterial color="#d4c4b0" />
      </mesh>
    </group>
  );
}

// 2층 건물
function SecondFloor() {
  return (
    <group position={[0, 8, 0]}>
      {/* 메인 벽체 */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[18, 5, 11]} />
        <meshStandardMaterial color="#d4c4b0" />
      </mesh>

      {/* 좌측 상부 블록 */}
      <mesh position={[-9.5, 3, -2]} castShadow>
        <boxGeometry args={[1, 2, 7]} />
        <meshStandardMaterial color="#c9b8a0" />
      </mesh>

      {/* 우측 상부 블록 */}
      <mesh position={[9.5, 3, -2]} castShadow>
        <boxGeometry args={[1, 2, 7]} />
        <meshStandardMaterial color="#c9b8a0" />
      </mesh>
    </group>
  );
}

// 상단 코니스
function TopCornice() {
  return (
    <group position={[0, 10.8, 0]}>
      <mesh castShadow>
        <boxGeometry args={[19, 0.6, 12]} />
        <meshStandardMaterial color="#b8a890" />
      </mesh>
    </group>
  );
}

// 페디먼트 (삼각형 지붕)
function Pediment() {
  const shape = new THREE.Shape();
  shape.moveTo(-7, 0);
  shape.lineTo(7, 0);
  shape.lineTo(0, 3.5);
  shape.lineTo(-7, 0);

  return (
    <mesh position={[0, 11.5, 5.8]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <extrudeGeometry args={[shape, { depth: 0.8, bevelEnabled: false }]} />
      <meshStandardMaterial color="#a89b8e" />
    </mesh>
  );
}

// 아치형 출입구
interface ArchProps {
  position: [number, number, number];
}

function Arch({ position }: ArchProps) {
  return (
    <group position={position}>
      {/* 아치 기둥 좌 */}
      <mesh position={[-0.8, 0.8, 0]} castShadow>
        <boxGeometry args={[0.3, 1.6, 0.5]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      {/* 아치 기둥 우 */}
      <mesh position={[0.8, 0.8, 0]} castShadow>
        <boxGeometry args={[0.3, 1.6, 0.5]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      {/* 아치 상단 */}
      <mesh position={[0, 1.7, 0]} rotation={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.9, 0.9, 0.5, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
    </group>
  );
}

// 가로등
interface LampPostProps {
  position: [number, number, number];
}

function LampPost({ position }: LampPostProps) {
  return (
    <group position={position}>
      {/* 기둥 */}
      <mesh castShadow>
        <cylinderGeometry args={[0.08, 0.08, 3, 8]} />
        <meshStandardMaterial color="#2c2c2c" />
      </mesh>
      {/* 등 */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <boxGeometry args={[0.25, 0.4, 0.25]} />
        <meshStandardMaterial color="#d4a574" emissive="#ffa500" emissiveIntensity={0.5} />
      </mesh>
      {/* 받침대 */}
      <mesh position={[0, -1.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.2, 0.3]} />
        <meshStandardMaterial color="#2c2c2c" />
      </mesh>
    </group>
  );
}

// 나무
interface TreeProps {
  position: [number, number, number];
}

function Tree({ position }: TreeProps) {
  return (
    <group position={position}>
      {/* 나무 기둥들 (계단식) */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.15, 1.4, 8]} />
        <meshStandardMaterial color="#9acd32" />
      </mesh>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.25, 1.6, 8]} />
        <meshStandardMaterial color="#9acd32" />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.35, 1.8, 8]} />
        <meshStandardMaterial color="#9acd32" />
      </mesh>
    </group>
  );
}

// 바닥 (땅)
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
      <planeGeometry args={[60, 40]} />
      <meshStandardMaterial color="#4a4a4a" />
    </mesh>
  );
}

// 메인 박물관 외관
function MuseumExterior() {
  return (
    <>
      {/* 조명 */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[15, 20, 15]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <hemisphereLight args={['#87ceeb', '#e0f6ff', 0.4]} />

      {/* 땅 */}
      <Ground />

      {/* 건물 구조 */}
      <BasePlatform />
      <FirstFloor />
      <Cornice />
      
      {/* 기둥들 (1층) */}
      <Column position={[-6, 1.2, 6.2]} />
      <Column position={[-3, 1.2, 6.2]} />
      <Column position={[0, 1.2, 6.2]} />
      <Column position={[3, 1.2, 6.2]} />
      <Column position={[6, 1.2, 6.2]} />

      <SecondFloor />
      <TopCornice />
      <Pediment />

      {/* 출입구 아치들 */}
      <Arch position={[-2.5, 0.6, 6.5]} />
      <Arch position={[0, 0.6, 6.5]} />
      <Arch position={[2.5, 0.6, 6.5]} />

      {/* 가로등 */}
      <LampPost position={[-10, 0, 10]} />
      <LampPost position={[-5, 0, 10]} />
      <LampPost position={[5, 0, 10]} />
      <LampPost position={[10, 0, 10]} />

      {/* 나무들 */}
      <Tree position={[-13, 0, 8]} />
      <Tree position={[-12, 0, 6]} />
      <Tree position={[-11.5, 0, 4]} />
      <Tree position={[-11, 0, 2]} />
      
      <Tree position={[13, 0, 8]} />
      <Tree position={[12, 0, 6]} />
      <Tree position={[11.5, 0, 4]} />
      <Tree position={[11, 0, 2]} />

      {/* 카메라 컨트롤 */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={15}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2}
        target={[0, 5, 0]}
      />

      {/* 카메라 */}
      <PerspectiveCamera makeDefault position={[20, 12, 25]} fov={50} />
    </>
  );
}

// 메인 App
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas
        shadows
        style={{ background: 'linear-gradient(to bottom, #87ceeb 0%, #e0f6ff 70%, #d4d4d4 100%)' }}
      >
        <MuseumExterior />
      </Canvas>
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          color: 'white',
          background: 'rgba(0,0,0,0.7)',
          padding: '15px 20px',
          borderRadius: 8,
          fontFamily: 'sans-serif',
        }}
      >
        <h2 style={{ margin: '0 0 10px 0', fontSize: 18 }}>🏛️ 박물관 외관</h2>
        <p style={{ margin: 0, fontSize: 14 }}>
          마우스 드래그로 회전<br />
          스크롤로 줌<br />
          우클릭 드래그로 이동
        </p>
      </div>
    </div>
  );
}