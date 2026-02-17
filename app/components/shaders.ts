import * as THREE from "three";

/**
 * Ice Shader Material
 * Creates realistic ice appearance with refraction, fresnel, and internal structure
 */
export const createIceShader = (color: string = "#4f46e5") => {
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uTime;
    uniform float uFresnelPower;
    uniform float uIOR;
    uniform vec3 uLightPosition;
    
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    
    // 3D Simplex noise
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    
    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      
      i = mod289(i);
      vec4 p = permute(permute(permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
    
    void main() {
      vec3 viewDir = normalize(vViewPosition);
      vec3 normal = normalize(vNormal);
      
      // Fresnel effect
      float fresnel = pow(1.0 - abs(dot(viewDir, normal)), uFresnelPower);
      
      // Internal ice structure (noise-based)
      float noise1 = snoise(vWorldPosition * 2.0 + uTime * 0.1);
      float noise2 = snoise(vWorldPosition * 4.0 - uTime * 0.05);
      float noise3 = snoise(vWorldPosition * 8.0);
      
      float iceStructure = noise1 * 0.5 + noise2 * 0.3 + noise3 * 0.2;
      
      // Refraction-like effect
      vec3 refractedDir = refract(-viewDir, normal, 1.0 / uIOR);
      float refractAmount = length(refractedDir);
      
      // Lighting
      vec3 lightDir = normalize(uLightPosition - vWorldPosition);
      float diffuse = max(dot(normal, lightDir), 0.0);
      
      vec3 halfDir = normalize(lightDir + viewDir);
      float specular = pow(max(dot(normal, halfDir), 0.0), 50.0);
      
      // Combine effects
      vec3 baseColor = uColor;
      vec3 iceColor = mix(baseColor, vec3(1.0), fresnel * 0.6);
      
      // Add internal structure
      iceColor += iceStructure * 0.1;
      
      // Add diffuse and specular
      iceColor *= (0.3 + diffuse * 0.7);
      iceColor += specular * vec3(1.0) * 0.8;
      
      // Subsurface scattering approximation
      float sss = pow(max(dot(-viewDir, lightDir), 0.0), 3.0);
      iceColor += sss * baseColor * 0.3;
      
      // Opacity based on fresnel and depth
      float opacity = 0.4 + fresnel * 0.4 + refractAmount * 0.2;
      
      gl_FragColor = vec4(iceColor, opacity);
    }
  `;

  return {
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uFresnelPower: { value: 3.0 },
      uIOR: { value: 1.31 }, // Index of refraction for ice
      uLightPosition: { value: new THREE.Vector3(10, 10, 10) },
    },
  };
};

/**
 * Frost Shader Material
 * Creates crystalline frost effect with sparkles
 */
export const createFrostShader = () => {
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vUv = uv;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uDensity;
    
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    // Hash function for pseudo-random
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    
    // Voronoi for crystal structure
    float voronoi(vec2 x) {
      vec2 n = floor(x);
      vec2 f = fract(x);
      
      float minDist = 1.0;
      for(int j = -1; j <= 1; j++) {
        for(int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j));
          vec2 o = vec2(hash(n + g), hash(n + g + vec2(1.0, 1.0)));
          o = 0.5 + 0.5 * sin(uTime * 0.5 + 6.2831 * o);
          
          vec2 r = g + o - f;
          float d = length(r);
          minDist = min(minDist, d);
        }
      }
      
      return minDist;
    }
    
    void main() {
      // Crystal pattern
      float crystal = voronoi(vUv * uDensity);
      crystal = smoothstep(0.0, 0.3, crystal);
      
      // Secondary layer for depth
      float crystal2 = voronoi(vUv * uDensity * 2.0 + vec2(100.0));
      crystal2 = smoothstep(0.0, 0.4, crystal2);
      
      // Combine layers
      float pattern = crystal * 0.7 + crystal2 * 0.3;
      
      // Sparkles
      float sparkle = hash(floor(vUv * uDensity * 4.0));
      sparkle = step(0.98, sparkle) * sin(uTime * 3.0 + sparkle * 10.0) * 0.5 + 0.5;
      
      // Color mixing
      vec3 color = mix(uColor1, uColor2, pattern);
      color += sparkle * 0.5;
      
      // Fresnel for edge highlighting
      vec3 viewDir = normalize(cameraPosition - vPosition);
      float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.0);
      color += fresnel * 0.3;
      
      gl_FragColor = vec4(color, 0.9);
    }
  `;

  return {
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color("#c7d2fe") },
      uColor2: { value: new THREE.Color("#ddd6fe") },
      uDensity: { value: 20.0 },
    },
  };
};

/**
 * Holographic Shader Material
 * Creates iridescent holographic effect
 */
export const createHolographicShader = () => {
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vViewPosition;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform float uShift;
    
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vViewPosition;
    
    vec3 hue2rgb(float hue) {
      hue = fract(hue);
      float r = abs(hue * 6.0 - 3.0) - 1.0;
      float g = 2.0 - abs(hue * 6.0 - 2.0);
      float b = 2.0 - abs(hue * 6.0 - 4.0);
      return clamp(vec3(r, g, b), 0.0, 1.0);
    }
    
    void main() {
      vec3 viewDir = normalize(vViewPosition);
      vec3 normal = normalize(vNormal);
      
      // Fresnel
      float fresnel = pow(1.0 - abs(dot(viewDir, normal)), 2.0);
      
      // Holographic color shift based on view angle
      float hue = fresnel + uShift + uTime * 0.1;
      hue += dot(normal, vec3(0.0, 1.0, 0.0)) * 0.2;
      
      vec3 color = hue2rgb(hue);
      
      // Scanlines
      float scanline = sin(vPosition.y * 100.0 + uTime * 2.0) * 0.1 + 0.9;
      color *= scanline;
      
      // Glitch effect
      float glitch = step(0.98, fract(sin(floor(uTime * 2.0)) * 43758.5453));
      color += glitch * 0.3;
      
      float alpha = 0.3 + fresnel * 0.5;
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  return {
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uShift: { value: 0 },
    },
  };
};

/**
 * Glowing Edges Shader
 * Creates edge glow effect for UI elements
 */
export const createEdgeGlowShader = (color: string = "#8b5cf6") => {
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uIntensity;
    uniform float uPower;
    
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vec3 viewDir = normalize(vViewPosition);
      vec3 normal = normalize(vNormal);
      
      float rim = 1.0 - abs(dot(viewDir, normal));
      rim = pow(rim, uPower);
      
      vec3 color = uColor * rim * uIntensity;
      float alpha = rim * 0.8;
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  return {
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 2.0 },
      uPower: { value: 3.0 },
    },
  };
};
