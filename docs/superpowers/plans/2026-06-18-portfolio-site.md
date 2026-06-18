# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy Ali's hacker/terminal-themed portfolio site to alijendoubi.vercel.app

**Architecture:** Next.js 14 App Router, single-page with 8 sections. Custom effects ported from Remotion (GlitchText, ScanLine, MovingGrid, FloatingOrbs) using Framer Motion + requestAnimationFrame. Spotlight card from 21st.dev pattern. Contact form via Formspree.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Formspree

**Spec:** `docs/superpowers/specs/2026-06-18-portfolio-site-design.md`

**Tasks:** 10 tasks, ~45 steps total

---

## Task Summary

1. Project Scaffold — Next.js + Tailwind + Framer Motion + layout + fonts
2. Animation Hook + Effects — useAnimationFrame, GlitchText, ScanLine, MovingGrid, FloatingOrbs, SpotlightCard, TypedText
3. Data Files — projects.ts, skills.ts, services.ts
4. Reusable Components — TerminalWindow, SectionTitle
5. Navbar — sticky, blur, active section, mobile menu
6. Hero — typed text, glitch name, CTAs, background effects
7. About — terminal bio, language badges
8. Remaining Sections — Skills, Projects, Services, Testimonials, Blog, Contact, Footer
9. Assemble Page — wire all sections, verify build
10. Deploy — GitHub repo, Vercel, verify live

See full task details in the plan implementation. Each task has exact file paths, complete code, and commit instructions.
