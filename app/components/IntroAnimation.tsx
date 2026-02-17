"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

const ANIMATION_DURATION = 3.5; // seconds

// Animated Grid Plane
function AnimatedGrid() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const vertexShader = `
    varying vec2 vUv;
    uniform float uTime;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Wave effect
      float wave = sin(pos.x * 2.0 + uTime * 2.0) * 0.1;
      wave += sin(pos.z * 2.0 - uTime * 1.5) * 0.1;
      pos.y += wave;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uProgress;
    
    void main() {
      // Grid pattern
      vec2 grid = fract(vUv * 20.0);
      float gridLine = step(0.95, max(grid.x, grid.y));
      
      // Color with progress
      vec3 color = mix(
        vec3(0.4, 0.2, 0.8), // Purple
        vec3(0.2, 0.6, 1.0), // Blue
        vUv.y
      );
      
      // Fade based on progress
      float alpha = gridLine * (1.0 - uProgress);
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 3, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[20, 20, 40, 40]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uProgress: { value: 0 },
        }}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Particle Burst
function ParticleBurst({ progress }: { progress: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  useEffect(() => {
    if (!pointsRef.current) return;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Burst outward
      const angle = (i / count) * Math.PI * 2;
      const radius = progress * 5;
      
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle * 2) * radius;
      positions[i3 + 2] = Math.sin(angle) * radius;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  }, [progress]);

  const particleCount = 1000;
  const positions = new Float32Array(particleCount * 3);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#8b5cf6"
        transparent
        opacity={1 - progress}
        sizeAttenuation
      />
    </points>
  );
}

// Main Intro Scene
function IntroScene({ onComplete }: { onComplete?: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timeline = gsap.timeline({
      onComplete: onComplete || (() => {}),
    });

    timeline
      .to({}, { duration: 2 }) // Hold for 2 seconds
      .to(
        {},
        {
          duration: 1.5,
          onUpdate: function () {
            setProgress(this.progress());
          },
        }
      );

    return () => {
      timeline.kill();
    };
  }, [onComplete]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <AnimatedGrid />
      <ParticleBurst progress={progress} />
    </>
  );
}

interface IntroAnimationProps {
  onComplete?: () => void;
}

export default function IntroAnimation({ onComplete }: IntroAnimationProps = {}) {
  const [textProgress, setTextProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(
      {},
      {
        duration: 2,
        onUpdate: function () {
          setTextProgress(this.progress());
        },
      }
    );

    // Auto-hide after animation completes
    const timer = setTimeout(() => {
      if (containerRef.current) {
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: "power2.inOut",
          onComplete: () => {
            setIsVisible(false);
            onComplete?.();
          },
        });
      }
    }, ANIMATION_DURATION * 1000 + 500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!isVisible) return null;

  if (!isVisible) return null;

  return (
    <div ref={containerRef} className="fixed inset-0 z-[100] bg-black">
      {/* 3D Background */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
          <IntroScene onComplete={() => {}} />
        </Canvas>
      </div>

      {/* Text Overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="text-center font-mono"
          style={{
            opacity: textProgress,
            transform: `translateY(${(1 - textProgress) * 50}px)`,
          }}
        >
          <div className="text-sm text-gray-500 mb-4">// INITIALIZING</div>
          <div className="text-6xl font-bold text-white tracking-wider">Avi Innovation</div>
          <div className="text-sm text-gray-400 mt-4">Building the future...</div>
        </div>
      </div>
    </div>
  );
}
