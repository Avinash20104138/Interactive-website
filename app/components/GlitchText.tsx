"use client";

import { useEffect, useRef, useState } from "react";

interface GlitchTextProps {
  children: string;
  className?: string;
  glitchOnHover?: boolean;
  autoGlitch?: boolean;
}

export default function GlitchText({
  children,
  className = "",
  glitchOnHover = false,
  autoGlitch = false,
}: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoGlitch) return;

    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 300);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoGlitch]);

  const handleMouseEnter = () => {
    if (glitchOnHover) {
      setIsGlitching(true);
    }
  };

  const handleMouseLeave = () => {
    if (glitchOnHover) {
      setIsGlitching(false);
    }
  };

  return (
    <span
      ref={textRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span className="relative z-10">{children}</span>
      
      {isGlitching && (
        <>
          {/* Red channel */}
          <span
            className="absolute top-0 left-0 z-0 opacity-80"
            style={{
              color: "#ff0000",
              transform: "translate(-2px, 0)",
              mixBlendMode: "screen",
            }}
          >
            {children}
          </span>
          
          {/* Blue channel */}
          <span
            className="absolute top-0 left-0 z-0 opacity-80"
            style={{
              color: "#00ffff",
              transform: "translate(2px, 0)",
              mixBlendMode: "screen",
            }}
          >
            {children}
          </span>
          
          {/* Green channel */}
          <span
            className="absolute top-0 left-0 z-0 opacity-60"
            style={{
              color: "#00ff00",
              transform: "translate(0, -1px)",
              mixBlendMode: "screen",
            }}
          >
            {children}
          </span>
        </>
      )}

      <style jsx>{`
        @keyframes glitch-anim {
          0% {
            clip-path: inset(40% 0 61% 0);
          }
          20% {
            clip-path: inset(92% 0 1% 0);
          }
          40% {
            clip-path: inset(43% 0 1% 0);
          }
          60% {
            clip-path: inset(25% 0 58% 0);
          }
          80% {
            clip-path: inset(54% 0 7% 0);
          }
          100% {
            clip-path: inset(58% 0 43% 0);
          }
        }
      `}</style>
    </span>
  );
}
