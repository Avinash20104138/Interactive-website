"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleSystemProps {
  mousePosition: { x: number; y: number };
}

function ParticleSystem({ mousePosition }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { size } = useThree();

  // Create particle positions and properties
  const particlesData = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Initial positions in a volume
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // Random velocities
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      // Particle sizes
      sizes[i] = Math.random() * 2 + 0.5;

      // Colors - blue to purple gradient
      const t = Math.random();
      colors[i * 3] = 0.3 + t * 0.5; // R
      colors[i * 3 + 1] = 0.3 + t * 0.3; // G
      colors[i * 3 + 2] = 0.8 + t * 0.2; // B
    }

    return { positions, velocities, sizes, colors, count };
  }, []);

  // Custom shader for particles
  const vertexShader = `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uSize;
    attribute float size;
    attribute vec3 color;
    varying vec3 vColor;
    varying float vAlpha;
    
    void main() {
      vColor = color;
      
      vec3 pos = position;
      
      // Mouse interaction
      vec2 mousePos = uMouse * 10.0;
      float dist = length(pos.xy - mousePos);
      float force = smoothstep(5.0, 0.0, dist);
      
      pos.xy += normalize(pos.xy - mousePos) * force * 2.0;
      pos.z += force * 3.0;
      
      // Wave motion
      pos.y += sin(pos.x * 0.5 + uTime) * 0.5;
      pos.x += cos(pos.y * 0.5 + uTime * 0.8) * 0.3;
      
      vAlpha = smoothstep(10.0, 0.0, dist) * 0.5 + 0.5;
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = size * uSize * (300.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    varying vec3 vColor;
    varying float vAlpha;
    
    void main() {
      // Circular particle shape
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      
      if (dist > 0.5) discard;
      
      // Soft edges
      float alpha = smoothstep(0.5, 0.3, dist) * vAlpha;
      
      // Add glow
      float glow = exp(-dist * 4.0) * 0.5;
      vec3 color = vColor + glow;
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      const velocities = particlesData.velocities;

      // Update particle positions
      for (let i = 0; i < particlesData.count; i++) {
        positions[i * 3] += velocities[i * 3];
        positions[i * 3 + 1] += velocities[i * 3 + 1];
        positions[i * 3 + 2] += velocities[i * 3 + 2];

        // Boundary check and wrap
        if (Math.abs(positions[i * 3]) > 15) {
          positions[i * 3] = -positions[i * 3] * 0.5;
        }
        if (Math.abs(positions[i * 3 + 1]) > 10) {
          positions[i * 3 + 1] = -positions[i * 3 + 1] * 0.5;
        }
        if (Math.abs(positions[i * 3 + 2]) > 10) {
          positions[i * 3 + 2] = -positions[i * 3 + 2] * 0.5;
        }
      }

      pointsRef.current.geometry.attributes.position.needsUpdate = true;

      // Update uniforms
      // @ts-ignore
      pointsRef.current.material.uniforms.uTime.value = clock.getElapsedTime();
      // @ts-ignore
      pointsRef.current.material.uniforms.uMouse.value = [
        mousePosition.x,
        mousePosition.y,
      ];
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particlesData.count}
          array={particlesData.positions}
          itemSize={3}
          args={[particlesData.positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particlesData.count}
          array={particlesData.sizes}
          itemSize={1}
          args={[particlesData.sizes, 1]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particlesData.count}
          array={particlesData.colors}
          itemSize={3}
          args={[particlesData.colors, 3]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uMouse: { value: [0, 0] },
          uSize: { value: 1 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleFooter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mousePosition.current = {
          x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
          y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
        };
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <footer ref={containerRef} className="relative h-[500px] bg-black overflow-hidden">
      {/* Particle Canvas */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
          <ParticleSystem mousePosition={mousePosition.current} />
        </Canvas>
      </div>

      {/* Footer Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-5xl md:text-7xl font-bold mb-6">
          Let's Create Something
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
            Extraordinary
          </span>
        </h2>

        <p className="text-xl text-gray-400 mb-8 max-w-2xl">
          Interact with the particles and feel the energy of innovation
        </p>

        <div className="flex gap-6 font-mono text-sm">
          <a
            href="mailto:hello@igloo.inc"
            className="hover:text-purple-400 transition-colors"
          >
            hello@igloo.inc
          </a>
          <span className="text-gray-600">|</span>
          <a href="#" className="hover:text-purple-400 transition-colors">
            Twitter
          </a>
          <span className="text-gray-600">|</span>
          <a href="#" className="hover:text-purple-400 transition-colors">
            Instagram
          </a>
          <span className="text-gray-600">|</span>
          <a href="#" className="hover:text-purple-400 transition-colors">
            LinkedIn
          </a>
        </div>

        <div className="mt-12 font-mono text-xs text-gray-600">
          © 2024 Avi Innovation INC. — All rights reserved
        </div>
      </div>
    </footer>
  );
}
