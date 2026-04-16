# 🚨 Stitch Feedback & Correction Prompt

The previous output Stitch gave us failed because it generated a **centered dashboard modal** using a flat, generic dark mode. We are not building a web app dashboard; we are building a **translucent, persistent HUD** that sits slim against the right-side of the desktop wallpaper over other coding windows!

Copy the feedback prompt below and give it to Stitch, making sure to explicitly attach the `claude_sentry_ghost_sidebar_v3_glassmorphism_1776354676916.png` image alongside it.

---

### 📋 COPY & PASTE THIS INTO STITCH

**Stop and discard the previous layout approach.**

The previous design was wrong because it looked like a standard centered web modal. We are building **The Claude Sentry**, a persistent desktop Orchestration Sidebar.

I have attached a reference image. This is EXACTLY the aesthetic we must achieve. 
Look carefully at the attached image (Ivory & Gold Glassmorphism). I want you to recreate its layout and styling pixel-perfectly using React and Tailwind CSS.

### Strict Design Guidelines derived from the Image:
1. **The Layout:** It is NOT centered. It is a strict **slender, fixed-width right-side column (approx 350px width)** that spans 100% of the screen height. 
2. **Glassmorphism Base:** Do not use flat blacks or #0f172a. The background must be highly translucent with a heavy blur. Use `bg-[#1a1c23]/60 backdrop-blur-3xl`. It needs to look like smoked glass laid over a desktop wallpaper.
3. **The Color Palette (Ivory & Golden Glow):** Notice the premium colorway in the image. We are stepping away from neon blue. Instead, use:
   - Primary Text: Rich Ivory (`text-stone-100` / `text-stone-300`).
   - Accents / Active Indicators: A soft, warm golden glow (`text-amber-400` / `ring-amber-500/50`).
   - Borders: Use ultra-thin, glassy sub-borders (`border border-white/5 shadow-2xl`).

### Required Components inside the Sidebar (Top to Bottom):
1. **Sentry Header & Odometer:** At the very top, the logo and a glowing digital meter measuring "Tokens Spent" or "Daily Core Load".
2. **The Active Agents List (Middle):** A distinct visual list of different Agents (e.g., "Frontend Manager", "Code Reviewer"). Each agent row must have:
   - A subtle circular pulsing LED (golden for active, dim for idle).
   - Miniature, elegant Sparkline charts showing their metric loads.
3. **The Approver Gate (Interactive Zone):** Rather than a modal blocking the screen, the approval request *lives inside* the sidebar. It should display a brief plan text, a minimalist countdown timer element, and sleek Ivory/Gold "Approve" / "Reject" interactive zones.

**Action Required:**
Generate the full React layout for this right-aligned Glassmorphic Sidebar. Use mock data to populate 3-4 agent rows. Ensure all elements follow the premium, frosted, warm-glow aesthetic seen in the attached image.
