# ⚡ Quick Start Guide

## 🚀 Your Website is Running!

**URL:** [http://localhost:3000](http://localhost:3000)

---

## 📦 Project Files Overview

| File | Purpose |
|------|---------|
| **README.md** | Overview, installation, features |
| **TECHNICAL_GUIDE.md** | Detailed technical documentation, animation logic |
| **PROJECT_SUMMARY.md** | Complete project summary, what was built |
| **QUICK_START.md** | This file - your getting started guide |

---

## 🎯 What You Have

### Components Built
1. **Navbar.tsx** - Sticky navigation + mobile menu + dark mode
2. **Hero.tsx** - Full-screen hero with 3D background
3. **Section.tsx** - Reusable animated section
4. **ProjectCard.tsx** - Portfolio cards with effects
5. **Footer.tsx** - Footer with links
6. **SmoothScroll.tsx** - Lenis smooth scrolling
7. **ThreeScene.tsx** - 3D animated background

### Pages
- **layout.tsx** - Root layout with navbar/footer
- **page.tsx** - Homepage with all sections

### Sections on Homepage
1. Hero - Full-screen with 3D background
2. About - Mission + stats
3. Values - 3 core values
4. Projects - 4 portfolio cards
5. Footer - Contact + social links

---

## 🎨 First Customizations

### 1. Change Brand Name
**File:** `app/components/Navbar.tsx` (line 55) and `app/components/Footer.tsx` (line 28)
```tsx
<span className="gradient-text">YOUR BRAND</span>
```

### 2. Change Hero Text
**File:** `app/page.tsx` or `app/components/Hero.tsx`
```tsx
<h1>Your First Line</h1>
<h1>Your Second Line</h1>
<h1>Your Third Line</h1>
```

### 3. Update About Text
**File:** `app/page.tsx` (lines 52-63)
```tsx
<p>Your mission statement here...</p>
```

### 4. Add Your Projects
**File:** `app/page.tsx` (lines 17-46)
```typescript
const projects = [
  {
    title: "Your Project",
    description: "Your description",
    tags: ["Tag1", "Tag2"],
    link: "#",
  },
  // Add more...
];
```

### 5. Update Footer Links
**File:** `app/components/Footer.tsx` (lines 4-9)
```typescript
const socialLinks = [
  { name: "Twitter", href: "https://twitter.com/YOUR_HANDLE", icon: "𝕏" },
  // Update with your links
];
```

---

## 🎨 Color Customization

### Option 1: Quick Colors (globals.css)
**File:** `app/globals.css` (lines 3-6)
```css
:root {
  --background: #YOUR_COLOR;
  --foreground: #YOUR_COLOR;
}
```

### Option 2: Full Theme (tailwind.config.ts)
**File:** `tailwind.config.ts` (lines 13-24)
```typescript
colors: {
  primary: {
    DEFAULT: "#YOUR_DARK_COLOR",
    light: "#YOUR_LIGHT_COLOR",
  },
}
```

---

## 🎭 Animation Tweaks

### Make Animations Faster
In any component file:
```typescript
duration: 0.6,  // Was 1.2 (faster)
```

### Make Animations Slower
```typescript
duration: 2.0,  // Was 1.2 (slower)
```

### Change When Animations Trigger
```typescript
scrollTrigger: {
  start: "top 90%",  // Was 80% (triggers later)
}
```

### Disable Smooth Scroll
**File:** `app/layout.tsx`
```tsx
// Remove or comment out:
<SmoothScroll>
  {children}
</SmoothScroll>

// Replace with:
{children}
```

---

## 📱 Test on Mobile

### Using Same Computer
1. Find your local network IP
2. Terminal shows: `Network: http://192.168.X.X:3000`
3. Open that URL on your phone

### Using Phone Dev Tools
1. Chrome Mobile > Three dots > Request desktop site
2. View in responsive mode

---

## 🚀 Going Live (Vercel)

### Method 1: GitHub + Vercel
1. Create GitHub repo
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com)
4. Click "Import Project"
5. Select your GitHub repo
6. Click "Deploy"
7. Done! Your site is live 🎉

### Method 2: Vercel CLI
```bash
npm i -g vercel
vercel
```
Follow prompts. Done!

---

## 🐛 Common Issues & Fixes

### Issue: Animations not working
**Fix:** Check browser console for errors
```typescript
// Add this temporarily to debug:
scrollTrigger: {
  markers: true,  // Shows trigger points
}
```

### Issue: Smooth scroll feels laggy
**Fix:** Already disabled on mobile. For desktop:
```typescript
// In SmoothScroll.tsx, adjust:
duration: 0.8,  // Was 1.2 (faster)
```

### Issue: Three.js not showing
**Check:**
1. Is browser WebGL enabled?
2. Console errors?
3. Try refreshing page

### Issue: Page won't load
**Fix:**
```bash
# Stop server (Ctrl+C)
# Clear Next.js cache
rm -rf .next
# Restart
npm run dev
```

### Issue: TypeScript errors
**Fix:**
```bash
# Restart TypeScript server in VS Code
# Cmd+Shift+P > "TypeScript: Restart TS Server"
```

---

## 📚 File Purposes

### App Router Files
- **layout.tsx** - Wraps every page (navbar, footer, smooth scroll)
- **page.tsx** - Homepage content
- **globals.css** - Global styles

### Component Files
- **Navbar.tsx** - Top navigation
- **Hero.tsx** - First section user sees
- **Section.tsx** - Wrapper for content sections
- **ProjectCard.tsx** - Individual project cards
- **Footer.tsx** - Bottom of page
- **SmoothScroll.tsx** - Enables Lenis
- **ThreeScene.tsx** - 3D background

### Config Files
- **tailwind.config.ts** - Tailwind CSS settings
- **next.config.ts** - Next.js settings
- **tsconfig.json** - TypeScript settings
- **package.json** - Dependencies

---

## 🎯 Recommended Next Steps

### Week 1: Content
- [ ] Replace hero text with your message
- [ ] Update about section
- [ ] Add your actual projects
- [ ] Update footer links

### Week 2: Branding
- [ ] Change colors to your brand
- [ ] Add your logo
- [ ] Customize fonts if needed
- [ ] Add images to public/ folder

### Week 3: Features
- [ ] Add more sections
- [ ] Create additional pages
- [ ] Add contact form
- [ ] Connect to CMS (optional)

### Week 4: Polish
- [ ] Test on all devices
- [ ] Optimize images
- [ ] Add SEO meta tags
- [ ] Deploy to production

---

## 💡 Pro Tips

1. **Save Often:** Next.js auto-reloads on save
2. **Use Console:** Check for errors regularly
3. **Mobile First:** Test mobile view early
4. **Performance:** Check Lighthouse score
5. **Accessibility:** Test with keyboard navigation
6. **SEO:** Add proper meta descriptions
7. **Analytics:** Add tracking code
8. **Backup:** Commit to git frequently

---

## 📖 Documentation Priority

**Read these in order:**

1. **QUICK_START.md** (this file) - Start here
2. **README.md** - Overview and features
3. **TECHNICAL_GUIDE.md** - Deep dive into code
4. **PROJECT_SUMMARY.md** - Full project details

---

## 🎉 You're Ready!

Your interactive brand website is:
- ✅ Running on http://localhost:3000
- ✅ Fully responsive
- ✅ Animated with GSAP
- ✅ Smooth scrolling with Lenis
- ✅ 3D background with Three.js
- ✅ Production ready
- ✅ Fully documented

**Start customizing and make it yours!** 🚀

---

**Need help?** Check the other documentation files or read the comments in the code!

**Happy building!** 💪
