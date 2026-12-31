# Academic Hub AI

> **Your AI Partner for Study, Learning & Research**

Academic Hub AI is a comprehensive, production-grade educational web application designed to support students and researchers across all academic levels—from middle school and high school to undergraduate, graduate, and doctoral studies.

The application combines a high-reasoning AI assistant with a full suite of study and research tools, all built on a private, local-first IndexedDB storage architecture.

---

## 🚀 Key Features

### 1. Phase 1 — Core AI Assistant
- **Interactive Multi-Turn Academic Chat**: Context-aware tutoring with academic level adjustment and subject specialization.
- **Academic Context Switching**: Real-time switching of grade level (Middle School to PhD/Postdoc), subject domain (20+ academic disciplines), and response style (concise, balanced, step-by-step, comprehensive).
- **LaTeX & Mathematics Support**: Formatted equation rendering with KaTeX and Markdown.
- **Code Highlighting**: Syntax-highlighted code blocks with one-click copy.
- **Search & Session Management**: Full-text client search across all chat sessions, instant renaming, and deletion.
- **Student Safety & Error Resilience**: Graceful degradation on quota limits, timeout protection, and offline detection.

### 2. Phase 2 — Complete Study Toolkit
- **Document Study**: Paste or load academic passages and lecture notes with multi-mode extraction (Key Concepts, Executive Summary, Study Questions, Glossary).
- **Flashcards Generator**: Generate structured front/back flashcards with an interactive flip card interface and practice mode.
- **Practice Quiz & MCQ Generator**: Multiple-choice and open-ended quiz generation with instant evaluation, score calculation, and detailed rationales.
- **Step-by-Step Math & Problem Solver**: Structured solutions detailing the underlying theorem, step-by-step derivation, and common pitfalls.
- **Code Explainer & Debugger**: Line-by-line code explanation, bug analysis, time/space complexity analysis, and suggested optimizations.
- **Study Planner**: Goal-oriented study schedule generation broken down into manageable milestones and daily sessions.

### 3. Phase 3 — Research & Advanced Tutoring
- **Socratic Academic Tutor ("Teach Me")**: Adaptive questioning, diagnostic knowledge checks, and active recall practice.
- **Web & Literature Research Assistant**: Query formulation, synthesized source summaries, and citation drafting in APA, MLA, Chicago, and IEEE formats.
- **Methodology & Paper Outlining**: Thesis statement refinement, methodology selection, research design scaffolding, and literature review synthesis.
- **Exam Preparation Coach**: Targeted high-yield exam reviews, formula sheets, mock exam questions, and time management strategies.
- **Study Analytics Dashboard**: Visual breakdown of study sessions, tool distribution, and topic mastery.

### 4. Phase 4 — Production Hardening, Security & Reliability
- **Zero API Key Exposure**: All AI operations run through serverless functions (`/.netlify/functions/chat`, `/.netlify/functions/ai`) and backend endpoints (`/api/chat`, `/api/ai`). Keys are never sent to the browser.
- **Defensive Error Handling**: Automatic fallback from pro-tier models to high-throughput flash models with user-friendly quota recovery guidance.
- **Network & Offline Resilience**: In-memory and IndexedDB local caching ensure study sessions and notes are always accessible offline.
- **Sliding-Window Rate Limiting**: Server-side client IP rate limiting (60 requests/minute) and duplicate request suppression via client `requestId`.
- **Payload & Security Hardening**: 512 KB payload size limits, XSS-sanitized Markdown links (`isSafeUrl`), security headers (CSP, nosniff, SAMEORIGIN, Referrer-Policy).
- **Data Portability**: Full JSON backup export and import with schema versioning (`v1`, `v2`, `v3`) and non-blocking in-UI confirmation.
- **Accessibility & UX**: Screen reader live region (`aria-live="polite"`), WCAG AA contrast compliance, keyboard shortcuts, and React Error Boundaries.
- **PWA Ready**: Web App Manifest and SVG icon for installability.

---

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, KaTeX, PrismJS.
- **Local Persistence**: IndexedDB via `idb` library (zero remote tracking).
- **Backend / Serverless**: Netlify Functions, Node.js + Express proxy for local development and containerized environments.
- **AI Intelligence**: Google Gemini API via the modern `@google/genai` TypeScript SDK.

---

## 📦 Environment Setup

### Required Variables
Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Ensure `.env.example` lists the required environment variable:
```env
GEMINI_API_KEY=
```

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start development server (Express backend + Vite on port 3000)
npm run dev
```

Visit `http://localhost:3000` to interact with Academic Hub AI.

---

## 🚢 Deployment

### Netlify Deployment
1. Connect your repository to Netlify.
2. The project includes a configured `netlify.toml`:
   - Build Command: `npm run build`
   - Publish Directory: `dist`
   - Functions Directory: `netlify/functions`
3. In your Netlify Site Settings, configure the environment variable:
   - `GEMINI_API_KEY`: Your Google Gemini API Key.
4. Deploy site. Netlify handles API proxying via `/.netlify/functions/chat` and `/.netlify/functions/ai`.

### Container / Cloud Run Deployment
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```
   The application binds to port 3000 and serves both static assets and API routes.

---

## 🔒 Security & Privacy

- **Local-First Data Ownership**: All study history, notes, flashcards, and quizzes reside directly on the student's device via IndexedDB.
- **No Third-Party Analytics**: No intrusive external tracking or user fingerprinting scripts.
- **Sanitized Markdown Rendering**: All external links are validated to prevent `javascript:`, `data:`, or `vbscript:` execution.

---

## 📄 License
MIT License. Built for students, educators, and lifelong learners worldwide.
