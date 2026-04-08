# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

AI-powered resume and cover letter generator for **Tenzin Yangzom** (entry-level candidate, Toronto, Canada). Takes a job description, analyzes it with Claude Sonnet 4.5, generates a tailored one-page resume and cover letter, and lets the user edit via inline clicking or an AI chatbot.

## Commands

```bash
npm run dev        # Development server at http://localhost:3000
npm run build      # Production build with TypeScript checking
npm run start      # Run production build
npm run lint       # ESLint
```

Requires `ANTHROPIC_API_KEY` in `.env.local`.

## Architecture

Next.js 16 App Router, TypeScript, Tailwind CSS, Zustand for state, localStorage for persistence.

### Pages

| Route | Purpose |
|-------|---------|
| `/` | Homepage — grid of saved resume/CL pairs from localStorage |
| `/new` | JD input — paste text, upload PDF/DOCX, or paste URL; AI analysis preview |
| `/workspace/[id]` | Main editor — A4 resume viewer (contentEditable), chatbot, JD sidebar, PDF download |

### API Routes (`src/app/api/`)

| Route | What it does |
|-------|-------------|
| `fetch-jd/` | Fetches JD from URL using domain-specific CSS selectors (cheerio) |
| `parse-file/` | Extracts text from uploaded PDF (pdf-parse) or DOCX (mammoth) |
| `analyze-jd/` | Claude extracts job title, company, role type, skills, expectations |
| `generate-resume/` | Claude generates tailored `ResumeData` JSON from profile + JD analysis |
| `generate-cover-letter/` | Claude generates `CoverLetterData` JSON |
| `chat/` | Streaming chat — user requests edits, Claude returns updated document JSON |
| `generate-pdf/` | Server-side PDF via `@react-pdf/renderer` `renderToBuffer()` |

### Core Library (`src/lib/`)

- **`types.ts`** — All interfaces: `ResumeData`, `CoverLetterData`, `JDAnalysis`, `RoleType`, `SavedDocumentPair`, `ChatMessage`
- **`profile.ts`** — Yangzom's complete profile as a `ResumeData` constant. This is the **single source of truth** for all AI generation. Update this file when her experience changes.
- **`role-priorities.ts`** — `ROLE_PRIORITIES` (6 role types with detection patterns + experience ordering), `KEYWORD_MAP` (JD phrase rewording tuples), `YANGZOM_SKILLS` (47 skills for matching), `EXPERIENCE_PARAGRAPHS` (cover letter templates per role)
- **`prompts.ts`** — All Claude system prompts. Resume structure rules, anti-fabrication guardrails, and keyword rewording instructions are embedded here.
- **`jd-selectors.ts`** — CSS selectors for weworkremotely, remoteok, himalayas, jobicy, remotive + fallback
- **`anthropic.ts`** — Client singleton. Model: `claude-sonnet-4-5-20250929`
- **`storage.ts`** — localStorage CRUD under keys `yangzom-resume:documents:[id]` and `yangzom-resume:document-index`

### State Management

Zustand store at `src/store/workspace-store.ts`. Holds current workspace: `id`, `step`, `jdAnalysis`, `resumeData`, `coverLetterData`, `chatHistory`, loading flags. Persists to localStorage via `save()`.

### PDF Generation

Two `@react-pdf/renderer` components in `src/components/pdf/`:
- `resume-pdf.tsx` — Renders `ResumeData` to A4 PDF with Helvetica
- `cover-letter-pdf.tsx` — Renders `CoverLetterData` to A4 PDF

Called server-side from `/api/generate-pdf` using `renderToBuffer()`. Configured in `next.config.ts` via `serverExternalPackages`.

## Resume Structure Rules

AI-generated resumes must follow this exact section order:
1. **Header** — name, contact info, GitHub
2. **Profile Summary** — 3-4 lines; years of experience, domain, top skills, quantified achievement
3. **Technical & Soft Skills** — grouped: Databases, Programming, Visualisation, Tools, Soft Skills
4. **Work Experience** — reverse chronological by role relevance; 4 bullets per role with action verbs and metrics
5. **Key Projects** — only if relevant; role, method, outcome
6. **Education** — degree, institution, year; GPA if strong
7. **Certifications** — relevant only

Must fit 1 page. Bullet points not paragraphs. ATS-friendly. No gender/photo/religion.

## Role Types

Six role types defined in `role-priorities.ts`, each with detection patterns and experience ordering:

