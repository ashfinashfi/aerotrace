# AeroTrace

**AeroTrace** is an open-access air-quality intelligence & pollution source investigation platform built for citizens, journalists/NGOs, and municipal officials. It pairs **measured ground-station data** (CPCB CAAQMS, OpenAQ, PurpleAir, AirGradient) with **modelled CAMS atmospheric forecasts** (Open-Meteo), **NAQI-method** and **official CPCB NAQI** math, **30-day CBPF wind-speed polar plots**, **Delhi-NCR GRAP status**, **NASA FIRMS upwind fire hotspots**, **shareable PDF incident reports**, and an auth-gated **Adaption AI Chat Assistant** in 6 languages (`EN`, `HI`, `BN`, `TA`, `MR`, `ML`).

- **Live Production App**: https://aerotrace-gilt.vercel.app

---

## How AeroTrace Uses Adaption (Implementation Breakdown)

### 1. Which Adaption APIs & Models Are Integrated
- **Adaption Responses API** (`POST https://api.prod.adaptionlabs.ai/api/v1/responses`) authenticated via `ADAPTION_API_KEY` in [`src/lib/adaption.ts`](src/lib/adaption.ts) and [`src/app/api/investigate/route.ts`](src/app/api/investigate/route.ts).
- **Hosted Models**:
  - `deepseek-v4-flash` (primary model — benchmarked at ~5.4s for direct Q&A and ~8.1s with tools).
  - `glm-5.3-flash` and `qwen3.5-397b` configured as automatic ordered fallbacks.
- **Hosted Tools**:
  - `code_execution`: Executes Python (`numpy` / `pandas`) inside Adaption's managed sandbox to compute wind-sector correlations, WHO exceedances, and spike statistics.
  - `web_search` (`search_context_size: "low"`): Retrieves live local environmental news, CAQM/GRAP policy orders, and municipal advisories, returning structured `web_search_call` results and `url_citation` annotations.

### 2. How Adaption Powers the Core Workflow
1. **Multi-Turn Floating AI Assistant ([`InvestigationPanel.tsx`](src/components/dashboard/InvestigationPanel.tsx))**: Authenticated users open the floating AI Assistant over `/dashboard` and ask freeform questions in **English, Hindi, Bengali, Tamil, Marathi, or Malayalam**.
2. **Smart Mode Routing (`Auto` / `Fast` / `Web` / `Deep`)**:
   - **Fast mode (~5s)**: Sends a pre-computed 24h telemetry digest (PM2.5 mean/min/max, WHO exceedance hours, NAQI, wind/PBL, measured ground stations, GRAP stage, FIRMS fires) for instant conversational answers.
   - **Web / Deep modes**: Attach `web_search` and/or `code_execution` (`max_tool_calls: 3`) with 24h hourly JSON so Adaption runs Python diagnostics and cites live local advisories.
3. **Any-Location Query Resolution**: When a user asks about another city or coordinates (e.g., *"in Mumbai"* or *"51.507, -0.128"*), `/api/investigate` resolves it via Open-Meteo and injects that location's live telemetry into Adaption.
4. **Transparent Diagnostics & Persistence**: Extracted `code_execution_call` (`code`, `stdout`, `stderr`) and `url_citation` links render in an expandable **Adaption Python Sandbox** drawer, persist to Supabase (`investigations`), and export into shareable `/report/[id]` PDF incident reports.

### 3. Why We Chose Adaption
- **Zero Fine-Tuning, Single API**: Adaption's Responses API combines frontier multilingual models (`deepseek-v4-flash` 1M context) with managed `code_execution` and `web_search` in one endpoint—eliminating the need to host a separate Python execution backend or external search pipeline.
- **Latency vs. Depth Control**: `deepseek-v4-flash` gives ~5s interactive chat turns while `code_execution` + `web_search` handle verifiable statistical and policy investigations on demand.

---

## Data Sources & Licences

| Source | Type | Spatial Resolution | Update Frequency | Attribution / Licence & Export Terms |
| --- | --- | --- | --- | --- |
| **Copernicus CAMS ENSEMBLE via Open-Meteo** | **Modelled** (Forecast & 30d History) | ~11 km (Europe) / ~45 km (Global, incl. India) | Hourly (6–12h model runs) | Must credit **Copernicus Atmosphere Monitoring Service (CAMS ENSEMBLE)** and **Open-Meteo** (CC BY 4.0 non-commercial / API terms). |
| **CPCB CAAQMS (`data.gov.in`)** | **Measured** (Reference Stations) | Point station | Hourly / 15-min | Government Open Data License – India (GODL). Displayed without human QC; values report 0–500 AQI Sub-Indices. |
| **OpenAQ v3** | **Measured** (Reference & Community) | Point station | Hourly | Check per-provider license in OpenAQ metadata (CC BY 4.0 / public domain). |
| **AirGradient Map API** | **Measured** (Low-Cost Optical / Aggregated) | Point sensor | ~1–5 min | Per-location `licenseDetails` via AirGradient Map API; empty license does not imply unrestricted redistribution. |
| **PurpleAir API** | **Measured** (Low-Cost Optical, requires READ key) | Point sensor | ~2 min | PurpleAir API Terms; redistribution in CSV/JSON exports should respect sensor owner/PurpleAir attribution. |
| **NASA FIRMS (VIIRS S-NPP)** | **Satellite Thermal Anomaly** | ~375 m | Near Real-Time (polar-orbiting) | NASA EOSDIS Open Data (public domain with NASA FIRMS attribution). |
| **CAQM GRAP Orders (`caqm.nic.in`)** | **Regulatory Orders** | Delhi-NCR region | Event-driven | Public statutory orders by Commission for Air Quality Management (CAQM). |

