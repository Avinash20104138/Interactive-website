"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ContentSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  dark?: boolean;
}

export default function ContentSection({ title, subtitle, children, dark }: ContentSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.from(sectionRef.current.querySelectorAll(".animate-in"), {
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      y: 60,
      opacity: 0,
      duration: 1,
      stagger: 0.2,
      ease: "power3.out",
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`min-h-screen py-20 px-8 ${dark ? "bg-gray-900 text-white" : "bg-[#d8dfe7] text-gray-900"}`}
    >
      <div className="max-w-6xl mx-auto">
        {subtitle && (
          <div className={`animate-in font-mono text-sm mb-4 ${dark ? "text-gray-400" : "text-gray-500"}`}>
            {subtitle}
          </div>
        )}
        <h2 className={`animate-in text-5xl font-bold mb-12 ${dark ? "text-white" : "text-gray-900"}`}>
          {title}
        </h2>
        <div className="animate-in">{children}</div>
      </div>
    </section>
  );
}
