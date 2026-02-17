import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Enable React strict mode for better development experience
  reactStrictMode: true,
  // Experimental features
  experimental: {
    // Enable optimized package imports
    optimizePackageImports: ['gsap', '@react-three/fiber', '@react-three/drei'],
  },
};

export default nextConfig;

