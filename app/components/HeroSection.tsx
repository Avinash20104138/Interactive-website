"use client";

import { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls, Environment, PerspectiveCamera } from "@react-three/drei";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

// Mouse-Interactive 3D Model
const MODEL_CONFIG = {
  kingGeorge: { 
    obj: "/WWII_ship_-_UK_-_King_George_V_Class_Bat1a86b723-d021-40ac-9b7f-191c3f52000e/WWII_ship_-_UK_-_King_George_V_Class_Bat1a86b723-d021-40ac-9b7f-191c3f52000e/14083_WWII_ship%20-%20UK%20-%20King_George_V_Class_Battleship_v1_L1.obj",
    mtl: "/WWII_ship_-_UK_-_King_George_V_Class_Bat1a86b723-d021-40ac-9b7f-191c3f52000e/WWII_ship_-_UK_-_King_George_V_Class_Bat1a86b723-d021-40ac-9b7f-191c3f52000e/14083_WWII_ship%20-%20UK%20-%20King_George_V_Class_Battleship_v1_L1.mtl",
    scale: 3.00,
    position: [0, -1.4, 0] as [number, number, number],
    rotation: [-Math.PI / -2, Math.PI, 0] as [number, number, number],
  },
  germanUBoat: {
    obj: "/WWII_ship_German_Type_II_U-boat_v2_L1.12280740f3-c397-4670-9d66-791ce393dc4d/WWII_ship_German_Type_II_U-boat_v2_L1.12280740f3-c397-4670-9d66-791ce393dc4d/14084_WWII_Ship_German_Type_II_U-boat_v2_L1.obj",
    mtl: "/WWII_ship_German_Type_II_U-boat_v2_L1.12280740f3-c397-4670-9d66-791ce393dc4d/WWII_ship_German_Type_II_U-boat_v2_L1.12280740f3-c397-4670-9d66-791ce393dc4d/14084_WWII_Ship_German_Type_II_U-boat_v2_L1.mtl",
    scale: 1,
    position: [0, -1.4, 0] as [number, number, number],
    rotation: [-Math.PI / -0.12, Math.PI / 1, -3] as [number, number, number],
  },
};

type SceneType = keyof typeof MODEL_CONFIG;

// Model Loader Component
function ModelLoader({ sceneType, groupRef, mousePos, baseRotation }: { 
  sceneType: SceneType; 
  groupRef: React.RefObject<THREE.Group | null>;
  mousePos: { x: number; y: number };
  baseRotation: React.MutableRefObject<THREE.Euler>;
}) {
  const config = MODEL_CONFIG[sceneType];
  const materials = useLoader(MTLLoader, config.mtl);
  const object = useLoader(OBJLoader, config.obj, (loader) => {
    materials.preload();
    loader.setMaterials(materials);
  });

  useFrame(() => {
    if (groupRef.current) {
      const targetY = baseRotation.current.y + mousePos.x * 0.5;
      const targetX = baseRotation.current.x + mousePos.y * 0.3;
      groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.z += (baseRotation.current.z - groupRef.current.rotation.z) * 0.05;
    }
  });

  return (
    <primitive
      object={object}
      onUpdate={(obj: THREE.Object3D) => {
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
      }}
    />
  );
}

// Mouse-Interactive 3D Model
function Interactive3DModel({ sceneType }: { sceneType: SceneType }) {
  const groupRef = useRef<THREE.Group>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const config = MODEL_CONFIG[sceneType];
  const baseRotation = useRef(new THREE.Euler(...config.rotation));

  useEffect(() => {
    baseRotation.current = new THREE.Euler(...config.rotation);
  }, [config.rotation]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <group ref={groupRef} position={config.position} rotation={config.rotation} scale={config.scale}>
      <Suspense fallback={null}>
        <ModelLoader sceneType={sceneType} groupRef={groupRef} mousePos={mousePos} baseRotation={baseRotation} />
      </Suspense>
    </group>
  );
}

// Pedestal
function Pedestal() {
  return (
    <mesh position={[0, -2, 0]} receiveShadow>
      <cylinderGeometry args={[2.5, 3, 0.3, 64]} />
      <meshStandardMaterial color="#8fa3b8" roughness={0.7} metalness={0.3} />
    </mesh>
  );
}

// Scene with lighting
function Scene3D({ sceneType }: { sceneType: SceneType }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />
      <spotLight position={[0, 5, 0]} angle={0.3} penumbra={1} intensity={0.5} />

      <Environment preset="city" />

      <Suspense fallback={null}>
        <Interactive3DModel sceneType={sceneType} />
      </Suspense>
      <Pedestal />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#d4dfe8" roughness={0.9} />
      </mesh>

      <fog attach="fog" args={["#d8dfe7", 5, 25]} />
      
      {/* Enable mouse controls */}
      <OrbitControls 
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

export default function HeroSection() {
  const [currentScene, setCurrentScene] = useState(0);
  const scenes: SceneType[] = ["kingGeorge", "germanUBoat"];

  return (
    <section className="relative h-screen w-full bg-[#d8dfe7]">
      <Canvas shadows>
        <Scene3D sceneType={scenes[currentScene]} />
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-8 left-8 z-10">
        <div className="text-white font-bold text-4xl mb-4 tracking-wider">Avi Innovation</div>
        <div className="text-white/60 font-mono text-xs">
          <div>// Copyright © 2026</div>
          <div className="mt-1">Avi Innovation, Inc.</div>
          <div>All Rights Reserved.</div>
        </div>
      </div>

      <div className="absolute top-8 right-8 z-10 text-right">
        <div className="text-white/60 font-mono text-xs mb-2">////// Manifesto</div>
        <div className="text-white/60 font-mono text-[10px] max-w-[200px] leading-relaxed">
          Our mission is to create the largest onchain community, driving the next consumer crypto revolution.
        </div>
      </div>

      <div className="absolute bottom-8 left-8 z-10">
        <div className="flex items-center gap-2 text-white/60 font-mono text-xs">
          <div className="w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
          <span>SCROLL TO EXPLORE</span>
        </div>
      </div>

      <button
        onClick={() => setCurrentScene((prev) => (prev - 1 + scenes.length) % scenes.length)}
        className="absolute left-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={() => setCurrentScene((prev) => (prev + 1) % scenes.length)}
        className="absolute right-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {scenes.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentScene(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentScene ? "bg-white w-8" : "bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
