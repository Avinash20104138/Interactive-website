"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Scene3DProps {
  currentScene: number;
}

function CameraController({ currentScene }: Scene3DProps) {
  const { camera } = useThree();
  const cameraRef = useRef(camera);

  useEffect(() => {
    // Scene positions and rotations
    const scenes = [
      { position: [0, 0, 10], rotation: [0, 0, 0], fov: 75 },
      { position: [5, 2, 8], rotation: [0, -0.3, 0], fov: 60 },
      { position: [-3, -1, 12], rotation: [0, 0.4, 0], fov: 50 },
    ];

    const targetScene = scenes[currentScene] || scenes[0];

    gsap.to(camera.position, {
      x: targetScene.position[0],
      y: targetScene.position[1],
      z: targetScene.position[2],
      duration: 2,
      ease: "power2.inOut",
    });

    gsap.to(camera.rotation, {
      x: targetScene.rotation[0],
      y: targetScene.rotation[1],
      z: targetScene.rotation[2],
      duration: 2,
      ease: "power2.inOut",
    });

    if (camera instanceof THREE.PerspectiveCamera) {
      gsap.to(camera, {
        fov: targetScene.fov,
        duration: 2,
        ease: "power2.inOut",
        onUpdate: () => {
          camera.updateProjectionMatrix();
        },
      });
    }
  }, [currentScene, camera]);

  useFrame(() => {
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function SceneGeometry({ currentScene }: Scene3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const geometriesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    if (geometriesRef.current.length > 0) {
      geometriesRef.current.forEach((mesh, index) => {
        const isActive = index === currentScene;
        gsap.to(mesh.material, {
          opacity: isActive ? 1 : 0.2,
          duration: 1,
        });
        gsap.to(mesh.scale, {
          x: isActive ? 1 : 0.8,
          y: isActive ? 1 : 0.8,
          z: isActive ? 1 : 0.8,
          duration: 1,
          ease: "power2.out",
        });
      });
    }
  }, [currentScene]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Scene 1: Ice Crystal Structure */}
      <mesh
        ref={(el) => {
          if (el) geometriesRef.current[0] = el;
        }}
        position={[-3, 0, 0]}
      >
        <icosahedronGeometry args={[2, 1]} />
        <meshPhysicalMaterial
          color="#4f46e5"
          metalness={0.3}
          roughness={0.2}
          transmission={0.9}
          thickness={0.5}
          transparent
        />
      </mesh>

      {/* Scene 2: Geometric Grid */}
      <mesh
        ref={(el) => {
          if (el) geometriesRef.current[1] = el;
        }}
        position={[0, 0, 0]}
      >
        <torusKnotGeometry args={[1.5, 0.4, 128, 32]} />
        <meshPhysicalMaterial
          color="#8b5cf6"
          metalness={0.8}
          roughness={0.1}
          transparent
        />
      </mesh>

      {/* Scene 3: Particle Field */}
      <mesh
        ref={(el) => {
          if (el) geometriesRef.current[2] = el;
        }}
        position={[3, 0, 0]}
      >
        <octahedronGeometry args={[2, 2]} />
        <meshPhysicalMaterial
          color="#06b6d4"
          metalness={0.5}
          roughness={0.3}
          wireframe
          transparent
        />
      </mesh>

      {/* Ambient lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#4f46e5" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />
    </group>
  );
}

export default function SceneBasedScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const currentSceneRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const scenes = containerRef.current.querySelectorAll(".scroll-scene");

    scenes.forEach((scene, index) => {
      ScrollTrigger.create({
        trigger: scene,
        start: "top center",
        end: "bottom center",
        onEnter: () => {
          currentSceneRef.current = index;
          scene.classList.add("scene-active");
        },
        onLeave: () => {
          scene.classList.remove("scene-active");
        },
        onEnterBack: () => {
          currentSceneRef.current = index;
          scene.classList.add("scene-active");
        },
        onLeaveBack: () => {
          scene.classList.remove("scene-active");
        },
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <>
      {/* Fixed 3D Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
          <CameraController currentScene={currentSceneRef.current} />
          <SceneGeometry currentScene={currentSceneRef.current} />
        </Canvas>
      </div>

      {/* Scroll sections */}
      <div ref={containerRef} className="relative z-10">
        <section className="scroll-scene min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-6xl font-bold mb-4">Scene 01</h2>
            <p className="text-xl text-gray-400">Ice Crystal Formation</p>
          </div>
        </section>

        <section className="scroll-scene min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-6xl font-bold mb-4">Scene 02</h2>
            <p className="text-xl text-gray-400">Geometric Precision</p>
          </div>
        </section>

        <section className="scroll-scene min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-6xl font-bold mb-4">Scene 03</h2>
            <p className="text-xl text-gray-400">Particle Systems</p>
          </div>
        </section>
      </div>
    </>
  );
}
