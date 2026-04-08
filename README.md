# Yangzom Resume Generator

AI-powered resume and cover letter generator that takes a job description, analyzes it using Claude AI, and produces a tailored one-page resume and cover letter. Built for entry-level job seekers.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![Claude AI](https://img.shields.io/badge/Claude_AI-Sonnet_4.5-blueviolet)

---

## Features

- **Job Description Analysis** — Paste text, upload a PDF/DOCX, or fetch from a URL. Claude AI extracts the job title, company, role type, matched skills, and key expectations.
- **Tailored Resume Generation** — Generates a one-page resume with experience reordered and bullets reworded to match the JD language. Never fabricates skills or experience.
- **Cover Letter Generation** — Produces a professional cover letter highlighting the most relevant experience for the specific role.
- **Live Inline Editing** — Click any text on the A4 resume/cover letter preview to edit it directly.
- **AI Chatbot Assistant** — Floating chat panel lets you request changes like "make it more technical" or "shorten bullet points" — Claude updates the document in real time.
- **PDF Download** — Download both resume and cover letter as properly formatted A4 PDFs.
- **Dark Mode UI** — Apple-inspired dark interface with frosted glass effects. The A4 document preview stays white (paper simulation).
- **Local Storage Persistence** — All applications are saved in your browser's localStorage.

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Next.js 16](https://nextjs.org/) | React framework (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS v4](https://tailwindcss.com/) | Styling |
| [Anthropic Claude API](https://docs.anthropic.com/) | AI analysis, generation, and chat |
| [Zustand](https://zustand.docs.pmnd.rs/) | Client state management |
| [@react-pdf/renderer](https://react-pdf.org/) | Server-side PDF generation |
| [Cheerio](https://cheerio.js.org/) | HTML parsing for URL-based JD fetching |
| [Mammoth](https://github.com/mwilliamson/mammoth.js) | DOCX file text extraction |
| [pdf-parse](https://www.npmjs.com/package/pdf-parse) | PDF file text extraction |
| [Lucide React](https://lucide.dev/) | Icons |

---

## Prerequisites

- **Node.js** 18.17 or later — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Anthropic API Key** — Get one at [console.anthropic.com](https://console.anthropic.com/)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Rojlap107/yangzom-resume-generator.git
cd yangzom-resume-generator
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Or create it manually:

```bash
echo "ANTHROPIC_API_KEY=your_api_key_here" > .env.local
```

Replace `your_api_key_here` with your actual Anthropic API key from [console.anthropic.com](https://console.anthropic.com/).

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

1. **Create a New Application** — Click "New Application" on the homepage.
2. **Provide a Job Description** — Paste the JD text, upload a PDF/DOCX file, or enter a job posting URL.
3. **Review the AI Analysis** — The app extracts the job title, company, role type, matched skills, and key expectations. Click "Generate Resume".
4. **Edit the Resume** — The AI generates a tailored resume. Click any text to edit inline, or use the floating AI chatbot to make changes.
5. **Generate Cover Letter** — Click "Next: Generate Cover Letter" to proceed.
6. **Edit the Cover Letter** — Same inline editing and chatbot features available.
7. **Download PDFs** — Click "Finish & Download" to get both documents as PDFs.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with Turbopack at `http://localhost:3000` |
| `npm run build` | Create optimized production build with TypeScript checking |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze-jd/        # Claude analyzes job description
│   │   ├── chat/              # Streaming AI chat for document edits
│   │   ├── fetch-jd/          # Fetch JD from URL (cheerio)
│   │   ├── generate-cover-letter/  # Claude generates cover letter
│   │   ├── generate-pdf/      # Server-side PDF rendering
│   │   ├── generate-resume/   # Claude generates tailored resume
│   │   └── parse-file/        # Extract text from PDF/DOCX uploads
│   ├── new/
│   │   └── page.tsx           # JD input page
│   ├── workspace/
│   │   └── [id]/
│   │       └── page.tsx       # Main editor with A4 viewer, chatbot, sidebar
│   ├── globals.css            # Dark mode design system + utility classes
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Homepage
├── components/
│   └── pdf/
│       ├── resume-pdf.tsx     # Resume PDF template (@react-pdf/renderer)
│       └── cover-letter-pdf.tsx   # Cover letter PDF template
├── lib/
│   ├── anthropic.ts           # Claude API client singleton
│   ├── jd-selectors.ts        # CSS selectors for job board scraping
│   ├── profile.ts             # Candidate profile (single source of truth)
│   ├── prompts.ts             # All Claude system prompts
│   ├── role-priorities.ts     # Role type detection + experience ordering
│   ├── storage.ts             # localStorage CRUD
│   ├── types.ts               # TypeScript interfaces
│   └── utils.ts               # Helper functions
└── store/
    └── workspace-store.ts     # Zustand state management
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key for Claude AI access |

---

## Customization

### Updating the Candidate Profile

Edit `src/lib/profile.ts` — this is the single source of truth for all AI-generated content. If adding new work experience, also update:
- `src/lib/role-priorities.ts` — add the experience ID to each role type's `workOrder` array
- `src/lib/prompts.ts` — system prompts reference the profile automatically

### Adding a New Job Board

Add CSS selectors to `src/lib/jd-selectors.ts` in the `JD_SELECTORS` map:
```typescript
"newboard.com": [".job-description", ".posting-content", "article"]
```

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add `ANTHROPIC_API_KEY` to the Environment Variables in project settings
4. Deploy

### Other Platforms

Any platform that supports Next.js 16 (Node.js 18+):

```bash
npm run build
npm run start
```

Set the `ANTHROPIC_API_KEY` environment variable on your hosting platform.

---

## License

This project is for personal use.
