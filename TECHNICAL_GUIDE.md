# 🎯 IGLOO Website - Technical Documentation

## Overview

This document explains the architecture, animation logic, smooth scrolling implementation, and technical details of the IGLOO interactive brand website.

---

## 📁 File Structure & Components

### Core Files

#### `app/layout.tsx`
Root layout that wraps the entire application:
- Configures fonts (Geist Sans & Geist Mono)
- Wraps content with SmoothScroll provider
- Includes Navbar and Footer globally
- Sets metadata for SEO

#### `app/page.tsx`
Homepage with all content sections:
- Hero section
- About section with stats
- Values section
- Projects portfolio section
- All data is easily customizable via arrays

#### `app/globals.css`
Global styles using Tailwind CSS v4:
- Uses `@import "tailwindcss"` syntax (Tailwind v4)
- Custom CSS variables for theming
- Custom utility classes
- Scrollbar styling

---

## 🎨 Component Breakdown

### 1. Navbar.tsx

**Features:**
- Sticky positioning that changes style on scroll
- Active section highlighting based on scroll position
- Smooth scroll to sections
- Mobile overlay menu
- Dark mode toggle

**Key Logic:**
```typescript
// Track scroll position
useEffect(() => {
  const handleScroll = () => {
    setIsScrolled(window.scrollY > 50);
    
    // Detect active section
    const sections = navLinks.map(link => link.href.substring(1));
    const currentSection = sections.find(section => {
      const element = document.getElementById(section);
      if (element) {
        const rect = element.getBoundingClientRect();
        return rect.top <= 100 && rect.bottom >= 100;
      }
    });
    
    if (currentSection) setActiveSection(currentSection);
  };
  
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

**Smooth Scroll Implementation:**
```typescript
const scrollToSection = (e, href) => {
  e.preventDefault();
  const element = document.querySelector(href);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};
```

---

### 2. Hero.tsx

**Features:**
- Full-screen hero section
- GSAP text animations with 3D rotation
- Three.js 3D background
- Parallax effect on scroll
- Animated scroll indicator

**Animation Logic:**

**Text Entry Animation:**
```typescript
gsap.fromTo(textRefs.current, {
  y: 100,           // Start 100px below
  opacity: 0,       // Start invisible
  rotationX: -90,   // Rotate from flat
}, {
  y: 0,
  opacity: 1,
  rotationX: 0,
  duration: 1.2,    // 1.2 seconds
  ease: "power4.out", // Smooth deceleration
  stagger: 0.15,    // 0.15s delay between each line
  delay: 0.2,       // Start after 0.2s
});
```

**Parallax Effect:**
```typescript
gsap.to(heroRef.current, {
  scrollTrigger: {
    trigger: heroRef.current,
    start: "top top",     // When top of hero hits top of viewport
    end: "bottom top",    // When bottom of hero hits top of viewport
    scrub: true,          // Smooth scrubbing
  },
  y: 200,                 // Move down 200px
  opacity: 0.5,           // Fade to 50%
  ease: "none",
});
```

---

### 3. Section.tsx

**Features:**
- Reusable section container
- Fade-in animations on scroll
- Title and content animation
- Customizable dark/light background

**Scroll Trigger Logic:**
```typescript
// Title animation
gsap.fromTo(titleRef.current, {
  y: 50,
  opacity: 0,
}, {
  y: 0,
  opacity: 1,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: titleRef.current,
    start: "top 80%",        // When element is 80% into viewport
    end: "top 50%",          // Animation ends when at 50%
    toggleActions: "play none none reverse", // Play on enter, reverse on exit
  },
});
```

**How it Works:**
1. Element starts invisible and 50px below position
2. When scrolled 80% into view, animation triggers
3. Element smoothly animates to final position
4. Animation reverses if you scroll back up

---

### 4. ProjectCard.tsx

**Features:**
- Hover effects with image scale
- Scroll-triggered entrance
- Parallax image on scroll
- Gradient border glow on hover

**Card Entrance Animation:**
```typescript
gsap.fromTo(cardRef.current, {
  y: 100,
  opacity: 0,
  scale: 0.9,         // Start slightly smaller
}, {
  y: 0,
  opacity: 1,
  scale: 1,
  duration: 0.8,
  ease: "power3.out",
  scrollTrigger: {
    trigger: cardRef.current,
    start: "top 85%",
    end: "top 60%",
    toggleActions: "play none none reverse",
  },
});
```

**Image Parallax:**
```typescript
gsap.to(imageRef.current, {
  scrollTrigger: {
    trigger: cardRef.current,
    start: "top bottom",
    end: "bottom top",
    scrub: 1,           // Smooth scrubbing with 1s delay
  },
  y: -30,              // Move image up as you scroll
  ease: "none",
});
```

---

### 5. SmoothScroll.tsx

**Purpose:**
Wraps the entire app to provide butter-smooth scrolling using Lenis.

**Configuration:**
```typescript
const lenis = new Lenis({
  duration: 1.2,        // Scroll animation duration
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom easing
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,    // Smooth mouse wheel
  wheelMultiplier: 1,
  smoothTouch: false,   // Native scroll on mobile (better performance)
  touchMultiplier: 2,
  infinite: false,
});
```

**GSAP Integration:**
```typescript
// Sync Lenis with ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

