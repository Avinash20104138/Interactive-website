"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface SoundSystemProps {
  autoPlay?: boolean;
  ambientVolume?: number;
}

export default function SoundSystem({
  autoPlay = false,
  ambientVolume = 0.3,
}: SoundSystemProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Initialize Web Audio API
  useEffect(() => {
    if (typeof window === "undefined") return;

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    audioContextRef.current = new AudioContext();

    // Create audio nodes
    gainNodeRef.current = audioContextRef.current.createGain();
    analyserRef.current = audioContextRef.current.createAnalyser();

    gainNodeRef.current.gain.value = ambientVolume;
    analyserRef.current.fftSize = 256;

    gainNodeRef.current.connect(analyserRef.current);
    analyserRef.current.connect(audioContextRef.current.destination);

    return () => {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [ambientVolume]);

  // Start ambient sound
  const startAmbient = () => {
    if (!audioContextRef.current || !gainNodeRef.current) return;

    // Resume audio context (required for user interaction)
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }

    // Create oscillator for ambient drone
    oscillatorRef.current = audioContextRef.current.createOscillator();
    oscillatorRef.current.type = "sine";
    oscillatorRef.current.frequency.value = 60; // Low frequency drone

    // Add slight modulation
    const modulator = audioContextRef.current.createOscillator();
    const modulatorGain = audioContextRef.current.createGain();
    modulator.frequency.value = 0.2; // Slow modulation
    modulatorGain.gain.value = 5;

    modulator.connect(modulatorGain);
    modulatorGain.connect(oscillatorRef.current.frequency);

    oscillatorRef.current.connect(gainNodeRef.current);

    oscillatorRef.current.start();
    modulator.start();

    // Fade in
    gsap.to(gainNodeRef.current.gain, {
      value: ambientVolume,
      duration: 2,
      ease: "power2.inOut",
    });

    setIsPlaying(true);
  };

  // Stop ambient sound
  const stopAmbient = () => {
    if (!oscillatorRef.current || !gainNodeRef.current) return;

    // Fade out
    gsap.to(gainNodeRef.current.gain, {
      value: 0,
      duration: 1,
      ease: "power2.inOut",
      onComplete: () => {
        if (oscillatorRef.current) {
          oscillatorRef.current.stop();
          oscillatorRef.current = null;
        }
        setIsPlaying(false);
      },
    });
  };

  // Toggle mute
  const toggleMute = () => {
    if (!gainNodeRef.current) return;

    if (isMuted) {
      gsap.to(gainNodeRef.current.gain, {
        value: ambientVolume,
        duration: 0.3,
      });
    } else {
      gsap.to(gainNodeRef.current.gain, {
        value: 0,
        duration: 0.3,
      });
    }

    setIsMuted(!isMuted);
  };

  // Play interaction sound (click, hover, etc.)
  const playInteractionSound = (frequency: number = 800, duration: number = 0.1) => {
    if (!audioContextRef.current) return;

    const osc = audioContextRef.current.createOscillator();
    const gain = audioContextRef.current.createGain();

    osc.connect(gain);
    gain.connect(audioContextRef.current.destination);

    osc.frequency.value = frequency;
    osc.type = "sine";

    gain.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContextRef.current.currentTime + duration
    );

    osc.start(audioContextRef.current.currentTime);
    osc.stop(audioContextRef.current.currentTime + duration);
  };

  // Auto-play on mount if enabled
  useEffect(() => {
    if (autoPlay) {
      // Delay to ensure user interaction
      const timer = setTimeout(() => {
        startAmbient();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [autoPlay]);

  // Expose sound functions globally
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).soundSystem = {
        playInteraction: playInteractionSound,
        toggle: () => (isPlaying ? stopAmbient() : startAmbient()),
        mute: toggleMute,
      };
    }
  }, [isPlaying]);

  return (
    <div className="fixed bottom-8 left-8 z-50">
      <button
        onClick={() => (isPlaying ? stopAmbient() : startAmbient())}
        onMouseEnter={() => playInteractionSound(1200, 0.05)}
        className="group relative w-12 h-12 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-purple-500/50 transition-all duration-300"
        aria-label={isPlaying ? "Stop sound" : "Play sound"}
      >
        {/* Sound waves animation */}
        <div className="absolute inset-0 flex items-center justify-center">
          {isPlaying && !isMuted && (
            <>
              <div className="absolute w-6 h-6 rounded-full bg-purple-500/20 animate-ping" />
              <div
                className="absolute w-4 h-4 rounded-full bg-purple-500/30 animate-ping"
                style={{ animationDelay: "0.2s" }}
              />
            </>
          )}
        </div>

        {/* Icon */}
        <div className="relative flex items-center justify-center w-full h-full">
          {isPlaying ? (
            isMuted ? (
              // Muted icon
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              // Playing icon
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                  clipRule="evenodd"
                />
              </svg>
            )
          ) : (
            // Stopped icon
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </div>
      </button>

      {/* Mute button (only shown when playing) */}
      {isPlaying && (
        <button
          onClick={toggleMute}
          onMouseEnter={() => playInteractionSound(1000, 0.05)}
          className="absolute -top-14 left-0 w-12 h-12 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-purple-500/50 transition-all duration-300 flex items-center justify-center"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          <span className="text-xs font-mono">{isMuted ? "OFF" : "ON"}</span>
        </button>
      )}
    </div>
  );
}