---

## Known Limitations

1. **CAMS Grid Size & Model Circularity**: Indian cities fall in the ~45 km CAMS global grid cell. Correlating CAMS pollutants with CAMS/Open-Meteo wind in the CBPF polar plot reflects the model's own inventory—station-level wind + PM is required for non-circular source proof.
2. **Official vs. Modelled NAQI**: Open-Meteo lacks `NH₃` and `Pb`, so CAMS-based values are explicitly labelled **`NAQI-method estimate (Modelled)`**. **`Official CPCB NAQI`** is reserved for 8-pollutant CPCB reference station/bulletin values with ≥16 valid hours.
3. **Unvalidated Live CPCB Data**: CPCB CAAQMS feeds are displayed without human quality control and may contain sensor spikes or dropouts.
4. **US-Derived Low-Cost Calibration**: PurpleAir and AirGradient PM2.5 readings use the US-derived Barkjohn RH correction (`0.52 × PM2.5 - 0.086 × RH + 5.75`), which was derived on US PurpleAir collocations and can shift under Indian seasonal aerosol properties.
5. **Upwind Fire Hotspots ≠ HYSPLIT**: NASA FIRMS upwind counts use surface 10m wind-sector projection, not 3D HYSPLIT trajectories. Fire counts do not equal PM2.5 share (e.g., on 8 Nov 2026 Punjab hit 1,152 fires while contributing ~5% of Delhi's PM2.5), and late-afternoon burning can miss polar-orbiting satellite overpasses.
6. **Probabilistic Attribution**: Public incident reports (`/report/[id]`) carry a fixed disclaimer that source attribution is probabilistic and not legal proof against any specific facility.

---

## Architecture

- **Cached (In-Memory TTL + Supabase)**:
  - Open-Meteo 30-day AQ + Weather responses: 5-minute in-memory TTL cache (bypassed via `?refresh=1`).
  - Ground stations (`station_readings_cache` in Supabase): 10-minute Postgres cache + 5-minute in-memory TTL to avoid blocking on slow government endpoints.
  - Delhi-NCR GRAP status (`grap_status` in Supabase): 6-hour verified cache + 15-minute in-memory TTL.
  - NASA FIRMS 24h active fires: 15-minute in-memory TTL cache.
- **Scheduled Ingestion (`/api/cron/ingest`)**:
  - Secured by `CRON_SECRET` (`Authorization: Bearer $CRON_SECRET`) to refresh `station_readings_cache` and `grap_status` in Supabase on a schedule.
- **Live & Auth-Gated**:
  - `/dashboard` and `/report/[id]` are publicly viewable (reports strip precise coordinates to ~1.1 km, rate-limit `POST /api/report`, and support `is_taken_down` soft takedowns).
  - **Adaption AI Chat Assistant** (`/api/investigate` using `deepseek-v4-flash`, `glm-5.3-flash`, `qwen3.5-397b`) and saving cities/history require Supabase Auth (`/login`) and are per-user rate-limited.

---

## Testing

Run the unit test suite, linter, TypeScript check, and production build:

```bash
npm test              # 8 unit tests in tests/naqi.test.ts (CPCB 8-pollutant golden test, CO µg/m³->mg/m³ conversion, <16h provisional rules, US-derived RH correction)
npx eslint src        # ESLint across all TypeScript/React source files
npx tsc --noEmit      # Strict TypeScript compilation check
npm run build         # Next.js 16 production build
```

---

## Local Setup

1. **Install dependencies**: `npm install`
2. **Configure `.env.local`**:
   ```env
   ADAPTION_API_KEY=...
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   PURPLE_AIR_API_KEY=...        # Requires a PurpleAir READ key
   AIR_GRADIENT_API_KEY=...
   OPENAQ_API_KEY=...
   DATA_GOV_IN_API_KEY=...
   NASA_FIRMS_MAP_KEY=...
   CRON_SECRET=...
   ```
3. **Apply Database Schema**: Run `supabase/schema.sql` in Supabase SQL Editor (`saved_cities`, `investigations`, `public_reports`, `grap_status`, `station_readings_cache`).
4. **Start Dev Server**: `npm run dev`
