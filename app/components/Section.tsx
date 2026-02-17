"use client";

import { useEffect, useRef, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface SectionProps {
  id?: string;
  title?: string | ReactNode;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
}

export default function Section({
  id,
  title,
  subtitle,
  children,
  className = "",
  dark = false,
}: SectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Fade in title from bottom
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          {
            y: 50,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: titleRef.current,
              start: "top 80%",
              end: "top 50%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // Fade in content
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          {
            y: 80,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: contentRef.current,
              start: "top 85%",
              end: "top 55%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`section-padding ${dark ? "bg-black/30" : "bg-transparent"} backdrop-blur-sm ${className}`}
    >
      <div className="container-custom">
        {/* Section Header */}
        {(title || subtitle) && (
          <div ref={titleRef} className="mb-16 text-center">
            {subtitle && (
              <p className="text-accent-gray uppercase tracking-wider text-sm mb-4 font-mono">
                ////// {subtitle}
              </p>
            )}
            {title && (
              <h2 className="text-section-title font-bold gradient-text">
                {title}
              </h2>
            )}
          </div>
        )}

        {/* Section Content */}
        <div ref={contentRef}>{children}</div>
      </div>
    </section>
  );
}
