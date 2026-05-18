# Professional Portfolio + Digital Twin — Beginner’s Tutorial

This document explains **everything that was built** in the `herry-professional-site` project: a professional portfolio website with an AI **Digital Twin** chat powered by **OpenRouter**. It is written for someone **new to frontend development**—no prior React experience required.

---

## Table of contents

1. [What you have at the end](#1-what-you-have-at-the-end)
2. [Technology summary](#2-technology-summary)
3. [Prerequisites and how to run the project](#3-prerequisites-and-how-to-run-the-project)
4. [Project folder structure](#4-project-folder-structure)
5. [High-level walkthrough](#5-high-level-walkthrough)
6. [Detailed code review](#6-detailed-code-review)
7. [How data flows through the Digital Twin](#7-how-data-flows-through-the-digital-twin)
8. [Environment variables and security](#8-environment-variables-and-security)
9. [Git and deployment (brief)](#9-git-and-deployment-brief)
10. [Troubleshooting you already hit](#10-troubleshooting-you-already-hit)
11. [Five ways the code could be improved](#11-five-ways-the-code-could-be-improved)

---

## 1. What you have at the end

A **single-page portfolio** that includes:

| Section | Purpose |
|--------|---------|
| **Hero** | Your name, role, tagline, call-to-action buttons |
| **About** | Bio, pillars, skills, education |
| **Journey** | Career timeline (BCP, Viettel, etc.) |
| **Portfolio** | Placeholder cards for future case studies |
| **Contact** | Email (and optional LinkedIn) |
| **Digital Twin** | Floating chat button; answers questions about your career (and time/date via server context) |

The site runs **locally** with `npm run dev` and can be published to **GitHub** and hosts like **Vercel**.

---

## 2. Technology summary

Think of the stack in four layers:

```
┌─────────────────────────────────────────────┐
│  Browser (what the visitor sees)            │
│  HTML + CSS + React components              │
└─────────────────────────────────────────────┘
                    ▲
                    │ HTTP (pages, /api/chat)
┌─────────────────────────────────────────────┐
│  Next.js 14 (framework)                     │
│  • Renders pages (App Router)               │
│  • API route /api/chat (server)             │
└─────────────────────────────────────────────┘
                    ▲
                    │ HTTPS + API key (secret)
┌─────────────────────────────────────────────┐
│  OpenRouter (AI provider)                   │
│  Model: openai/gpt-oss-120b                 │
└─────────────────────────────────────────────┘
```

### What each tool does (plain language)

| Tool | Role |
|------|------|
| **HTML** | Structure of the page (headings, sections, buttons). |
| **CSS** | Colors, spacing, fonts, animations. |
| **JavaScript (JS)** | Logic in the browser (open chat, send message, update UI). |
| **TypeScript (TS)** | JavaScript with **types**—helps catch mistakes before runtime. |
| **React** | Build the UI from **reusable pieces** called **components** (e.g. `Hero`, `SiteHeader`). |
| **Next.js** | React framework: file-based routing, server API routes, optimized builds. |
| **Tailwind CSS** | Style with **utility classes** in JSX (`className="text-white px-4"`). |
| **OpenRouter** | Gateway to many AI models; your server calls it with an API key. |
| **Git / GitHub** | Version control and remote backup of your code. |

### Key ideas for beginners

- **Component** — A function that returns UI (looks like HTML but is **JSX**).
- **Props** — Inputs passed into a component (this project mostly uses shared `content.ts` instead).
- **State** — Data that changes over time (chat messages, “panel open”, “loading”).
- **Client vs server** — Some code runs only in the browser (`"use client"`); some only on the server (API routes, secrets).
- **API route** — A URL on *your* site (e.g. `/api/chat`) that runs server code; the browser calls it with `fetch`.

---

## 3. Prerequisites and how to run the project

### Install once

1. **Node.js** (LTS, e.g. 20.x) — [https://nodejs.org](https://nodejs.org)
2. **Git** — [https://git-scm.com](https://git-scm.com)
3. A code editor (e.g. **Cursor** or VS Code)

### Run locally

```bash
cd herry-professional-site
npm install --ignore-scripts
```

> On Windows, if the project path contains spaces, `npm install` may need `--ignore-scripts`. The `package.json` scripts call Next via `node ./node_modules/next/...` for the same reason.

Create **`.env.local`** (never commit this file):

```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Get a **standard** API key from [https://openrouter.ai/keys](https://openrouter.ai/keys) (not a “management” key).

```bash
npm run dev
```

Open **http://localhost:3000** (check the terminal if it says port 3001).

### Other commands

| Command | What it does |
|---------|----------------|
| `npm run build` | Production build (checks types + compiles) |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint for code quality |

---

## 4. Project folder structure

```
herry-professional-site/
├── app/                    # Next.js App Router (pages + API)
│   ├── layout.tsx          # Wraps every page (fonts, <html>, <body>)
│   ├── page.tsx            # Home page (assembles all sections)
│   ├── globals.css         # Global styles + Tailwind imports
│   └── api/
│       └── chat/
│           └── route.ts    # POST /api/chat → OpenRouter
├── components/             # UI building blocks
│   ├── SiteHeader.tsx
│   ├── Hero.tsx
│   ├── AboutSection.tsx
│   ├── JourneySection.tsx
│   ├── PortfolioSection.tsx
│   ├── SiteFooter.tsx
│   └── DigitalTwinChat.tsx # Chat widget (client-only logic)
├── lib/
│   ├── content.ts          # All portfolio text/data (single source of truth)
│   └── digital-twin.ts     # AI system prompt + model name
├── public/                 # Static files (if any images/icons added later)
├── .env.local              # Secrets (YOU create this; gitignored)
├── .env.example            # Template without real keys
├── tailwind.config.ts      # Design tokens (colors, fonts)
├── package.json            # Dependencies and scripts
└── tutorial.md             # This file
```

**Rule of thumb:** Edit **copy and career data** in `lib/content.ts`. Edit **AI behavior** in `lib/digital-twin.ts` and `app/api/chat/route.ts`. Edit **look and layout** in `components/` and `tailwind.config.ts`.

---

## 5. High-level walkthrough

### A. Loading the homepage

1. User opens `http://localhost:3000/`.
2. Next.js serves `app/page.tsx` inside `app/layout.tsx`.
3. `page.tsx` renders header, main sections, footer, and loads the chat widget.
4. Each section reads from `lib/content.ts` (no database—just TypeScript objects).
5. Tailwind classes apply the dark “enterprise meets edgy” theme.

### B. Using the Digital Twin

1. User clicks **Digital Twin** (bottom-right).
2. `DigitalTwinChat.tsx` (client component) opens the panel.
3. User types a question and submits.
4. Browser `fetch`es **your** server: `POST /api/chat` with message history.
5. `app/api/chat/route.ts` reads `OPENROUTER_API_KEY`, builds a **system prompt** (career + current Lima time), calls OpenRouter with streaming.
6. Server streams tokens back; the client parses **SSE** chunks and appends text to the assistant bubble.
7. User sees the answer appear word-by-word.

### C. Why the API key never appears in the browser

The key lives in `.env.local` and is only read in `route.ts` on the **server**. The browser only talks to `/api/chat` on your domain—this is the correct pattern.

---

## 6. Detailed code review

### 6.1 Content layer — `lib/content.ts`

All portfolio text lives in one file so you do not hunt through ten components to change a job title.

```typescript
export const site = {
  name: "Herry Edgar Zapatel Guerrero",
  shortName: "Herry Zapatel",
  role: "Mortgage Credit Operations · Analytics · Finance",
  tagline: "Where disciplined banking operations meet data-driven curiosity.",
  email: "cherri30_97@hotmail.com",
  linkedinUrl: "",
  location: "Lima, Peru",
} as const;
```

- **`as const`** — TypeScript treats values as fixed literals (safer, autocomplete-friendly).
- **`journey`** — Array of jobs; components `.map()` over it to render the timeline.
- **No CMS** — Simple for a portfolio; you edit code and redeploy.

**Beginner takeaway:** Treat `content.ts` like your **database file** for now.

---

### 6.2 Root layout — `app/layout.tsx`

Sets fonts, metadata (title for Google/tab), and wraps every page.

```typescript
import { JetBrains_Mono, Outfit, Syne } from "next/font/google";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Herry Zapatel — Finance, Credit Operations & Analytics",
  description: "Professional profile of Herry Edgar Zapatel Guerrero — ...",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${outfit.variable} ...`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
```

- **`next/font/google`** — Downloads fonts at build time (fast, no layout shift).
- **CSS variables** (`--font-syne`) — Used in `tailwind.config.ts` as `font-display`.

---

### 6.3 Home page — `app/page.tsx`

The home page is a **composition** of components—like LEGO blocks.

```typescript
import dynamic from "next/dynamic";

const DigitalTwinChat = dynamic(
  () => import("@/components/DigitalTwinChat").then((m) => m.DigitalTwinChat),
  { ssr: false, loading: () => null },
);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <DigitalTwinChat />
      <main>
        <Hero />
        <AboutSection />
        <JourneySection />
        <PortfolioSection />
      </main>
      <SiteFooter />
    </>
  );
}
```

- **`dynamic(..., { ssr: false })`** — Chat loads only in the browser (needs `window`, `fetch` stream). Speeds up first paint of the static portfolio.
- **`@/components/...`** — Path alias defined in `tsconfig.json` (means `project-root/components/...`).

---

### 6.4 Example section — `components/Hero.tsx`

```typescript
import Link from "next/link";
import { site } from "@/lib/content";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden ...">
      <h1 className="font-display text-4xl ...">
        <span>{site.name.split(" ").slice(0, 2).join(" ")}</span>
        <span className="text-gradient">...</span>
      </h1>
      <Link href="#journey" className="...">
        View career arc
      </Link>
    </section>
  );
}
```

- **`className`** — Tailwind utilities; `font-display` maps to Syne in config.
- **`href="#journey"`** — In-page anchor to `id="journey"` on `JourneySection`.
- **`site.name.split(...)`** — Splits full name across two lines for visual effect.

Other sections follow the same pattern: import data → map arrays → semantic HTML (`<section>`, `<h2>`, `<ul>`).

---

### 6.5 Styling — `tailwind.config.ts` + `app/globals.css`

Custom brand colors:

```typescript
colors: {
  ink: { 950: "#030712", 900: "#0a0f1a", ... },
  accent: { DEFAULT: "#2dd4bf", dim: "#14b8a6", glow: "#5eead4" },
  signal: { DEFAULT: "#a78bfa", ... },
},
```

`globals.css` defines helpers:

```css
.text-gradient {
  @apply bg-gradient-to-r from-accent-glow via-white to-signal bg-clip-text text-transparent;
}
.glass {
  @apply border border-white/10 bg-white/[0.03] backdrop-blur-xl;
}
```

**Beginner takeaway:** Reuse `glass`, `text-gradient`, and color names instead of hard-coding hex everywhere.

---

### 6.6 Digital Twin brain — `lib/digital-twin.ts`

Two responsibilities:

1. **Build the system prompt** (instructions + your CV summary).
2. **Inject current date/time** (Lima) on every request.

```typescript
export function getSessionDateTimeContext(): string {
  const now = new Date();
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
}

export function buildDigitalTwinSystemPrompt(): string {
  const now = getSessionDateTimeContext();
  return `${buildBaseSystemPrompt()}

## Current session context
- Reference timezone: America/Lima (Lima, Peru)
- Server date and time when this message was sent: ${now}
...`;
}
```

**Why time works now:** The model does not have a clock; it only “knows” time if **you put it in the prompt**. Before this block existed, “¿qué hora es?” had no data → the model said it could not know.

**Why generic questions (e.g. “Who is Andrej Karpathy?”) are refused:** The prompt tells the model to stay on **career knowledge** and not invent CV facts. Off-topic questions get redirected to email—that is **by design**, not a bug.

---

### 6.7 API route — `app/api/chat/route.ts`

Server-only endpoint. Simplified flow:

```typescript
export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: "OPENROUTER_API_KEY is not configured..." }, { status: 500 });
  }

  const { messages } = await request.json();
  // validate messages...

  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": siteUrl,
      "X-Title": "Herry Zapatel Digital Twin",
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [
        { role: "system", content: buildDigitalTwinSystemPrompt() },
        ...recentMessages,
      ],
      stream: true,
      max_tokens: 512,
      provider: { sort: "latency", allow_fallbacks: true },
    }),
  });

  return new Response(upstream.body, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8" },
  });
}
```

Important details:

| Piece | Purpose |
|-------|---------|
| `process.env.OPENROUTER_API_KEY` | Secret from `.env.local` |
| `buildDigitalTwinSystemPrompt()` | Fresh time + cached career text |
| `stream: true` | Tokens arrive incrementally |
| `provider.sort: "latency"` | Ask OpenRouter for faster routing |
| Pass-through `upstream.body` | Browser reads stream via `fetch` + `ReadableStream` |

Validation (`isValidMessages`) blocks empty or huge payloads—basic abuse protection.

---

### 6.8 Chat UI — `components/DigitalTwinChat.tsx`

Starts with `"use client"` because it uses React **hooks** (`useState`, `useEffect`, `useCallback`).

**State variables:**

| State | Meaning |
|-------|---------|
| `open` | Is the chat panel visible? |
| `messages` | Array of `{ role, content }` |
| `input` | Text in the textarea |
| `loading` | Request in progress |
| `loadingPhase` | `"connecting"` vs `"streaming"` for UX |
| `error` | Error message to show |

**Sending a message (core logic):**

```typescript
const res = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: historyForApi }),
});

