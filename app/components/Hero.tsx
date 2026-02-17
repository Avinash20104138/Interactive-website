"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";

// Dynamically import Three.js scene to avoid SSR issues
const ThreeScene = dynamic(() => import("./ThreeScene"), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-black" />
});

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLHeadingElement | null)[]>([]);

  useEffect(() => {
    // Hero text animation on page load
    const ctx = gsap.context(() => {
      gsap.fromTo(
        textRefs.current,
        {
          y: 100,
          opacity: 0,
          rotationX: -90,
        },
        {
          y: 0,
          opacity: 1,
          rotationX: 0,
          duration: 1.2,
          ease: "power4.out",
          stagger: 0.15,
          delay: 0.2,
        }
      );

      // Subtle parallax effect on scroll
      gsap.to(heroRef.current, {
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        y: 200,
        opacity: 0.5,
        ease: "none",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const addToRefs = (el: HTMLHeadingElement | null) => {
    if (el && !textRefs.current.includes(el)) {
      textRefs.current.push(el);
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Three.js Background */}
      <div className="absolute inset-0 z-0">
        <ThreeScene />
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60 z-10" />

      {/* Top Left - Copyright */}
      <div className="absolute top-8 left-8 z-30 text-left font-mono text-xs md:text-sm text-gray-400 leading-relaxed">
        <div className="mb-1 text-gray-500">// Copyright © 2026</div>
        <div className="font-semibold text-white">Avi Innovation, Inc.</div>
        <div className="text-gray-500">All Rights Reserved.</div>
      </div>

      {/* Top Right - Manifesto */}
      <div className="absolute top-8 right-8 z-30 text-right font-mono text-xs md:text-sm text-gray-400 leading-relaxed max-w-xs">
        <div className="text-gray-500 mb-2">////// Manifesto</div>
        <div className="text-gray-300">
          Our mission is to create the largest onchain community, driving the consumer crypto revolution.
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative z-20 container-custom text-center">
        <div className="space-y-4 md:space-y-6">
          <h1
            ref={addToRefs}
            className="text-hero font-bold tracking-tight perspective-1000"
          >
            <span className="gradient-text">We Build</span>
          </h1>
          <h1
            ref={addToRefs}
            className="text-hero font-bold tracking-tight perspective-1000"
          >
            <span className="gradient-text">The Future</span>
          </h1>
          <h1
            ref={addToRefs}
            className="text-hero font-bold tracking-tight perspective-1000"
          >
            <span className="gradient-text">On-Chain</span>
          </h1>
        </div>
      </div>

      {/* Bottom Left - Scroll indicator + Sound control */}
      <div
        ref={addToRefs}
        className="absolute bottom-8 left-8 z-30 text-left font-mono text-xs md:text-sm text-gray-400"
      >
        <div className="mb-4">
          Scroll down to
          <br />
          discover.
        </div>
        <button className="flex items-center gap-2 hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>
          <span>Sound: Off</span>
        </button>
      </div>
    </section>
  );
}

