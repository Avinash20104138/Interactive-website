"use client";

import { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Environment, useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { useTheme } from "./ThemeProvider";
import ThemeToggle from "./ThemeToggle";

// Types for JSON data
interface SceneData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date?: string;
  temperature?: string;
  metrics?: Record<string, string>;
  model: string;
  fallback: string;
}

interface ScenesConfig {
  scenes: SceneData[];
  metadata: {
    version: string;
    lastUpdated: string;
  };
}

// GLTF Model Loader with fallback
function Model3D({ modelPath, fallbackType }: { modelPath: string; fallbackType: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const [useFallback, setUseFallback] = useState(false);

  // Try to load GLTF model
  let gltf;
  try {
    gltf = useGLTF(modelPath, true);
  } catch (error) {
    console.warn(`Failed to load model ${modelPath}, using fallback`);
  }

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15;
    }
  });

  // If GLTF loaded successfully
  if (gltf && gltf.scene) {
    return (
      <group ref={groupRef}>
        <primitive object={gltf.scene.clone()} scale={1.5} />
      </group>
    );
  }

  // Fallback geometries
  return <FallbackGeometry type={fallbackType} groupRef={groupRef} />;
}

// Fallback 3D geometries
function FallbackGeometry({ type, groupRef }: { type: string; groupRef: React.RefObject<THREE.Group> }) {
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15;
    }
  });

// Realistic Igloo Scene
function IglooStructure() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.1) * 0.05;
    }
  });

  // Create igloo blocks
  const blocks = [];
  const rows = 6;
  const baseRadius = 2;

  for (let row = 0; row < rows; row++) {
    const radius = baseRadius - (row * 0.3);
    const blocksInRow = Math.max(8, 16 - row * 2);
    const blockHeight = 0.3;
    const y = row * blockHeight - 1;

    for (let i = 0; i < blocksInRow; i++) {
      const angle = (i / blocksInRow) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      blocks.push(
        <mesh
          key={`${row}-${i}`}
          position={[x, y, z]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.5, blockHeight, 0.3]} />
          <meshStandardMaterial
            color="#b8c5d6"
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      );
    }
  }

  // Entrance
  const entrance = (
    <mesh position={[0, -0.5, baseRadius]} rotation={[0, Math.PI, 0]}>
      <boxGeometry args={[0.8, 1.2, 0.3]} />
      <meshStandardMaterial color="#8a9fb0" roughness={0.9} />
    </mesh>
  );

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {blocks}
      {entrance}
    </group>
  );
}

// Ice Crystal Scene
function IceCrystal() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.elapsedTime * 0.2;
    }
  });

  // Create irregular crystal shape
  const geometry = new THREE.IcosahedronGeometry(1.5, 0);
  const vertices = geometry.attributes.position;

  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);

    const noise = Math.sin(x * 3 + y * 2) * 0.2;
    vertices.setXYZ(
      i,
      x * (1 + noise),
      y * (1.2 + noise),
      z * (1 + noise)
    );
  }

  geometry.computeVertexNormals();

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhysicalMaterial
        color="#c8d6e5"
        transparent
        opacity={0.9}
        roughness={0.1}
        metalness={0.1}
        transmission={0.6}
        thickness={0.5}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

// Frozen Character (simplified penguin-like shape)
function FrozenCharacter() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color="#b0bec5" roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshStandardMaterial color="#b0bec5" roughness={0.9} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.8, 0.3, 0]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.15, 0.15, 0.8]} />
        <meshStandardMaterial color="#9e9e9e" roughness={0.9} />
      </mesh>
      <mesh position={[0.8, 0.3, 0]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.15, 0.15, 0.8]} />
        <meshStandardMaterial color="#9e9e9e" roughness={0.9} />
      </mesh>
      {/* Ice texture overlay */}
      <mesh position={[0, 0, 0]} scale={1.05}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.3}
          roughness={0.1}
          transmission={0.8}
        />
      </mesh>
    </group>
  );
}

