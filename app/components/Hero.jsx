"use client";
import { useEffect } from "react";
import gsap from "gsap";

export default function Hero() {
  useEffect(() => {
    gsap.from(".hero-text", {
      y: 100,
      opacity: 0,
      duration: 1.2,
      ease: "power4.out",
      stagger: 0.15
    });
  }, []);

  return (
    <section className="hero">
      <h1 className="hero-text">We Build</h1>
      <h1 className="hero-text">The Future</h1>
      <h1 className="hero-text">On-Chain</h1>
    </section>
  );
}