| Type | Prioritized Experience |
|------|----------------------|
| `ba_da` | OESON > Outlier > Patient Care > Brand Glow Up > Miniso |
| `admin` | Miniso > Brand Glow Up > Patient Care > OESON > Outlier |
| `it_tech` | Outlier > OESON > Miniso > Brand Glow Up > Patient Care |
| `customer_service` | Miniso > Brand Glow Up > Patient Care > OESON > Outlier |
| `accounting` | Miniso > OESON > Brand Glow Up > Patient Care > Outlier |
| `data_entry` | OESON > Miniso > Outlier > Brand Glow Up > Patient Care |

## Critical Rules

- **NEVER fabricate experience or skills** — AI may only reword existing content from `profile.ts`
- **All 5 companies must remain unchanged**: Miniso, Brand Glow Up, OESON, Outlier AI, Patient Care Trust (NGO)
- The `/api/generate-resume` route validates that no unknown companies appear in output
- Chat edit prompt explicitly refuses fabrication requests

## Adding a New Job Board

Add CSS selectors to `src/lib/jd-selectors.ts` in the `JD_SELECTORS` map. Format: `"domain.com": [".selector1", ".selector2", "fallback-tag"]`.

## Design System (Apple Dark Mode)

The app uses a custom Apple-inspired dark mode design. Dark-only (no toggle). All color tokens are defined as CSS custom properties in `globals.css` and mapped to Tailwind v4 utilities via `@theme inline`.

### Color Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#000000` | Page background (true black) |
| `--bg-elevated` | `#1c1c1e` | Cards, sidebar, toolbar panels |
| `--bg-secondary` | `#2c2c2e` | Inputs, tab backgrounds |
| `--bg-tertiary` | `#3a3a3c` | Hover states, active tabs |
| `--text-primary` | `#f5f5f7` | Primary text |
| `--text-secondary` | `#a1a1a6` | Secondary text, descriptions |
| `--text-tertiary` | `#6e6e73` | Disabled, placeholder, labels |
| `--accent` | `#0a84ff` | Apple system blue — buttons, links, active state |
| `--accent-hover` | `#409cff` | Blue hover |
| `--accent-surface` | `rgba(10,132,255,0.12)` | Blue tinted background |
| `--green` / `--green-surface` | `#30d158` / `rgba(48,209,88,0.12)` | Success states, matched skills |
| `--red` / `--red-surface` | `#ff453a` / `rgba(255,69,58,0.12)` | Errors, delete, page break line |
| `--amber` / `--amber-surface` | `#ffd60a` / `rgba(255,214,10,0.12)` | Overflow warnings |
| `--purple` / `--purple-surface` | `#bf5af2` / `rgba(191,90,242,0.12)` | Tone keyword badges |
| `--border` | `rgba(255,255,255,0.08)` | Subtle borders |
| `--border-strong` | `rgba(255,255,255,0.15)` | Input borders, dividers |
| `--glass-bg` | `rgba(28,28,30,0.72)` | Frosted glass backgrounds |

### Tailwind Utility Mapping

In `globals.css`, the `@theme inline` block maps all tokens to Tailwind classes:
- `bg-elevated`, `bg-secondary`, `bg-tertiary` — background layers
- `text-text-primary`, `text-text-secondary`, `text-text-tertiary` — text colors
- `text-accent`, `bg-accent`, `bg-accent-surface` — blue accent
- `text-green`, `bg-green-surface`, `text-red`, `bg-red-surface`, etc. — semantic colors
- `border-border`, `border-border-strong` — border colors

### CSS Utility Classes

Defined in `globals.css`. Use these instead of inline Tailwind for common patterns:

| Class | Purpose |
|-------|---------|
| `.btn-primary` | Blue accent button with hover scale, disabled state |
| `.btn-secondary` | Dark bordered button with hover highlight |
| `.card-glass` | Elevated card with border, hover lift animation |
| `.glass` | Frosted glass panel (backdrop-blur 20px, translucent bg) |
| `.glass-strong` | Heavier frosted glass (backdrop-blur 40px) |
| `.input-dark` | Dark input field with focus ring |
| `.transition-apple` | Smooth 0.2s cubic-bezier transition |

### Important: A4 Document Viewer

The `.a4-page` class keeps `background: white` and `color: #1a1a1a`. This represents paper and must NOT be dark-themed. The `contenteditable` styles inside the A4 page also use light colors since they sit on white paper.

### Important: PDF Components

`src/components/pdf/resume-pdf.tsx` and `cover-letter-pdf.tsx` render server-side PDFs via `@react-pdf/renderer`. These use their own inline styles (not Tailwind) and must NOT be dark-themed.

## Updating Yangzom's Profile

Edit `src/lib/profile.ts`. If adding new work experience, also update:
- `role-priorities.ts` — add the new experience ID to each role type's `workOrder` array
- `prompts.ts` — the generate-resume prompt references the profile, which is auto-imported
