# 👁️‍🗨️ Claude Sentry Command Center

Claude Sentry is a **Hybrid-Agent Orchestration Overlay** built directly into a transparent, magnetic Ghost UI that docks natively to the side of your monitor. Designed to sit securely floating on top of your developer IDEs, Sentry intercepts, optimizes, and executes multi-agent commands directly into your workflows.

![Electron](https://img.shields.io/badge/Electron-191970?style=for-the-badge&logo=Electron&logoColor=white) ![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![Tailwind](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white) ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) 

---

## 🛑 The Problem

Modern LLM coding agents (like Github Copilot CLI and Antigravity) are restricted to standard CLI bounds and typically rely exclusively on Cloud LLMs for every interaction. 
- **Token Inflation**: Using frontier models (Claude 3.5, Gemini 1.5, GPT-4o) directly for basic system instruction routing drains credits massively for zero inherent gain.
- **Vision Friction**: Passing manual image paths to Cloud agents to perform "Mockup-to-Code" is heavily tedious via Terminal.
- **Context Switching**: Standard agent dashboards are stuck in Chrome tabs or raw command lines, forcing you to shift focus constantly away from your IDE.

## ⚡ The Solution

Sentry solves these bottlenecks using a **Native Ghost Overlay** backed by a **Two-Stage Hybrid Engine**:
1. **The Ghost UI**: A completely frameless, transparent React application running in Electron. It natively floats right alongside your IDE as a sleek sidebar. **It natively magnetic-snaps to your multi-monitor bezels** and passes clicks seamlessly through its glass background straight into your OS beneath. Use `Ctrl+Shift+S` to instantly cloak/uncloak it from your HUD.
2. **The Llama Token Bouncer**: Instead of paying Cloud APIs to deduce structured logic, Sentry hits an elite Llama 3.2 11B Vision instance spinning locally on your `localhost:11434` daemon *first*. Llama breaks down your crude prompts into rigid architectural specs locally.
3. **The CLI Delivery**: Sentry accepts dragged-and-dropped Image files, steals their absolute C-Drive paths, and dynamically spawns spawned shell subprocesses (like `npx antigravity`) passing the Cloud APIs both the Llama-expanded structural prompt *and* the pristine images securely.

---

## 🛠️ Architecture Highlights
- **Ghost Click-Through Fix**: Completely ripped out buggy IPC phase-through polling to rely exclusively on absolute Electron UI bound calculations.
- **Dynamic Flexbox Scaling**: The UI recalculates constraints per-monitor, expanding infinitely or tracking exact OS proportions via Strict Shrink-0 barriers.
- **Dynamic Snap Tracking**: Instantly jumps between any global X/Y display orientations dynamically overriding native bounding logic.

---

## 🚀 Downloading & Installation

### 1. Requirements
- Download and run [Ollama](https://ollama.com/) in the background.
- Pull the local vision model:
  ```bash
  ollama run llama3.2-vision
  ```
- Make sure you possess an active `$GEMINI_API_KEY` or `$ANTHROPIC_API_KEY` in your environment.

### 2. Setup Sentry
Clone the Sentry orchestrator directly to your OS:
```bash
git clone https://github.com/Renanlvrt/command-center.git
cd command-center
```

Install native bindings:
```bash
npm install
```

### 3. Flight Sequence
To spin up Sentry during development:
```bash
npm run dev
```
For the final production bundled deployment (React static compiling + TypeScript compiling):
```bash
npm run build
npm start
```

---

*Agent Output Report*
- *[Frontend UI Node]*: Secured Electron React Hooks. Established Tailwind Obsidian-Glass boundaries.
- *[Orchestration Engine]*: Threaded dual-pipeline shell processors. Engaged Phase-B visual data structures.
- *[Engine Bridge]*: Ripped out rate-limited IPC arrays to enforce solid Windows 11 Native bounds manipulation.
