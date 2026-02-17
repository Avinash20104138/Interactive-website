"use client";

import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

// Grid with wave effect
function GridPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useEffect(() => {
    if (!meshRef.current) return;
    
    const geometry = meshRef.current.geometry as THREE.PlaneGeometry;
    const positionAttribute = geometry.attributes.position;
    const vertex = new THREE.Vector3();
    
    // Animate wave effect
    const animate = () => {
      const time = Date.now() * 0.001;
      
      for (let i = 0; i < positionAttribute.count; i++) {
        vertex.fromBufferAttribute(positionAttribute, i);
        const waveX = 0.25 * Math.sin(vertex.x * 0.5 + time);
        const waveY = 0.25 * Math.sin(vertex.y * 0.5 + time * 1.5);
        positionAttribute.setZ(i, waveX + waveY);
      }
      
      positionAttribute.needsUpdate = true;
      geometry.computeVertexNormals();
    };
    
    const interval = setInterval(animate, 16);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[20, 20, 50, 50]} />
      <meshStandardMaterial
        color="#8899bb"
        wireframe
        transparent
        opacity={0.3}
      />
    </mesh>
  );
}

// Particle burst effect
function ParticleBurst({ active }: { active: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const velocitiesRef = useRef<Float32Array | null>(null);
  
  useEffect(() => {
    if (!pointsRef.current) return;
    
    const particleCount = 1000;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = 0;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = 0;
      
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 2 + Math.random() * 3;
      
      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i3 + 2] = Math.cos(phi) * speed;
    }
    
    const geometry = pointsRef.current.geometry;
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    velocitiesRef.current = velocities;
  }, []);
  
  useFrame(() => {
    if (!pointsRef.current || !active || !velocitiesRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position;
    const velocities = velocitiesRef.current;
    
    for (let i = 0; i < positions.count; i++) {
      const i3 = i * 3;
      positions.setXYZ(
        i,
        positions.getX(i) + velocities[i3] * 0.016,
        positions.getY(i) + velocities[i3 + 1] * 0.016,
        positions.getZ(i) + velocities[i3 + 2] * 0.016
      );
    }
    
    positions.needsUpdate = true;
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry />
      <pointsMaterial
        size={0.05}
        color="#66aaff"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Main intro component
export default function IntroSequence({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const timeline = gsap.timeline({
      onComplete: () => {
        setTimeout(onComplete, 500);
      }
    });
    
    // Stage 0: Fade in (0-0.5s)
    timeline.to(overlayRef.current, {
      opacity: 1,
      duration: 0.5,
      ease: "power2.in"
    });
    
    // Stage 1: Show text (0.5-2s)
    timeline.call(() => setStage(1), undefined, 0.5);
    
    // Stage 2: Particle burst (2-3s)
    timeline.call(() => setStage(2), undefined, 2);
    
    // Stage 3: Fade out (3-3.5s)
    timeline.to(overlayRef.current, {
      opacity: 0,
      duration: 0.5,
      ease: "power2.out"
    }, 3);
    
    return () => {
      timeline.kill();
    };
  }, [onComplete]);
  
  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 bg-[#d8dfe7] flex items-center justify-center"
      style={{ opacity: 0 }}
    >
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 2, 8], fov: 60 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <GridPlane />
          <ParticleBurst active={stage === 2} />
        </Canvas>
      </div>
      
      {/* Text overlay */}
      <div className="relative z-10 text-center">
        {stage >= 1 && (
          <div className="space-y-4">
            <div className="text-8xl font-bold text-gray-900 animate-in fade-in duration-500">
              Avi Innovation
            </div>
            <div className="text-xl font-mono text-gray-600 animate-in fade-in duration-500 delay-200">
              Building the Future
            </div>
          </div>
        )}
      </div>
      
      {/* Progress indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
        <div className="w-32 h-1 bg-gray-400/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-gray-900 transition-all duration-300"
            style={{ width: `${(stage / 3) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