// Update on every frame
gsap.ticker.add((time) => {
  lenis.raf(time * 1000); // Convert to milliseconds
});
```

**How Smooth Scrolling Works:**

1. **User scrolls** → Lenis intercepts the event
2. **Lenis calculates** smooth position with easing
3. **ScrollTrigger updates** to track new scroll position
4. **GSAP animations** fire based on scroll position
5. **Render loop** (gsap.ticker) updates Lenis each frame

**Why Disabled on Mobile:**
- Mobile browsers have optimized native scrolling
- Smooth scroll can cause performance issues on touch devices
- `smoothTouch: false` maintains better mobile performance

---

### 6. ThreeScene.tsx

**Features:**
- Interactive 3D background
- Animated blob with distortion
- Particle field
- Auto-rotation

**Components:**

**Animated Blob:**
```typescript
function AnimatedBlob() {
  const meshRef = useRef();
  
  useFrame((state) => {
    // Rotate based on time
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.3;
  });
  
  return (
    <Sphere args={[1, 100, 100]} scale={2.5}>
      <MeshDistortMaterial
        color="#6366f1"
        distort={0.5}     // Distortion amount
        speed={2}         // Animation speed
        roughness={0.2}
        metalness={0.8}
      />
    </Sphere>
  );
}
```

**Particle Field:**
- Creates 1000 particles randomly positioned in 3D space
- Rotates slowly for ambient movement
- Uses `pointsMaterial` for efficient rendering

**Why Dynamic Import:**
```typescript
const ThreeScene = dynamic(() => import("./ThreeScene"), { ssr: false });
```
- Three.js requires browser APIs (WebGL)
- Server-side rendering would fail
- `ssr: false` ensures it only loads on client

---

## ⚙️ Configuration Files

### tailwind.config.ts

**Custom Fonts:**
```typescript
fontSize: {
  "hero": ["clamp(3rem, 10vw, 8rem)", { lineHeight: "1", fontWeight: "700" }],
  "section-title": ["clamp(2rem, 5vw, 4rem)", { lineHeight: "1.1", fontWeight: "700" }],
}
```

**What is `clamp()`:**
- `clamp(min, preferred, max)`
- Responsive sizing without media queries
- Example: `clamp(3rem, 10vw, 8rem)`
  - Minimum: 3rem (48px)
  - Preferred: 10% of viewport width
  - Maximum: 8rem (128px)

**Custom Animations:**
```typescript
animation: {
  "fade-in": "fadeIn 0.6s ease-out forwards",
  "slide-up": "slideUp 0.8s ease-out forwards",
  "float": "float 3s ease-in-out infinite",
}
```

### next.config.ts

**Key Settings:**
```typescript
images: {
  remotePatterns: [{ protocol: 'https', hostname: '**' }],
},
reactStrictMode: true,
experimental: {
  optimizePackageImports: ['gsap', '@react-three/fiber', '@react-three/drei'],
},
```

---

## 🎭 Animation Timing & Easing

### GSAP Easing Functions

- **`power4.out`**: Strong deceleration (hero text)
- **`power3.out`**: Medium deceleration (sections)
- **`none`**: Linear (parallax effects)

### Timing Strategy

| Animation | Duration | Easing | Why |
|-----------|----------|--------|-----|
| Hero text | 1.2s | power4.out | Dramatic entrance |
| Section fade | 1.0s | power3.out | Smooth reveal |
| Card entrance | 0.8s | power3.out | Quick but smooth |
| Parallax | scrub | none | Matches scroll exactly |

### Stagger Effects

**What is Stagger:**
Delays the start of each animation in a sequence.

```typescript
stagger: 0.15  // Each element starts 0.15s after the previous
```

**Example:**
- Element 1: starts at 0s
- Element 2: starts at 0.15s
- Element 3: starts at 0.30s
- Creates a cascade effect

---

## 🔄 Scroll Trigger Parameters

### Start & End Points

```typescript
scrollTrigger: {
  start: "top 80%",    // When [trigger top] is at [80% of viewport]
  end: "top 50%",      // When [trigger top] is at [50% of viewport]
}
```

**Visual Example:**
```
Viewport
┌─────────────┐
│             │ 0%
│     20%     │ 
│             │ 50% ← end
│             │
│     80%     │ ← start
│             │
└─────────────┘ 100%
```

### Toggle Actions

```typescript
toggleActions: "play none none reverse"
//              onEnter onLeave onEnterBack onLeaveBack
```

Options:
- `play`: Start animation
- `pause`: Pause animation
- `resume`: Continue animation
- `reverse`: Play backwards
- `restart`: Start from beginning
- `none`: Do nothing

---

## 📱 Responsive Behavior

### Breakpoints (from Tailwind)

```
xs:  475px  (phones)
sm:  640px  (large phones)
md:  768px  (tablets)
lg:  1024px (laptops)
xl:  1280px (desktops)
2xl: 1536px (large desktops)
```

### Mobile Optimizations

1. **Smooth Scroll Disabled:**
   - Native scroll on touch devices
   - Better performance
   - No momentum conflicts

2. **Reduced Animations:**
   - Three.js particle count can be reduced
   - Simpler transitions on mobile

3. **Mobile Menu:**
   - Full-screen overlay
   - Large touch targets
   - Smooth open/close animation

---

## 🚀 Performance Optimizations

### 1. Code Splitting
- Three.js dynamically imported
- Only loads when needed
- Reduces initial bundle size

### 2. GSAP Optimization
```typescript
gsap.ticker.lagSmoothing(0);
```
- Prevents animation jump on tab switch
- Smooths out frame drops

### 3. ScrollTrigger Efficiency
```typescript
scrub: 1  // 1 second lag
```
- Adds slight delay to parallax
- Smoother on less powerful devices

### 4. Particle System
- Uses `Float32Array` for positions
- More memory efficient than objects
- Better for rendering 1000+ particles

---

## 🎯 Customization Guide

### Change Animation Speed

**Faster:**
```typescript
duration: 0.6,  // Was 1.2
```

**Slower:**
```typescript
duration: 2.0,  // Was 1.2
```

### Change Easing

```typescript
// Bouncy
ease: "elastic.out(1, 0.3)"

