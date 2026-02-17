"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface TextRevealProps {
  children: string;
  className?: string;
  delay?: number;
}

export default function TextReveal({ children, className = "", delay = 0 }: TextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !textRef.current) return;

    const words = children.split(" ");
    const wordElements = textRef.current.querySelectorAll(".word");

    const ctx = gsap.context(() => {
      // Create scroll-triggered animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          end: "top 20%",
          toggleActions: "play none none reverse",
        },
      });

      // Animate each word
      wordElements.forEach((word, i) => {
        tl.from(
          word,
          {
            opacity: 0,
            y: 50,
            rotationX: -45,
            transformOrigin: "50% 100%",
            duration: 0.8,
            ease: "power3.out",
          },
          delay + i * 0.05
        );

        // Add glitch effect on reveal
        tl.to(
          word,
          {
            textShadow: "2px 2px #ff00ff, -2px -2px #00ffff",
            duration: 0.1,
            repeat: 1,
            yoyo: true,
          },
          delay + i * 0.05 + 0.4
        );
      });
    });

    return () => ctx.revert();
  }, [children, delay]);

  const words = children.split(" ");

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div ref={textRef} className="perspective-1000">
        {words.map((word, i) => (
          <span
            key={i}
            className="word inline-block mr-[0.3em]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
