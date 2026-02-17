"use client";

import { useState } from "react";
import PerformanceMonitor from "./components/PerformanceMonitor";
import IntroSequence from "./components/IntroSequence";
import HeroSection from "./components/HeroSection";
import ContentSection from "./components/ContentSection";
import ProjectCard2 from "./components/ProjectCard2";
import ScrambleText from "./components/ScrambleText";
import GlitchText from "./components/GlitchText";
import InteractiveParticleFooter from "./components/InteractiveParticleFooter";

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  
  return (
    <>
      {/* Intro Animation */}
      {showIntro && <IntroSequence onComplete={() => setShowIntro(false)} />}
      
      <div className="relative bg-[#d8dfe7]">
      {/* Performance Monitor */}
      <PerformanceMonitor />
      
      {/* PHASE 01: Hero with Interactive 3D */}
      <HeroSection />
      
      {/* PHASE 02: Mission Statement */}
      <ContentSection title={<ScrambleText duration={1200}>Our Mission</ScrambleText>} subtitle="///// PHASE_02">
        <div className="max-w-4xl mx-auto">
          <div className="text-3xl md:text-5xl font-bold text-gray-800 leading-tight mb-12">
            We build <GlitchText intensity={2}>revolutionary</GlitchText> digital experiences
            that push the boundaries of what's possible on the blockchain.
          </div>
          <div className="grid md:grid-cols-3 gap-8 text-gray-700">
            <div>
              <div className="text-6xl font-mono text-gray-400 mb-4">01</div>
              <h3 className="text-xl font-bold mb-3">Decentralized</h3>
              <p className="text-sm leading-relaxed">
                Building trustless systems that empower individuals and eliminate
                centralized control.
              </p>
            </div>
            <div>
              <div className="text-6xl font-mono text-gray-400 mb-4">02</div>
              <h3 className="text-xl font-bold mb-3">Immersive</h3>
              <p className="text-sm leading-relaxed">
                Creating engaging 3D experiences that blend art, technology,
                and innovation seamlessly.
              </p>
            </div>
            <div>
              <div className="text-6xl font-mono text-gray-400 mb-4">03</div>
              <h3 className="text-xl font-bold mb-3">Scalable</h3>
              <p className="text-sm leading-relaxed">
                Architecting solutions that grow with your vision, from prototype
                to production.
              </p>
            </div>
          </div>
        </div>
      </ContentSection>

      {/* PHASE 03: Services & Capabilities */}
      <ContentSection 
        title={<ScrambleText duration={1200}>What We Build</ScrambleText>} 
        subtitle="///// PHASE_03"
        dark
      >
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="border-l-4 border-white pl-6">
              <h3 className="text-2xl font-bold text-white mb-3">Web3 Infrastructure</h3>
              <p className="text-gray-300 leading-relaxed">
                Smart contracts, DeFi protocols, DAOs, and blockchain integrations
                built with security and scalability at the core.
              </p>
            </div>
            <div className="border-l-4 border-white pl-6">
              <h3 className="text-2xl font-bold text-white mb-3">Immersive Experiences</h3>
              <p className="text-gray-300 leading-relaxed">
                3D worlds, WebGL animations, interactive interfaces that captivate
                and engage users like never before.
              </p>
            </div>
            <div className="border-l-4 border-white pl-6">
              <h3 className="text-2xl font-bold text-white mb-3">Digital Products</h3>
              <p className="text-gray-300 leading-relaxed">
                Full-stack applications, mobile experiences, and platforms that
                deliver exceptional user experiences.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <div className="text-5xl font-bold text-white mb-2">120+</div>
              <div className="text-gray-300 text-sm">Smart Contracts Deployed</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <div className="text-5xl font-bold text-white mb-2">$3.2B</div>
              <div className="text-gray-300 text-sm">Total Value Locked</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <div className="text-5xl font-bold text-white mb-2">500K+</div>
              <div className="text-gray-300 text-sm">Active Users</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <div className="text-5xl font-bold text-white mb-2">24/7</div>
              <div className="text-gray-300 text-sm">Global Support</div>
            </div>
          </div>
        </div>
      </ContentSection>

      {/* PHASE 04: Featured Portfolio */}
      <ContentSection title={<ScrambleText duration={1200}>Featured Work</ScrambleText>} subtitle="///// PHASE_04">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <ProjectCard2
            title="Arctic Protocol"
            description="Next-gen DeFi protocol with advanced liquidity management and yield optimization"
            category="WEB3_INFRASTRUCTURE"
          />
          <ProjectCard2
            title="Frost Marketplace"
            description="NFT marketplace with layer-2 scaling and zero gas fees for creators"
            category="DIGITAL_PLATFORM"
          />
          <ProjectCard2
            title="Crystal DAO"
            description="Decentralized autonomous organization with on-chain governance"
            category="WEB3_INFRASTRUCTURE"
          />
          <ProjectCard2
            title="Glacier Metaverse"
            description="Immersive 3D metaverse experience with real-time multiplayer"
            category="IMMERSIVE_3D"
          />
          <ProjectCard2
            title="Ice Chain Explorer"
            description="Real-time blockchain analytics with advanced transaction monitoring"
            category="DIGITAL_PLATFORM"
          />
          <ProjectCard2
            title="Aurora Framework"
            description="Full-stack Web3 development kit with React and Solidity integration"
            category="WEB3_INFRASTRUCTURE"
          />
        </div>
      </ContentSection>

      {/* PHASE 05: Our Approach */}
      <ContentSection 
        title={<ScrambleText duration={1200}>Our Approach</ScrambleText>} 
        subtitle="///// PHASE_05"
        dark
      >
        <div className="grid md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-400 to-cyan-300 flex items-center justify-center">
              <span className="text-4xl">⚡</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Performance First</h3>
            <p className="text-gray-300 leading-relaxed">
              Optimized code, efficient algorithms, and cutting-edge technologies
              ensure lightning-fast experiences.
            </p>
          </div>
          <div>
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-400 to-blue-300 flex items-center justify-center">
              <span className="text-4xl">🔐</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Security Focused</h3>
            <p className="text-gray-300 leading-relaxed">
              Rigorous audits, best practices, and battle-tested patterns
              keep your assets safe.
            </p>
          </div>
          <div>
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-cyan-400 to-purple-300 flex items-center justify-center">
              <span className="text-4xl">✨</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">User Centric</h3>
            <p className="text-gray-300 leading-relaxed">
              Beautiful interfaces and intuitive interactions make complex
              technology accessible to everyone.
            </p>
          </div>
        </div>
      </ContentSection>

      {/* PHASE 06: Interactive Particle Footer */}
      <InteractiveParticleFooter />
    </div>
    </>
  );
}