const reader = res.body?.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  buffer = parseSseChunk(buffer, (delta) => {
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last?.role === "assistant") {
        next[next.length - 1] = { ...last, content: last.content + delta };
      }
      return next;
    });
  });
}
```

**SSE (Server-Sent Events):** OpenRouter sends lines like `data: {"choices":[{"delta":{"content":"Hola"}}]}`. `parseSseChunk` splits lines, parses JSON, extracts `delta.content`, and appends to the last assistant message.

**Beginner takeaway:** Streaming feels faster because text appears before the full answer is finished.

---

## 7. How data flows through the Digital Twin

```
User types "¿Qué haces en BCP?"
        │
        ▼
DigitalTwinChat.tsx
  • adds { role: "user", content: "..." } to messages
  • POST /api/chat with history (no welcome bubble)
        │
        ▼
route.ts
  • reads API key from env
  • system prompt = career + Lima timestamp
  • forwards to OpenRouter (streaming)
        │
        ▼
OpenRouter → model openai/gpt-oss-120b
        │
        ▼ (stream of tokens)
route.ts pipes stream to browser
        │
        ▼
DigitalTwinChat updates assistant bubble live
```

---

## 8. Environment variables and security

| Variable | Where | Purpose |
|----------|-------|---------|
| `OPENROUTER_API_KEY` | `.env.local` only | Authenticate with OpenRouter |
| `NEXT_PUBLIC_SITE_URL` | `.env.local` | Sent as `HTTP-Referer` to OpenRouter |

- **Never** commit `.env.local` (listed in `.gitignore`).
- **Never** put the API key in React components or `content.ts`.
- If a key leaks, **revoke** it on OpenRouter and create a new one.

---

## 9. Git and deployment (brief)

```bash
git add .
git commit -m "Describe your change"
git push -u origin main
```

For production hosting, **Vercel** is the common choice for Next.js:

1. Connect your GitHub repo.
2. Add `OPENROUTER_API_KEY` in the Vercel project **Environment Variables**.
3. Deploy; Vercel runs `npm run build` automatically.

---

## 10. Troubleshooting you already hit

| Symptom | Cause | Fix |
|---------|-------|-----|
| `Invalid username or token` / 401 | Wrong key type (management) or old key in `.env.local` | New **standard** key from openrouter.ai/keys |
| Page blank / 500 | Corrupt `.next` folder or two `npm run dev` instances | Stop dev, delete `.next`, one `npm run dev` |
| Port 3001 instead of 3000 | Another app using 3000 | Use the URL shown in terminal |
| “No responde la hora” | No datetime in system prompt | Fixed in `digital-twin.ts` session context |
| “No sabe quién es X” (general trivia) | Prompt scoped to career only | By design; widen prompt if you want general answers |
| Slow first reply | Large model + dev compile + long prompt | Normal in dev; first `/api/chat` compile adds delay |

---

## 11. Five ways the code could be improved

Self-review suggestions for a future iteration:

### 1. Hybrid assistant policy (career + limited general knowledge)

**Today:** Off-topic questions redirect to email.  
**Improvement:** Split instructions clearly—**strict** facts for CV/career; **allow** brief general answers (with a disclaimer) for harmless trivia. Reduces frustrating “I don’t know” moments while keeping the twin on-brand.

### 2. Rate limiting and abuse protection on `/api/chat`

**Today:** Basic message validation only.  
**Improvement:** Add per-IP rate limits (e.g. `@upstash/ratelimit` or middleware), max daily spend cap on OpenRouter, and optional CAPTCHA for public deploy. Protects your API key and wallet.

### 3. Move chat history to a dedicated hook or library

**Today:** `DigitalTwinChat.tsx` mixes UI, streaming parser, and state (~380 lines).  
**Improvement:** Extract `useDigitalTwinChat()` hook and `parseOpenRouterSSE()` utility with tests. Easier to maintain and to swap UI (drawer vs full page).

### 4. Internationalization (i18n) for the static site

**Today:** Mixed EN UI with ES-friendly AI.  
**Improvement:** Use `next-intl` or similar so Hero/About/Journey copy can be **EN/ES** from structured JSON, matching the twin’s bilingual replies.

### 5. Production hardening and observability

**Today:** Errors logged with `console.error`; `next` invoked via `node` path for Windows spaces.  
**Improvement:** Structured logging, user-friendly error codes, health check route, upgrade Next.js to a patched version, document deploy env vars in README, and add E2E test (Playwright) for “open chat → receive streamed reply.”

---

## Quick reference: files to edit for common tasks

| Task | File(s) |
|------|---------|
| Change job description | `lib/content.ts` → `journey` |
| Change email / LinkedIn | `lib/content.ts` → `site` |
| Change AI model | `lib/digital-twin.ts` → `OPENROUTER_MODEL` |
| Change twin personality / rules | `lib/digital-twin.ts` → `buildBaseSystemPrompt` |
| Change colors / fonts | `tailwind.config.ts`, `app/globals.css` |
| Change section layout | `components/*.tsx` |
| Fix API / streaming | `app/api/chat/route.ts`, `DigitalTwinChat.tsx` |

---

## Closing

You now have a **modern portfolio** (React + Next.js + Tailwind) and a **server-backed AI feature** (API route + OpenRouter) that keeps secrets off the client. The hardest ideas—**components**, **client vs server**, **env secrets**, and **streaming**—are the same patterns used in professional products, just at a smaller scale.

When you edit something, change one file, refresh the browser, and watch what breaks or improves. That loop is how frontend developers learn.

---

*Generated for the `herry-professional-site` project. Update this tutorial when you add major features (blog, i18n, new API routes).*
