"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

interface ChromaticTransitionProps {
  isActive: boolean;
  onComplete?: () => void;
}

// Custom shader for chromatic aberration effect
const ChromaticMaterial = () => {
  const { size } = useThree();
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float uAberration;
    uniform float uProgress;
    uniform vec2 uResolution;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      vec2 center = vec2(0.5);
      vec2 dir = uv - center;
      float dist = length(dir);
      
      // Apply aberration based on distance from center
      float aberrationAmount = uAberration * dist * uProgress;
      
      vec2 uvR = uv + dir * aberrationAmount * 0.01;
      vec2 uvG = uv;
      vec2 uvB = uv - dir * aberrationAmount * 0.01;
      
      // Sample colors with offset UVs
      float r = smoothstep(0.3, 0.7, uvR.x) * (1.0 - uProgress);
      float g = smoothstep(0.3, 0.7, uvG.x) * (1.0 - uProgress);
      float b = smoothstep(0.3, 0.7, uvB.x) * (1.0 - uProgress);
      
      vec3 color = vec3(r, g, b);
      
      // Add noise during transition
      float noise = fract(sin(dot(uv * uResolution, vec2(12.9898, 78.233))) * 43758.5453);
      color += noise * 0.05 * uProgress;
      
      gl_FragColor = vec4(color, uProgress);
    }
  `;

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime = { value: clock.getElapsedTime() };
    }
  });

  return (
    <shaderMaterial
      ref={materialRef}
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      uniforms={{
        uAberration: { value: 2.0 },
        uProgress: { value: 0.0 },
        uResolution: { value: [size.width, size.height] },
        uTime: { value: 0 },
      }}
      transparent
    />
  );
};

function TransitionPlane({ isActive, onComplete }: ChromaticTransitionProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useEffect(() => {
    if (isActive && meshRef.current && materialRef.current) {
      const material = materialRef.current;
      
      // Animate chromatic aberration
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
        },
      });

      tl.to(material.uniforms.uProgress, {
        value: 1,
        duration: 0.4,
        ease: "power2.in",
      })
        .to(material.uniforms.uAberration, {
          value: 5,
          duration: 0.2,
        }, 0)
        .to(material.uniforms.uProgress, {
          value: 0,
          duration: 0.4,
          ease: "power2.out",
        })
        .to(material.uniforms.uAberration, {
          value: 2,
          duration: 0.2,
        }, "-=0.2");
    }
  }, [isActive, onComplete]);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[20, 20]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uAberration;
          uniform float uProgress;
          uniform vec2 uResolution;
          varying vec2 vUv;

          void main() {
            vec2 uv = vUv;
            vec2 center = vec2(0.5);
            vec2 dir = uv - center;
            float dist = length(dir);
            
            float aberrationAmount = uAberration * dist * uProgress;
            
            vec2 uvR = uv + dir * aberrationAmount * 0.01;
            vec2 uvG = uv;
            vec2 uvB = uv - dir * aberrationAmount * 0.01;
            
            float r = smoothstep(0.3, 0.7, uvR.x) * (1.0 - uProgress);
            float g = smoothstep(0.3, 0.7, uvG.x) * (1.0 - uProgress);
            float b = smoothstep(0.3, 0.7, uvB.x) * (1.0 - uProgress);
            
            vec3 color = vec3(r, g, b);
            
            float noise = fract(sin(dot(uv * 100.0, vec2(12.9898, 78.233))) * 43758.5453);
            color += noise * 0.05 * uProgress;
            
            gl_FragColor = vec4(color, uProgress * 0.8);
          }
        `}
        uniforms={{
          uAberration: { value: 2.0 },
          uProgress: { value: 0.0 },
          uResolution: { value: [window.innerWidth, window.innerHeight] },
        }}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

export default function ChromaticTransition({
  isActive,
  onComplete,
}: ChromaticTransitionProps) {
  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        gl={{ alpha: true, antialias: false }}
      >
        <TransitionPlane isActive={isActive} onComplete={onComplete} />
      </Canvas>
    </div>
  );
}
