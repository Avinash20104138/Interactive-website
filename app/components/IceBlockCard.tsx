"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface IceBlockProps {
  seed?: number;
  isHovered?: boolean;
}

function IceBlock({ seed = 1, isHovered = false }: IceBlockProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);

  // Procedurally generate ice block geometry
  const geometry = useMemo(() => {
    const baseGeometry = new THREE.BoxGeometry(2, 2, 2, 4, 4, 4);
    const positions = baseGeometry.attributes.position;

    // Pseudo-random function based on seed
    const random = (index: number) => {
      const x = Math.sin(seed * index * 12.9898 + index * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };

    // Deform vertices to create organic ice-like shape
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);

      const noise = random(i) * 0.3;
      const distanceFromCenter = Math.sqrt(x * x + y * y + z * z);

      positions.setXYZ(
        i,
        x + (random(i) - 0.5) * noise,
        y + (random(i + 100) - 0.5) * noise,
        z + (random(i + 200) - 0.5) * noise
      );
    }

    positions.needsUpdate = true;
    baseGeometry.computeVertexNormals();

    return baseGeometry;
  }, [seed]);

  // Custom shader for ice material
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform float uHover;
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    // Simplex noise function
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    
    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      
      i = mod289(i);
      vec4 p = permute(permute(permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
    
    void main() {
      // Ice crystal noise
      float noise = snoise(vPosition * 2.0 + uTime * 0.1);
      float noise2 = snoise(vPosition * 4.0 - uTime * 0.05);
      
      // Fresnel effect for ice edges
      vec3 viewDirection = normalize(cameraPosition - vPosition);
      float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), 3.0);
      
      // Color mixing
      vec3 iceColor = mix(uColor, vec3(1.0), fresnel * 0.5);
      iceColor += noise * 0.1;
      iceColor += noise2 * 0.05;
      
      // Add sparkle effect on hover
      float sparkle = step(0.98, noise) * uHover;
      iceColor += sparkle * 0.5;
      
      // Opacity based on fresnel
      float opacity = 0.6 + fresnel * 0.4;
      opacity *= (1.0 + uHover * 0.3);
      
      gl_FragColor = vec4(iceColor, opacity);
    }
  `;

  useEffect(() => {
    if (materialRef.current) {
      gsap.to(materialRef.current.userData, {
        uHover: isHovered ? 1 : 0,
        duration: 0.4,
        ease: "power2.out",
      });
    }
  }, [isHovered]);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.2;
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.1;
    }

    if (materialRef.current) {
      // @ts-ignore
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
      // @ts-ignore
      materialRef.current.uniforms.uHover.value = materialRef.current.userData.uHover || 0;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uHover: { value: 0 },
          uColor: { value: new THREE.Color("#4f46e5") },
        }}
        transparent
        side={THREE.DoubleSide}
        userData={{ uHover: 0 }}
      />
    </mesh>
  );
}

interface IceBlockCardProps {
  title: string;
  description: string;
  seed?: number;
}

export default function IceBlockCard({ title, description, seed }: IceBlockCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    gsap.from(cardRef.current, {
      scrollTrigger: {
        trigger: cardRef.current,
        start: "top 90%",
        toggleActions: "play none none reverse",
      },
      y: 100,
      opacity: 0,
      scale: 0.8,
      duration: 1,
      ease: "power3.out",
    });
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative group cursor-pointer transform transition-all duration-500 hover:scale-105"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 3D Ice Block */}
      <div className="aspect-square rounded-2xl overflow-hidden bg-black/40 backdrop-blur-md border border-white/10 shadow-2xl shadow-purple-500/20">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <IceBlock seed={seed} isHovered={isHovered} />
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#8b5cf6" />
          <pointLight position={[-10, -5, -10]} intensity={0.5} color="#4f46e5" />
        </Canvas>
      </div>

      {/* Content Overlay */}
      <div className="mt-6">
        <h3 className="text-2xl font-bold mb-2 group-hover:text-purple-400 transition-colors duration-300">
          {title}
        </h3>
        <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{description}</p>
      </div>

      {/* Glow effect on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/0 to-cyan-500/0 group-hover:from-purple-500/10 group-hover:to-cyan-500/10 transition-all duration-500 pointer-events-none" />
    </div>
  );
}

// Export React import
import { useState } from "react";
