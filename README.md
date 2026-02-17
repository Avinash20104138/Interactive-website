# IGLOO - Interactive Brand Website

A modern, interactive brand website built with Next.js 14+, featuring smooth scrolling, GSAP animations, and Three.js 3D visuals. Inspired by premium brand websites like igloo.inc.

## 🚀 Features

- ✅ **Next.js 14+ App Router** - Modern React framework with server components
- ✅ **Tailwind CSS v4** - Utility-first CSS framework for rapid styling
- ✅ **GSAP with ScrollTrigger** - Professional-grade scroll animations
- ✅ **Lenis Smooth Scroll** - Buttery-smooth scrolling experience
- ✅ **Three.js Integration** - Interactive 3D backgrounds using react-three-fiber
- ✅ **Responsive Design** - Mobile-first approach with optimized breakpoints
- ✅ **TypeScript** - Full type safety throughout the codebase
- ✅ **Dark Mode** - Built-in theme toggle
- ✅ **Sticky Navigation** - Auto-highlighting based on scroll position
- ✅ **Mobile Menu** - Full-screen overlay navigation for mobile devices

## 📦 Getting Started

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build for Production

```bash
npm run build
npm start
```

## 🏗️ Project Structure

```
app/
├── components/
│   ├── Navbar.tsx        # Sticky navigation
│   ├── Hero.tsx          # Hero section with 3D background
│   ├── Section.tsx       # Reusable animated section
│   ├── ProjectCard.tsx   # Portfolio cards
│   ├── Footer.tsx        # Footer with links
│   ├── SmoothScroll.tsx  # Lenis smooth scroll
│   └── ThreeScene.tsx    # Three.js 3D scene
├── layout.tsx            # Root layout
├── page.tsx              # Homepage
└── globals.css           # Global styles
```

## 🎨 Key Technologies

- **Next.js 16.1.6** - React framework
- **GSAP 3.14.2** - Animation library
- **Lenis** - Smooth scrolling
- **Three.js** - 3D graphics
- **Tailwind CSS v4** - Styling
- **TypeScript** - Type safety

## 🎭 Animation Features

### Smooth Scrolling
Powered by Lenis for premium scrolling experience with GSAP ScrollTrigger integration.

### Scroll Animations
- Hero text slides in with 3D rotation
- Sections fade in on scroll
- Project cards animate with stagger
- Parallax effects throughout

### Three.js Background
Interactive 3D scene with animated blob and particle field in the hero section.

## 🎨 Customization

### Update Colors
Edit [tailwind.config.ts](tailwind.config.ts) and [globals.css](app/globals.css)

### Add Projects
Update the `projects` array in [page.tsx](app/page.tsx)

### Modify Animations
Adjust GSAP parameters in component files:
- `duration`: Animation speed
- `ease`: Easing function  
- `stagger`: Delay between elements

## 📱 Responsive Design

Fully responsive with breakpoints:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🚀 Deploy on Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/igloo-clone)

## 📄 License

Open source - feel free to use and modify.

---

**Built with ❤️ using Next.js, GSAP, and Three.js**


This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
