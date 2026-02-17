"use client";

import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Particle system that forms shapes based on cursor position
function ParticleSystem() {
  const pointsRef = useRef<THREE.Points>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const targetShapeRef = useRef<'sphere' | 'cube' | 'torus'>('sphere');
  const { viewport } = useThree();
  
  const particleCount = 5000;
  const positions = useRef<Float32Array | null>(null);
  const targetPositions = useRef<Float32Array | null>(null);
  const velocities = useRef<Float32Array | null>(null);
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  useEffect(() => {
    if (!pointsRef.current) return;
    
    const pos = new Float32Array(particleCount * 3);
    const target = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    
    // Initialize particles in random positions
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 6;
      pos[i3 + 1] = (Math.random() - 0.5) * 6;
      pos[i3 + 2] = (Math.random() - 0.5) * 6;
      vel[i3] = 0;
      vel[i3 + 1] = 0;
      vel[i3 + 2] = 0;
    }
    
    positions.current = pos;
    targetPositions.current = target;
    velocities.current = vel;
    
    const geometry = pointsRef.current.geometry;
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    
    updateTargetShape('sphere');
  }, []);
  
  const updateTargetShape = (shape: 'sphere' | 'cube' | 'torus') => {
    if (!targetPositions.current) return;
    
    const target = targetPositions.current;
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      if (shape === 'sphere') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const radius = 2;
        target[i3] = radius * Math.sin(phi) * Math.cos(theta);
        target[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        target[i3 + 2] = radius * Math.cos(phi);
      } else if (shape === 'cube') {
        const face = Math.floor(Math.random() * 6);
        const u = Math.random() - 0.5;
        const v = Math.random() - 0.5;
        const size = 2;
        
        if (face === 0) { target[i3] = size; target[i3 + 1] = u * size * 2; target[i3 + 2] = v * size * 2; }
        else if (face === 1) { target[i3] = -size; target[i3 + 1] = u * size * 2; target[i3 + 2] = v * size * 2; }
        else if (face === 2) { target[i3] = u * size * 2; target[i3 + 1] = size; target[i3 + 2] = v * size * 2; }
        else if (face === 3) { target[i3] = u * size * 2; target[i3 + 1] = -size; target[i3 + 2] = v * size * 2; }
        else if (face === 4) { target[i3] = u * size * 2; target[i3 + 1] = v * size * 2; target[i3 + 2] = size; }
        else { target[i3] = u * size * 2; target[i3 + 1] = v * size * 2; target[i3 + 2] = -size; }
      } else if (shape === 'torus') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 2;
        const R = 1.5;
        const r = 0.6;
        target[i3] = (R + r * Math.cos(phi)) * Math.cos(theta);
        target[i3 + 1] = r * Math.sin(phi);
        target[i3 + 2] = (R + r * Math.cos(phi)) * Math.sin(theta);
      }
    }
  };
  
  useFrame(() => {
    if (!pointsRef.current || !positions.current || !targetPositions.current || !velocities.current) return;
    
    const pos = pointsRef.current.geometry.attributes.position;
    const target = targetPositions.current;
    const vel = velocities.current;
    
    // Mouse repulsion force
    const mouseForce = 0.5;
    const mouseX = mousePos.x * viewport.width / 2;
    const mouseY = mousePos.y * viewport.height / 2;
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      
      // Attraction to target shape
      const dx = target[i3] - x;
      const dy = target[i3 + 1] - y;
      const dz = target[i3 + 2] - z;
      
      vel[i3] += dx * 0.01;
      vel[i3 + 1] += dy * 0.01;
      vel[i3 + 2] += dz * 0.01;
      
      // Mouse repulsion
      const distX = x - mouseX;
      const distY = y - mouseY;
      const dist = Math.sqrt(distX * distX + distY * distY);
      
      if (dist < 3) {
        const force = (1 - dist / 3) * mouseForce;
        vel[i3] += (distX / dist) * force;
        vel[i3 + 1] += (distY / dist) * force;
      }
      
      // Apply velocity with damping
      vel[i3] *= 0.95;
      vel[i3 + 1] *= 0.95;
      vel[i3 + 2] *= 0.95;
      
      pos.setXYZ(
        i,
        x + vel[i3],
        y + vel[i3 + 1],
        z + vel[i3 + 2]
      );
    }
    
    pos.needsUpdate = true;
    
    // Rotate the whole system
    pointsRef.current.rotation.y += 0.001;
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry />
      <pointsMaterial
        size={0.02}
        color="#6688aa"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export default function InteractiveParticleFooter() {
  return (
    <section className="relative h-screen bg-gray-900 overflow-hidden">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <ambientLight intensity={0.3} />
          <ParticleSystem />
        </Canvas>
      </div>
      
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
        <h2 className="text-6xl font-bold mb-8">Connect With Us</h2>
        <p className="text-xl text-gray-400 mb-12 font-mono">
          Interact with the particles above
        </p>
        <div className="flex gap-8">
          <a href="#" className="text-lg hover:text-blue-400 transition-colors">Twitter</a>
          <a href="#" className="text-lg hover:text-blue-400 transition-colors">Discord</a>
          <a href="#" className="text-lg hover:text-blue-400 transition-colors">GitHub</a>
        </div>
      </div>
    </section>
  );
}
