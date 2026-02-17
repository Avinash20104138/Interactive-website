"use client";

import { useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

// Enhanced particle system with more dramatic effects
function EnhancedParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 5000;

  const { positions, velocities, sizes } = useRef({
    positions: new Float32Array(particleCount * 3),
    velocities: new Float32Array(particleCount * 3),
    sizes: new Float32Array(particleCount),
  }).current;

  useEffect(() => {
    // Initialize particle data
    for (let i = 0; i < particleCount; i++) {
      // Spread particles in a larger volume
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;

      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      sizes[i] = Math.random() * 3 + 1;
    }
  }, []);

  useFrame((state) => {
    if (!particlesRef.current) return;

    const positions = particlesRef.current.geometry.attributes.position
      .array as Float32Array;

    // Update particle positions with flow field
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      positions[i3] += velocities[i3];
      positions[i3 + 1] += velocities[i3 + 1];
      positions[i3 + 2] += velocities[i3 + 2];

      // Add curl noise movement
      const time = state.clock.elapsedTime;
      positions[i3 + 1] += Math.sin(positions[i3] * 0.1 + time) * 0.01;
      positions[i3] += Math.cos(positions[i3 + 2] * 0.1 + time) * 0.01;

      // Boundary wrapping
      if (Math.abs(positions[i3]) > 25) positions[i3] *= -0.5;
      if (Math.abs(positions[i3 + 1]) > 25) positions[i3 + 1] *= -0.5;
      if (Math.abs(positions[i3 + 2]) > 25) positions[i3 + 2] *= -0.5;
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.rotation.y += 0.0001;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particleCount}
          array={sizes}
          itemSize={1}
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={`
          attribute float size;
          varying vec3 vColor;
          uniform float uTime;
          
          void main() {
            vColor = vec3(0.5 + position.x * 0.01, 0.4 + position.y * 0.01, 0.9);
            
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          
          void main() {
            vec2 center = gl_PointCoord - 0.5;
            float dist = length(center);
            
            if (dist > 0.5) discard;
            
            float alpha = smoothstep(0.5, 0.2, dist);
            float glow = exp(-dist * 4.0);
            
            vec3 color = vColor + glow * 0.5;
            gl_FragColor = vec4(color, alpha * 0.6);
          }
        `}
        uniforms={{
          uTime: { value: 0 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Camera controller for dramatic movements
function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    let scrollY = 0;

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useFrame(() => {
    const scrollProgress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    
    // Smooth camera movement based on scroll
    camera.position.z = 15 - scrollProgress * 5;
    camera.position.y = scrollProgress * 3;
    camera.rotation.x = scrollProgress * 0.3;
  });

  return null;
}

// Main background component
export default function ContinuousBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 75 }}
        gl={{ antialias: true, alpha: true }}
      >
        <CameraController />
        <EnhancedParticles />
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#8b5cf6" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#3b82f6" />
      </Canvas>
    </div>
  );
}
