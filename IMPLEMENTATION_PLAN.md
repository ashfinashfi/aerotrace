# AeroTrace — Implementation Plan

> **Event:** Build with Adaption — Post-Workshop Hack Sprint  
> **Project Folder:** `C:\Users\ashfi\Downloads\aerotrace`  
> **Core Constraint:** Zero fine-tuning — powered by Adaption's **Responses API**, **hosted models** (`qwen3.5-397b`, `deepseek-v4-flash`), **`code_execution`**, and **`web_search`**, combined with **Open-Meteo** (keyless live air-quality & weather data), **Supabase** (Auth + Postgres), and **Vercel** (live deployment).

---

## 1. Architecture Overview

```mermaid
flowchart LR
    U[User Browser] --> LP["/ Landing Page (Particle-Wave + 2.5D Parallax)"]
    LP --> AUTH["/login (Supabase Auth)"]
    AUTH --> MW["Next.js Middleware (Protected /dashboard)"]
    MW --> DASH["/dashboard (Dashboard-9 Layout)"]
    DASH -->|"GET /api/air-quality"| OM["Open-Meteo Geocoding, Air Quality & Weather APIs"]
    DASH -->|"POST /api/investigate"| AD["Adaption Responses API (qwen3.5-397b / deepseek-v4-flash)"]
    AD -->|"Tool 1"| PY["Adaption code_execution (Python/NumPy/pandas Sandbox)"]
    AD -->|"Tool 2"| WS["Adaption web_search (Cited Local Advisories & Causes)"]
    DASH <-->|"RLS Protected CRUD"| SB["Supabase Postgres (saved_cities, investigations)"]
```

---

## 2. Locked Design Decisions

1. **Landing Page (`/`):** Hybrid **Interactive Particle-Wave Hero** (Canvas/Three.js, inspired by `21st.dev/@jahed/components/particle-wave`) + **2.5D CSS/Canvas scroll-parallax storytelling sections** (inspired by `nano-banana-parallax`: hidden top chrome at `p = 0`, minimal corner anchors on scroll, Z-layered depth, high-contrast typography, CTA to `/login` & `/dashboard`).
2. **Authentication & Persistence:** **Supabase Auth + Postgres**. Login is **required** before accessing `/dashboard` (enforced via Next.js middleware + `@supabase/ssr`). Saved cities and AI investigation history are persisted per user in Postgres with Row-Level Security (RLS).
3. **Dashboard (`/dashboard`):** Modeled after **Efferd Dashboard-9** (`efferd.com/view/dashboard-9`) — dark, high-craft shadcn/ui aesthetic with collapsible sidebar, `⌘K` city/command search, language selector (`EN`, `HI`, `BN`, `TA`, `MR`), optional **2nd-city comparison toggle**, **4 KPI cards**, **7-day pollutant & wind trend chart**, **pollutant composition breakdown**, **hourly AQI heatmap**, and the **AeroTrace AI Investigation Panel + Adaption Sandbox Inspector**.
4. **Adaption AI Stack (Zero Fine-Tuning):**
   - **Model:** `qwen3.5-397b` (or `deepseek-v4-flash` for fast/1M-context runs) via Adaption's OpenAI-compatible Responses API (`https://api.adaptionlabs.ai/v1/responses` or official `adaption` / `openai` SDK).
   - **`code_execution`:** Runs Python (`numpy`/`pandas`) in Adaption's isolated sandbox to compute wind-direction vs. PM2.5/PM10 correlations, spike timestamps, diurnal patterns, and WHO/NAQI threshold exceedances.
   - **`web_search`:** Searches live local environmental news, industrial/crop-burning alerts, and weather advisories, returning `url_citation` links.
   - **Multilingual Output:** Responds in `EN`, `HI` (Hindi), `BN` (Bengali), `TA` (Tamil), or `MR` (Marathi).
   - **Sandbox Inspector:** Expandable UI drawer showing the exact Python code and `stdout` executed by Adaption.

---

## 3. Proposed File Structure

