# Portfolio Site — Design Spec

**Date:** 2026-06-18
**Author:** Ali Jendoubi + Claude
**Deploy:** alijendoubi.vercel.app
**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, 21st.dev components

---

## Identity & Aesthetic

- **Vibe:** Hacker/Terminal — dark theme, monospace fonts, glitch effects, command-line aesthetics
- **Audience:** Freelance clients (Upwork/Malt) + employers (job applications) — equal weight
- **Colors:**
  - Background: `#0a0a0a`
  - Text primary: `#e0e0e0`
  - Text dim: `#666666`
  - Accent cyan: `#00ffd5`
  - Accent green: `#39ff14`
  - Error/red: `#ff3366`
  - Card bg: `#111111`
  - Card border: `#1a1a1a`
- **Fonts:**
  - `JetBrains Mono` — headings, terminal elements, code blocks, section titles
  - `Inter` — body text, descriptions, longer paragraphs
- **Custom cursor:** small glow trail on desktop (disabled on mobile / prefers-reduced-motion)

## Ported Effects (from Fable 5 Remotion project)

Adapt these from `C:\Users\Ali\Projects\fable5-video\src\effects\` — replace Remotion `useCurrentFrame`/`interpolate` with Framer Motion equivalents:

1. **GlitchText** — RGB split + positional jitter on entrance, settles after 500ms. Used on hero name.
2. **ScanLine** — horizontal semi-transparent line sweeping vertically. Used as subtle overlay on hero + about terminal.
3. **MovingGrid** — animated CSS grid lines in background. Used on hero section.
4. **FloatingOrbs** — slow-moving translucent circles. Used on hero background.

## 21st.dev Components

1. **Spotlight Card** — mouse-tracking glow effect. Used on: skill icons, project cards, service cards.

## Sections

### 1. Hero (full viewport)

```
Layout:
├── MovingGrid background (subtle cyan/green lines, 5% opacity)
├── FloatingOrbs (3-5 orbs, slow drift, 15% opacity)
├── ScanLine overlay (10% opacity)
├── Nav (sticky)
│   ├── Left: "ali.j" (monospace, cyan)
│   └── Right: About | Skills | Projects | Services | Contact (monospace, dim → white on hover)
├── Center content
│   ├── Terminal typed intro: "> ali.init()" (dim green, typewriter 40ms/char)
│   ├── Name: "Ali Jendoubi" (GlitchText, 64px desktop / 40px mobile)
│   ├── Title: "Full-Stack Developer & Automation Engineer" (Inter, 20px, dim)
│   ├── Tagline: "I build systems that save businesses 15-20 hours/week." (Inter, 18px)
│   └── CTAs: [View Work] [Hire Me] (terminal-style, border cyan, cursor blink)
└── Scroll indicator (animated chevron, bottom center)
```

**Animation sequence:**
1. Grid fades in (0-500ms)
2. Typed text appears char-by-char (500-1500ms)
3. Name glitches in (1500-2000ms)
4. Title + tagline fade up (2000-2500ms)
5. CTAs fade up (2500-3000ms)

### 2. About

```
Layout (desktop): two columns
├── Left: Terminal window
│   ├── Title bar: traffic lights (●●●) + "about.md"
│   ├── Content: 4-5 lines bio, fade-in line by line on scroll
│   └── Language badges: AR native | EN C1 | FR B2 | IT learning
└── Right: Professional photo or ASCII art placeholder

Layout (mobile): single column, terminal full width, photo above
```

**Bio content:**
```
Full-stack developer and automation engineer based in Italy.
I build hospitality SaaS, AI-powered data pipelines, and
workflow automation systems with n8n.

Currently: building Bedly (hospitality platform in live pilot),
freelance automation engineering, and hunting for the right
full-time role.

I believe every repetitive task is a bug waiting to be automated.
```

### 3. Skills/Stack

```
Section title: "> ls skills/" (monospace, cyan prompt)

Grid: 4 columns desktop, 2 mobile
├── Frontend: React, Next.js, TypeScript, Tailwind CSS
├── Backend: Node.js, Python, Express, PostgreSQL
├── AI/Automation: n8n, Claude API, LangChain, LangGraph
└── DevOps: Docker, Vercel, Supabase, Git

Each item: Spotlight Card (21st.dev)
├── Tech icon (SVG, 40x40)
├── Name below icon
└── Mouse-tracking glow on hover
```

**Animation:** Staggered entrance on scroll (`staggerChildren: 0.05`)

### 4. Projects

```
Section title: "> ls projects/ --featured" (monospace, cyan prompt)

Grid: 2 columns desktop, 1 mobile
Each card: Spotlight Card wrapper
├── Top: screenshot/mockup (16:9 aspect, rounded corners)
├── Name (JetBrains Mono, 20px)
├── Description (Inter, 14px, dim)
├── Tech tags (small badges, border cyan)
└── Result metric (green text, bold)
```

**Featured projects:**

1. **Bedly**
   - "Hospitality SaaS — guest management, automated check-in, push notifications"
   - Tags: React, Node.js, Supabase, REST API
   - Metric: "Live pilot — 15+ properties"
   - Screenshot: bedly.io or staging

2. **STR Automation Engine**
   - "Done-for-you workflow automation for short-term rental operators"
   - Tags: n8n, WhatsApp API, REST, Webhooks
   - Metric: "15-20 hrs/week saved per client"
   - Screenshot: n8n workflow diagram

3. **Job Intel Pipeline**
   - "AI-powered job scraping → scoring → structured Obsidian reports"
   - Tags: Node.js, Claude API, Apify, Markdown
   - Metric: "196 jobs analyzed in minutes"
   - Screenshot: Obsidian table output

4. **TradingHub**
   - "Autonomous trading system with multi-agent AI debate architecture"
   - Tags: Rust, Python, LangGraph, QuestDB, Redis
   - Metric: "Real-time ingestion + 5-state regime detection"
   - Screenshot: architecture diagram

### 5. Services

```
Section title: "> cat services.json" (monospace, cyan prompt)

