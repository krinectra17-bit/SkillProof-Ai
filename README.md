# SkillProof AI

> **"Don't Just Show Your Certificate. Prove Your Skills."**

SkillProof AI is a production-oriented career development platform helping students, freshers, and job seekers demonstrate practical competencies through real-world scenario challenges, structured rubric evaluations, actionable feedback, and shareable portfolios.

---

## 1. Project Overview & Vision

Traditional online courses provide completion certificates based on passive video watching or multiple-choice quizzes. **SkillProof AI** provides a practical, proof-of-work approach:
* **Authentic Workplace Scenarios**: Challenges modeled on genuine business briefs (starting with Digital Marketing).
* **Objective Rubric Evaluation**: Structured, criterion-based feedback analyzing reasoning, strategy, and execution.
* **Verified Portfolio Artifacts**: Shareable proof that candidates can link in job applications and resumes.
* **Extensible Track Architecture**: Modular design allowing additional vocational categories (Excel & Analytics, Web Development, Graphic Design) to be introduced seamlessly.

*Transparency Notice: SkillProof AI assessments provide practical evaluation and constructive feedback. They are not accredited academic credentials, government-recognized certifications, or guarantees of employment.*

---

## 2. Technology Stack

* **Frontend**: React 19, TypeScript, Vite 8
* **Styling**: Tailwind CSS v4 with `@tailwindcss/vite`
* **Icons**: Lucide React
* **Code Quality**: ESLint 9 (TypeScript flat config)
* **Backend Target**: Supabase (PostgreSQL, Auth, Edge Functions, Row Level Security)
* **AI Evaluation Engine**: Google Gemini API via server-side Supabase Edge Functions
* **Hosting Target**: Hostinger (Static SPA production build)

---

## 3. Local Development Setup

### Prerequisites
* **Node.js**: `v20+` or `v24+` installed
* **npm**: `v10+` or `v11+` (use `npm.cmd` on Windows if PowerShell script execution is restricted)
* **Git**: `v2.40+`

### Installation & Run

1. **Clone or enter the project directory:**
   ```bash
   cd SKILLPROOF-AI
   ```

2. **Install dependencies:**
   ```bash
   npm.cmd install
   ```

3. **Start local development server:**
   ```bash
   npm.cmd run dev
   ```

4. **Run TypeScript check & build:**
   ```bash
   npm.cmd run build
   ```

5. **Run Linter:**
   ```bash
   npm.cmd run lint
   ```

---

## 4. Environment Variables & Security Rules

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Public / Client | Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public / Client | Supabase Anon / Publishable API Key |
| `GEMINI_API_KEY` | **Server-side Secret** | Google Gemini API key (Configured strictly in Supabase Edge Functions) |
| `GEMINI_MODEL` | **Server-side Config** | Gemini model identifier (e.g. `gemini-2.5-flash`) |

> **CRITICAL SECURITY RULE:** Never place `GEMINI_API_KEY` or Supabase `service_role` keys into client-side `.env` files, Vite variables, frontend components, or Git commits. AI requests are routed exclusively through secure server-side Supabase Edge Functions.

---

## 5. Project Directory Structure

```text
SKILLPROOF-AI/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   ├── home/           # Homepage sections (Hero, SkillsSection, HowItWorks, PricingSection)
│   │   ├── layout/         # Navigation, Footer, App shell
│   │   └── modals/         # Challenge preview, Auth, and Policy modals
│   ├── types/              # Skill categories, challenges, and assessment schemas
│   ├── App.tsx             # Main application orchestrator
│   ├── index.css           # Tailwind CSS import & base styling
│   └── main.tsx            # React root entrypoint
├── .env.example            # Environment template with placeholders
├── .gitignore              # Comprehensive ignores (node_modules, dist, secrets)
├── eslint.config.js        # ESLint 9 flat configuration
├── package.json            # Dependencies and npm scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite build & Tailwind plugin config
```

---

## 6. Gemini AI Assessment Engine

The AI evaluation engine is built as a server-side Supabase Edge Function (`supabase/functions/evaluate-assessment/index.ts`) powered by the Google Gemini API.

### Security Architecture & Prompt Defense
* **Token Verification**: Every request requires a valid Supabase Auth Bearer JWT verified using `supabaseAdmin.auth.getUser(token)`.
* **Ownership Enforcement**: Candidate identity is cross-referenced with `submissions.user_id` to prevent unauthorized evaluation triggers.
* **Rate Limiting**: Database-backed rate limiting enforces a maximum of 5 evaluations per 15-minute window per student.
* **Anti-Prompt-Injection**: Candidate submissions are wrapped in structural delimiters (`<<<STUDENT_SUBMISSION_START>>>` and `<<<STUDENT_SUBMISSION_END>>>`) accompanied by strict system instructions forbidding prompt overrides, score tampering, and role assumption.
* **Schema Validation & Fallback**: Gemini output is validated using `application/json` schema enforcement. Criteria scores are verified against authoritative challenge rubrics.
* **Fault-Tolerant Persistence**: Results are written to `assessment_results` and `submissions.status` is updated to `'evaluated'`. On model timeout or error, candidate submissions are preserved and marked `'evaluation_failed'` without exposing API credentials.

### Deploying the Edge Function

1. **Install Supabase CLI** (if not already installed):
   ```bash
   npm.cmd install -g supabase
   ```

2. **Link to your Supabase project:**
   ```bash
   supabase link --project-ref tnjevtgtnvzbmjkykknm
   ```

3. **Configure Edge Function Secrets:**
   ```bash
   supabase secrets set GEMINI_API_KEY="<your-google-gemini-api-key>" GEMINI_MODEL="gemini-2.5-flash"
   ```

4. **Deploy the Function:**
   ```bash
   supabase functions deploy evaluate-assessment
   ```

---

## 7. Implementation Roadmap

- [x] **Phase 1: Environment Audit & Initial Scaffold** (Clean React + TypeScript + Vite + Tailwind CSS + Lucide)
- [x] **Phase 2: Homepage & UI Component System** (Hero, Skills, Digital Marketing challenges, How It Works, Pricing, Footer, Modals)
- [x] **Phase 3: Supabase Setup** (PostgreSQL schema, Auth, RLS policies, combined_migrations.sql)
- [x] **Phase 4: Gemini AI Edge Function** (evaluate-assessment edge function, rate limiting, anti-injection, rubric scoring)
- [x] **Phase 5: Student Dashboards & Evaluation Reporting** (Real-time evaluation states, comprehensive criteria breakdown, strengths/growth areas, dashboard inspection & retry)
- [ ] **Phase 6: Portfolio Publishing & Public Sharing** (Shareable public portfolio URLs with verification badges)
- [ ] **Phase 7: Admin Portal** (Challenge management, rubric editor)
- [ ] **Phase 8: Hostinger Production Deployment Guide**

