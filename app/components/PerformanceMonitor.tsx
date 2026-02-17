"use client";

import { useEffect, useRef, useState } from "react";

interface PerformanceMetrics {
  fps: number;
  memory: number;
  renderTime: number;
  drawCalls: number;
}

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memory: 0,
    renderTime: 0,
    drawCalls: 0,
  });
  const [isVisible, setIsVisible] = useState(false);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const fpsHistoryRef = useRef<number[]>([]);

  useEffect(() => {
    let animationId: number;

    const measurePerformance = () => {
      const now = performance.now();
      const delta = now - lastTimeRef.current;

      frameCountRef.current++;

      // Update FPS every second
      if (delta >= 1000) {
        const fps = Math.round((frameCountRef.current * 1000) / delta);
        fpsHistoryRef.current.push(fps);

        // Keep last 60 measurements
        if (fpsHistoryRef.current.length > 60) {
          fpsHistoryRef.current.shift();
        }

        // Get memory usage if available
        const memory =
          (performance as any).memory?.usedJSHeapSize / 1048576 || 0;

        setMetrics((prev) => ({
          ...prev,
          fps,
          memory,
        }));

        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      animationId = requestAnimationFrame(measurePerformance);
    };

    measurePerformance();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  // Keyboard shortcut to toggle visibility
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "p" && e.shiftKey && e.ctrlKey) {
        setIsVisible((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed top-4 right-4 z-[9999] w-8 h-8 rounded bg-black/50 backdrop-blur-sm border border-white/10 hover:border-purple-500/50 transition-all font-mono text-xs flex items-center justify-center"
        title="Show performance monitor (Ctrl+Shift+P)"
      >
        ⚡
      </button>
    );
  }

  const avgFps =
    fpsHistoryRef.current.length > 0
      ? Math.round(
          fpsHistoryRef.current.reduce((a, b) => a + b, 0) /
            fpsHistoryRef.current.length
        )
      : 60;

  const fpsColor =
    metrics.fps >= 55
      ? "text-green-400"
      : metrics.fps >= 30
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <div className="fixed top-4 right-4 z-[9999] w-72 bg-black/80 backdrop-blur-md border border-white/10 rounded-lg p-4 font-mono text-xs">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-bold">PERFORMANCE</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Metrics */}
      <div className="space-y-2">
        {/* FPS */}
        <div className="flex items-center justify-between">
          <span className="text-gray-400">FPS</span>
          <div className="flex items-center gap-2">
            <span className={`${fpsColor} font-bold`}>{metrics.fps}</span>
            <span className="text-gray-600">avg: {avgFps}</span>
          </div>
        </div>

        {/* FPS Graph */}
        <div className="h-12 bg-black/40 rounded flex items-end gap-[1px] px-1">
          {fpsHistoryRef.current.slice(-60).map((fps, i) => {
            const height = (fps / 60) * 100;
            const color =
              fps >= 55
                ? "bg-green-500"
                : fps >= 30
                ? "bg-yellow-500"
                : "bg-red-500";
            return (
              <div
                key={i}
                className={`flex-1 ${color} opacity-70 transition-all`}
                style={{ height: `${Math.min(height, 100)}%` }}
              />
            );
          })}
        </div>

        {/* Memory */}
        {metrics.memory > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Memory</span>
            <span className="text-cyan-400">
              {metrics.memory.toFixed(1)} MB
            </span>
          </div>
        )}

        {/* Connection Type */}
        <div className="flex items-center justify-between">
          <span className="text-gray-400">Connection</span>
          <span className="text-purple-400">
            {(navigator as any).connection?.effectiveType || "unknown"}
          </span>
        </div>

        {/* Device Info */}
        <div className="flex items-center justify-between">
          <span className="text-gray-400">Device</span>
          <span className="text-purple-400">
            {typeof window !== "undefined" &&
            window.innerWidth < 768
              ? "Mobile"
              : "Desktop"}
          </span>
        </div>

        {/* WebGL Info */}
        <div className="flex items-center justify-between">
          <span className="text-gray-400">Renderer</span>
          <span className="text-blue-400 truncate max-w-[150px]" title={getWebGLRenderer()}>
            {getWebGLRenderer()}
          </span>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-4 pt-3 border-t border-white/10">
        <div className="text-gray-500 text-[10px]">
          {metrics.fps < 30 && (
            <div className="text-red-400 mb-1">
              ⚠️ Low FPS detected. Consider:
              <ul className="ml-4 mt-1 list-disc">
                <li>Reducing particle count</li>
                <li>Disabling 3D effects on mobile</li>
                <li>Closing other applications</li>
              </ul>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span>Toggle: Ctrl+Shift+P</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to get WebGL renderer info
function getWebGLRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return "Unknown";

    const debugInfo = (gl as any).getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      const renderer = (gl as any).getParameter(
        debugInfo.UNMASKED_RENDERER_WEBGL
      );
      return renderer || "Unknown";
    }
    return "WebGL";
  } catch {
    return "Unknown";
  }
}