3 cards, horizontal desktop, stacked mobile
Each card styled as JSON block:
{
  "service": "Workflow Automation",
  "tools": ["n8n", "Zapier", "custom APIs"],
  "result": "15-20 hrs/week saved",
  "starting_at": "€500"
}

Card accent borders:
├── Automation: cyan (#00ffd5)
├── Full-Stack Dev: green (#39ff14)
└── AI Integration: purple (#a855f7)
```

**Three services:**
1. Workflow Automation — n8n/Zapier, API integrations, data pipelines
2. Full-Stack Development — Next.js, React, Node.js, PostgreSQL, Supabase
3. AI Integration — Claude API, LangChain, RAG systems, intelligent agents

### 6. Testimonials

```
Section title: "> git log --oneline reviews/" (monospace, cyan prompt)

Styled as git commit log:
a3f7c2d — "Ali delivered exactly what we needed for the pilot" — Giuseppe Galati, Co-founder @ Bedly
b91e4a1 — "Most complete continuous learning proposal across all candidates" — João Cunha, CTO @ Vertalis

Each entry: fade-in sequentially on scroll
Colors: green hash, white quote, dim author
```

### 7. Blog/Writing

```
Section title: "> ls blog/ | head -3" (monospace, cyan prompt)

3 items as terminal file listings:
-rw-r--r--  2026-06-10  "Building Motion Design Videos with Remotion + ElevenLabs"
-rw-r--r--  2026-05-30  "LLM Feedback Loop Architecture — Continuous Improvement at Inference Time"
-rw-r--r--  2026-05-18  "Building a Sensory Array in Rust for Real-Time Market Data"

Each: clickable, links to full post (placeholder URL for now)
Minimal section — can be hidden until content pipeline is active
```

### 8. Contact

```
Layout (desktop): two columns
├── Left: Terminal-style form
│   ├── $ name: [input]
│   ├── $ email: [input]
│   ├── $ message: [textarea]
│   └── [Execute] button (cyan border, loading → checkmark animation)
└── Right: Direct links as terminal output
    → github.com/alijendoubi
    → linkedin.com/in/ali-jendoubi-ab66b2213
    → github.com/alijendoubi
    → alijendoubi070@gmail.com

Form backend: Formspree (free tier, no server needed)
```

### 9. Footer

```
Minimal single line:
"Built with Next.js + caffeine • © 2026 Ali Jendoubi"
Monospace, dim text, centered
```

## Navigation

- Sticky top nav, `backdrop-blur` on scroll
- Links: About | Skills | Projects | Services | Contact
- Smooth scroll to section anchors
- Mobile: hamburger menu, slide-in overlay (dark bg, large links)
- Active section highlighted in nav (intersection observer)

## Responsive Breakpoints

- Desktop: >= 1024px (2-col grids, full animations)
- Tablet: 768-1023px (2-col grids, reduced orbs)
- Mobile: < 768px (1-col, hamburger, reduced animations)
- `prefers-reduced-motion`: disable FloatingOrbs, ScanLine, GlitchText settles immediately, no custom cursor

## Performance Targets

- Lighthouse: 90+ on all metrics
- First Contentful Paint: < 1.5s
- Bundle: < 200kb JS (tree-shake Framer Motion)
- Images: next/image with WebP, lazy loaded
- Fonts: next/font with display swap

## File Structure

```
portfolio/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata
│   ├── page.tsx            # Home — assembles all sections
│   └── globals.css         # Tailwind + custom properties
├── components/
│   ├── nav/
│   │   └── Navbar.tsx
│   ├── hero/
│   │   ├── Hero.tsx
│   │   ├── TypedText.tsx
│   │   └── ScrollIndicator.tsx
│   ├── about/
│   │   ├── About.tsx
│   │   └── TerminalWindow.tsx
│   ├── skills/
│   │   └── Skills.tsx
│   ├── projects/
│   │   ├── Projects.tsx
│   │   └── ProjectCard.tsx
│   ├── services/
│   │   ├── Services.tsx
│   │   └── ServiceCard.tsx
│   ├── testimonials/
│   │   └── Testimonials.tsx
│   ├── blog/
│   │   └── Blog.tsx
│   ├── contact/
│   │   ├── Contact.tsx
│   │   └── ContactForm.tsx
│   └── footer/
│       └── Footer.tsx
├── effects/
│   ├── GlitchText.tsx      # Ported from Fable 5
│   ├── ScanLine.tsx         # Ported from Fable 5
│   ├── MovingGrid.tsx       # Ported from Fable 5
│   ├── FloatingOrbs.tsx     # Ported from Fable 5
│   ├── SpotlightCard.tsx    # From 21st.dev
│   └── CustomCursor.tsx
├── data/
│   ├── projects.ts          # Project data
│   ├── skills.ts            # Skills data
│   └── services.ts          # Services data
├── public/
│   ├── screenshots/          # Project screenshots
│   └── icons/                # Tech SVG icons
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Dependencies

```json
{
  "next": "^14",
  "react": "^18",
  "typescript": "^5",
  "tailwindcss": "^3",
  "framer-motion": "^11",
  "@formspree/react": "^2"
}
```

No other dependencies. Spotlight Card and effects are custom components, not npm packages.

## Deployment

- Vercel auto-deploy from GitHub repo `alijendoubi/portfolio`
- URL: alijendoubi.vercel.app
- Environment: none needed (Formspree ID hardcoded, no secrets)
