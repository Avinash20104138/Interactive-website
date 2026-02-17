"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";

const ThreeScene = dynamic(() => import("./ThreeScene"), {
  ssr: false,
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function EnhancedHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const overlaysRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (!heroRef.current || !titleRef.current || !subtitleRef.current) return;

    const ctx = gsap.context(() => {
      // Dramatic title animation
      const titleChars = titleRef.current?.querySelectorAll(".char");
      
      if (titleChars && titleChars.length > 0) {
        gsap.from(titleChars, {
          opacity: 0,
          y: 100,
          rotationX: -90,
          transformOrigin: "50% 100%",
          stagger: 0.05,
          duration: 1.2,
          ease: "power4.out",
          delay: 0.5,
        });
      }

      // Subtitle animation
      gsap.from(subtitleRef.current, {
        opacity: 0,
        y: 30,
        duration: 1,
        delay: 1.5,
        ease: "power2.out",
      });

      // Corner overlays animation
      overlaysRef.current.forEach((overlay, i) => {
        gsap.from(overlay, {
          opacity: 0,
          x: i % 2 === 0 ? -50 : 50,
          duration: 0.8,
          delay: 2 + i * 0.1,
          ease: "power2.out",
        });
      });

      // Parallax scroll effect
      gsap.to(heroRef.current, {
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
        y: 300,
        opacity: 0.3,
        scale: 1.1,
        ease: "none",
      });

      // Title parallax
      gsap.to(titleRef.current, {
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 2,
        },
        y: 200,
        scale: 0.8,
        ease: "none",
      });
    });

    return () => ctx.revert();
  }, []);

  const splitText = (text: string) => {
    return text.split("").map((char, i) => (
      <span
        key={i}
        className="char inline-block"
        style={{ display: char === " " ? "inline" : "inline-block" }}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    ));
  };

  return (
    <section
      ref={heroRef}
      className="relative h-screen w-full overflow-hidden bg-black"
    >
      {/* 3D Background */}
      <div className="absolute inset-0 z-0">
        <ThreeScene />
      </div>

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/60 z-[1]" />
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/10 to-blue-900/10 z-[1]" />

      {/* Corner Overlays */}
      <div
        ref={(el) => { if (el) overlaysRef.current[0] = el; }}
        className="absolute top-8 left-8 z-10 font-mono text-xs text-gray-400"
      >
        <div className="flex items-center gap-2">
          <span className="text-purple-500">©</span>
          <span>2024 Avi Innovation INC.</span>
        </div>
      </div>

      <div
        ref={(el) => { if (el) overlaysRef.current[1] = el; }}
        className="absolute top-8 right-8 z-10 font-mono text-xs text-gray-400"
      >
        <div className="text-right">
          <div className="text-purple-500 mb-1">// MANIFESTO</div>
          <div className="text-[10px] max-w-[200px]">
            Building the future of decentralized technology
          </div>
        </div>
      </div>

      <div
        ref={(el) => { if (el) overlaysRef.current[2] = el; }}
        className="absolute bottom-8 left-8 z-10 font-mono text-xs text-gray-400"
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-purple-500 rounded-full animate-pulse" />
            <span>SCROLL</span>
          </div>
          <div className="h-px w-12 bg-gradient-to-r from-purple-500 to-transparent" />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-[2] h-full flex items-center justify-center">
        <div className="text-center px-4">
          {/* Main Title */}
          <div
            ref={titleRef}
            className="mb-6 font-bold text-white perspective-1000"
            style={{
              fontSize: "clamp(4rem, 15vw, 12rem)",
              lineHeight: 0.9,
              letterSpacing: "-0.02em",
            }}
          >
            {splitText("Avi Innovation")}
          </div>

          {/* Subtitle */}
          <div
            ref={subtitleRef}
            className="font-mono text-lg md:text-xl text-gray-300 tracking-wider"
          >
            <span className="text-purple-400">///</span> BUILDING THE FUTURE
            <span className="text-cyan-400">.</span>
          </div>

          {/* Animated Line */}
          <div className="mt-8 flex justify-center">
            <div className="h-px w-32 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
          </div>
        </div>
      </div>

      {/* Noise Texture Overlay */}
      <div
        className="absolute inset-0 z-[3] pointer-events-none opacity-[0.02] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
        }}
      />
    </section>
  );
}