```text
aerotrace/
├── .env.local                  # ADAPTION_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (gitignored)
├── .gitignore
├── package.json
├── next.config.ts
├── supabase/
│   └── schema.sql              # saved_cities & investigations tables + RLS policies
├── src/
│   ├── middleware.ts           # Protects /dashboard; redirects unauthenticated users to /login
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts       # Browser Supabase client
│   │   │   └── server.ts       # Server Supabase client
│   │   ├── open-meteo.ts       # Geocoding, Air Quality (PM2.5, PM10, NO2, O3, SO2, CO, AQI) & Weather (wind, temp, humidity)
│   │   └── adaption.ts         # Adaption Responses API client + tool extraction (code_execution, web_search, url_citation)
│   ├── app/
│   │   ├── layout.tsx          # Dark theme, fonts (Geist / Inter / JetBrains Mono), metadata
│   │   ├── page.tsx            # Landing Page (Particle-Wave Hero + 2.5D Scroll Parallax + Story Beats + Footer CTA)
│   │   ├── login/
│   │   │   └── page.tsx        # Supabase Email/Password Sign-In & Sign-Up
│   │   ├── dashboard/
│   │   │   └── page.tsx        # Protected Dashboard-9 style Command Center
│   │   └── api/
│   │       ├── air-quality/route.ts   # GET: fetches live Open-Meteo data for primary (+ optional compare) city
│   │       ├── investigate/route.ts   # POST: runs Adaption Responses API (code_execution + web_search) & saves to Supabase
│   │       └── history/route.ts       # GET/DELETE: saved cities & past investigations for logged-in user
│   └── components/
│       ├── landing/
│       │   ├── ParticleWaveHero.tsx   # Interactive Canvas/WebGL particle wave + Z-layered cover title
│       │   ├── ParallaxStory.tsx      # 2.5D scroll-driven sections (Problem -> Live Telemetry -> Adaption Sandbox -> Impact)
│       │   └── CornerNav.tsx          # Hidden at p=0, reveals brand + "Launch Dashboard" CTA on scroll
│       └── dashboard/
│           ├── Sidebar.tsx            # Collapsible nav, saved cities, quick actions
│           ├── CommandSearch.tsx      # Cmd+K city search (Open-Meteo Geocoding) + comparison city picker
│           ├── KpiCards.tsx           # 4 KPI cards (AQI, PM2.5, Wind Vector, Dominant Pollutant)
│           ├── TrendChart.tsx         # 7-day / 48-hr Recharts pollutant & wind speed chart (+ comparison overlay)
│           ├── PollutantBreakdown.tsx # Donut/bar composition of PM2.5, PM10, NO2, O3, SO2, CO
│           ├── HourlyHeatmap.tsx      # Day x Hour AQI intensity grid
│           └── InvestigationPanel.tsx # Language selector, cited AI brief, & Adaption Python Sandbox Inspector
└── README.md                   # Hackathon-ready breakdown of Adaption APIs, setup, and live link
```

---

## 4. Supabase Database Schema (`supabase/schema.sql`)

- **`saved_cities`**: `id (uuid)`, `user_id (uuid -> auth.users)`, `name (text)`, `country (text)`, `lat (double precision)`, `lon (double precision)`, `created_at (timestamptz)`
- **`investigations`**: `id (uuid)`, `user_id (uuid -> auth.users)`, `city_name (text)`, `language (text)`, `question (text)`, `summary_markdown (text)`, `citations (jsonb)`, `sandbox_runs (jsonb)`, `metrics_snapshot (jsonb)`, `created_at (timestamptz)`
- **RLS Policies:** `auth.uid() = user_id` for `SELECT`, `INSERT`, `DELETE` on both tables.

---

## 5. Verification Plan

1. **Build & Typecheck:** `npm run build` and `npx tsc --noEmit` pass with zero errors.
2. **Auth Flow:** Visiting `/dashboard` unauthenticated redirects to `/login`; signing up / signing in unlocks `/dashboard`.
3. **Live Data & Adaption Verification:**
   - Search `"Meerut"` or `"Delhi"` in `⌘K` → verify Open-Meteo KPIs, 7-day trend, breakdown, and heatmap render.
   - Toggle comparison city (e.g., `"Mumbai"`) → verify dual-city overlay.
   - Run **Investigate** in English and Hindi (`HI`) → verify Adaption `code_execution` Python code + `stdout` appear in the **Sandbox Inspector**, `url_citation` links render, and the record persists in Supabase `investigations`.
4. **Deployment:** Deploy to Vercel with `ADAPTION_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and verify live production URL.
