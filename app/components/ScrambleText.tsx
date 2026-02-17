"use client";

import { useEffect, useState } from "react";

interface ScrambleTextProps {
  children: string;
  className?: string;
  scrambleOnMount?: boolean;
  duration?: number;
}

export default function ScrambleText({
  children,
  className = "",
  scrambleOnMount = true,
  duration = 1000,
}: ScrambleTextProps) {
  const [displayText, setDisplayText] = useState(scrambleOnMount ? "" : children);
  const chars = "!<>-_\\/[]{}—=+*^?#________";

  useEffect(() => {
    if (!scrambleOnMount) return;

    let frame = 0;
    const totalFrames = duration / 50;
    const text = children;

    const scramble = () => {
      let newText = "";
      const progress = frame / totalFrames;

      for (let i = 0; i < text.length; i++) {
        if (i < progress * text.length) {
          newText += text[i];
        } else {
          newText += chars[Math.floor(Math.random() * chars.length)];
        }
      }

      setDisplayText(newText);
      frame++;

      if (frame <= totalFrames) {
        requestAnimationFrame(scramble);
      } else {
        setDisplayText(text);
      }
    };

    scramble();
  }, [children, scrambleOnMount, duration]);

  return <span className={className}>{displayText}</span>;
}
