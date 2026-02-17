"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface IceBlockProps {
  seed?: number;
  size?: number;
  position?: [number, number, number];
}

// Procedural ice crystal generation (simplified version of growth algorithm)
export default function IceBlock({ seed = 1, size = 1, position = [0, 0, 0] }: IceBlockProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const crystals = useMemo(() => {
    const rng = (s: number) => {
      const x = Math.sin(s) * 10000;
      return x - Math.floor(x);
    };
    
    const crystalData = [];
    const numCrystals = 12 + Math.floor(rng(seed) * 8);
    
    for (let i = 0; i < numCrystals; i++) {
      const angle = rng(seed + i * 3) * Math.PI * 2;
      const radius = 0.3 + rng(seed + i * 3 + 1) * 0.5;
      const height = 0.4 + rng(seed + i * 3 + 2) * 0.8;
      
      crystalData.push({
        position: [
          Math.cos(angle) * radius * size,
          (rng(seed + i * 4) - 0.5) * size * 0.6,
          Math.sin(angle) * radius * size
        ] as [number, number, number],
        rotation: [
          rng(seed + i * 5) * Math.PI,
          rng(seed + i * 6) * Math.PI,
          rng(seed + i * 7) * Math.PI
        ] as [number, number, number],
        scale: [
          0.08 + rng(seed + i * 8) * 0.05,
          height,
          0.08 + rng(seed + i * 9) * 0.05
        ] as [number, number, number]
      });
    }
    
    return crystalData;
  }, [seed, size]);
  
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.1;
    }
  });
  
  return (
    <group ref={groupRef} position={position}>
      {/* Main ice container */}
      <mesh>
        <boxGeometry args={[size, size, size]} />
        <meshPhysicalMaterial
          color="#c8d5e7"
          transparent
          opacity={0.3}
          transmission={0.9}
          thickness={0.5}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          ior={1.45}
        />
      </mesh>
      
      {/* Procedural ice crystals inside */}
      {crystals.map((crystal, i) => (
        <mesh
          key={i}
          position={crystal.position}
          rotation={crystal.rotation}
          scale={crystal.scale}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshPhysicalMaterial
            color="#a8b8d0"
            transparent
            opacity={0.6}
            transmission={0.7}
            thickness={0.3}
            roughness={0.2}
            metalness={0.1}
            clearcoat={0.8}
            ior={1.45}
          />
        </mesh>
      ))}
      
      {/* Glow effect */}
      <pointLight
        color="#88aacc"
        intensity={0.5}
        distance={size * 2}
        decay={2}
      />
    </group>
  );
}