// Circular Portal Scene
function CircularPortal() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = clock.elapsedTime * 0.3;
    }
  });

  const rings = [];
  for (let i = 0; i < 4; i++) {
    const radius = 1.5 + i * 0.4;
    rings.push(
      <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.1, 16, 64]} />
        <meshStandardMaterial
          color="#c8d6e5"
          emissive="#ffffff"
          emissiveIntensity={0.2}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    );
  }

  return <group ref={groupRef}>{rings}</group>;
}

// Pedestal for objects
function Pedestal() {
  return (
    <mesh position={[0, -2, 0]} receiveShadow>
      <cylinderGeometry args={[2.5, 3, 0.3, 64]} />
      <meshStandardMaterial
        color="#8fa3b8"
        roughness={0.7}
        metalness={0.3}
      />
    </mesh>
  );
}

// Scene container with lighting
interface Scene3DProps {
  sceneType: "igloo" | "crystal" | "portal" | "character" | "x";
}

function Scene3D({ sceneType }: Scene3DProps) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />
      <spotLight
        position={[0, 5, 0]}
        angle={0.3}
        penumbra={1}
        intensity={0.5}
        castShadow
      />

      {/* Environment for reflections */}
      <Environment preset="city" />

      {sceneType === "igloo" && <IglooStructure />}
      {sceneType === "crystal" && (
        <>
          <IceCrystal />
          <Pedestal />
        </>
      )}
      {sceneType === "portal" && (
        <>
          <CircularPortal />
          <Pedestal />
        </>
      )}
      {sceneType === "character" && (
        <>
          <FrozenCharacter />
          <Pedestal />
        </>
      )}

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#d4dfe8" roughness={0.9} />
      </mesh>

      {/* Fog */}
      <fog attach="fog" args={["#d8dfe7", 5, 25]} />
    </>
  );
}

export default function SceneCarousel() {
  const [currentScene, setCurrentScene] = useState(0);
  const scenes = ["igloo", "crystal", "portal", "character", "x"] as const;

  const nextScene = () => {
    setCurrentScene((prev) => (prev + 1) % scenes.length);
  };

  const prevScene = () => {
    setCurrentScene((prev) => (prev - 1 + scenes.length) % scenes.length);
  };

  return (
    <div className="relative h-screen w-full bg-[#d8dfe7]">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true }}
      >
        <Scene3D sceneType={scenes[currentScene]} />
      </Canvas>

      {/* UI Overlays */}
      {/* Top Left - Logo and Copyright */}
      <div className="absolute top-8 left-8 z-10">
        <div className="text-white font-bold text-4xl mb-4 tracking-wider">
          IGLOO
        </div>
        <div className="text-white/60 font-mono text-xs">
          // Copyright © 2026
        </div>
        <div className="text-white/60 font-mono text-xs mt-1">
          Igloo, Inc.
        </div>
        <div className="text-white/60 font-mono text-xs">
          All Rights Reserved.
        </div>
      </div>

      {/* Top Right - Manifesto */}
      <div className="absolute top-8 right-8 z-10 text-right">
        <div className="text-white/60 font-mono text-xs mb-2">
          ////// Manifesto
        </div>
        <div className="text-white/60 font-mono text-[10px] max-w-[200px] leading-relaxed">
          Our mission is to
          <br />
          create the largest
          <br />
          onchain community,
          <br />
          driving the next
          <br />
          consumer crypto
          <br />
          revolution.
        </div>
      </div>

      {/* Scene Annotations */}
      {currentScene === 1 && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 text-center">
          <div className="text-white/80 font-mono text-xs mb-1">
            PORTFOLIO_CO_01
          </div>
          <div className="text-white font-mono text-sm">PUDGY PENGUINS</div>
        </div>
      )}

      {/* Bottom Left - Sound Control */}
      <div className="absolute bottom-8 left-8 z-10">
        <button className="flex items-center gap-2 text-white/60 hover:text-white font-mono text-xs transition-colors">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" />
            <path d="M12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" />
          </svg>
          Sound: On
        </button>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevScene}
        className="absolute left-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={nextScene}
        className="absolute right-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Scene Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {scenes.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentScene(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentScene
                ? "bg-white w-8"
                : "bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