// Sharp snap
ease: "power4.in"

// Custom bezier
ease: "cubic-bezier(0.4, 0, 0.2, 1)"
```

### Add New Animation

```typescript
gsap.fromTo(element, {
  // Start state
  x: -100,
  opacity: 0,
}, {
  // End state
  x: 0,
  opacity: 1,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: element,
    start: "top 80%",
  },
});
```

### Modify Scroll Trigger

```typescript
scrollTrigger: {
  trigger: element,
  start: "top 90%",      // Later start
  end: "top 30%",        // Earlier end
  scrub: 2,              // More lag
  markers: true,         // Debug markers (development only)
}
```

---

## 🐛 Debugging Tips

### 1. Enable ScrollTrigger Markers

```typescript
scrollTrigger: {
  markers: true,  // Shows trigger points
}
```

### 2. Check GSAP Context

```typescript
useEffect(() => {
  const ctx = gsap.context(() => {
    // Animations here
  }, ref);
  
  return () => ctx.revert();  // Always cleanup!
}, []);
```

### 3. Console Log Lenis

```typescript
lenis.on('scroll', (e) => {
  console.log('Scroll:', e.scroll);
});
```

---

## 📦 Dependencies Explained

| Package | Purpose | Size |
|---------|---------|------|
| next | React framework | ~300KB |
| gsap | Animation library | ~80KB |
| @studio-freight/lenis | Smooth scroll | ~10KB |
| three | 3D graphics | ~500KB |
| @react-three/fiber | React Three.js | ~60KB |
| @react-three/drei | Three.js helpers | ~40KB |
| tailwindcss | CSS framework | Build time only |

**Total Bundle (approx):** ~1MB (with code splitting)

---

## 🎓 Learning Resources

### GSAP
- [GSAP Docs](https://greensock.com/docs/)
- [ScrollTrigger Demos](https://greensock.com/st-demos/)
- [Easing Visualizer](https://greensock.com/ease-visualizer/)

### Three.js
- [Three.js Docs](https://threejs.org/docs/)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)
- [Drei Docs](https://github.com/pmndrs/drei)

### Lenis
- [Lenis GitHub](https://github.com/studio-freight/lenis)

---

## 🔗 Next Steps

1. **Add More Sections:** Use the `<Section>` component
2. **Custom Animations:** Experiment with GSAP
3. **3D Elements:** Add more Three.js objects
4. **Interactions:** Add mouse-follow effects
5. **Performance:** Monitor with Lighthouse
6. **Accessibility:** Add ARIA labels and keyboard nav

---

**Built with ❤️ - Happy coding!**
