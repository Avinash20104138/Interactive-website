"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Animated Igloo-style Structure
function AnimatedIgloo() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  // Animate the structure rotation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main dome structure */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <sphereGeometry args={[2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#9333ea"
          roughness={0.3}
          metalness={0.7}
          wireframe={false}
        />
      </mesh>
      
      {/* Wireframe overlay for detail */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2.05, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#a855f7"
          roughness={0.1}
          metalness={0.9}
          wireframe={true}
          opacity={0.3}
          transparent
        />
      </mesh>

      {/* Additional geometric elements */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[2, 2.2, 0.3, 32]} />
        <meshStandardMaterial
          color="#7c3aed"
          roughness={0.4}
          metalness={0.6}
        />
      </mesh>
    </group>
  );
}

// Particle Field Component
function ParticleField() {
  const particlesRef = useRef<THREE.Points>(null);
  
  // Create particle positions
  const particleCount = 1000;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  // Animate particles
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      particlesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#ffffff"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

// Main Three.js Scene Component
export default function ThreeScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 2, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-10, 5, -10]} color="#8b5cf6" intensity={1} />
        <pointLight position={[0, -5, 5]} color="#3b82f6" intensity={0.8} />
        
        {/* 3D Objects */}
        <AnimatedIgloo />
        <ParticleField />
        
        {/* Optional: Enable user interaction */}
        {/* <OrbitControls enableZoom={false} enablePan={false} /> */}
      </Canvas>
    </div>
  );
}
