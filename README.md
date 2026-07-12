# FinScope — Financial Market Analysis

A fundamental stock-analysis app inspired by [Qualtrim](https://www.qualtrim.com).
Search any listed company and explore its price, financial statements, valuation
ratios, growth and dividend history through clean, investor-focused dashboards.

Built with **React + Vite + TypeScript + Tailwind + Recharts** on the frontend
and **FastAPI** on the backend, powered by the
[Financial Modeling Prep](https://site.financialmodelingprep.com/) (FMP) API.

---

## Features

- 🔎 **Ticker & company search** with autocomplete
- 📈 **Price chart** with 1M / 6M / 1Y / 5Y ranges
- 📊 **Financial statements** — income, balance sheet, cash flow (annual & quarterly),
  charted and tabulated across 10+ years
- 🧮 **Valuation & ratios** — P/E, P/S, P/B, P/FCF, EV/EBITDA, margins, ROE/ROA
- 💵 **Dividend tracking** — annual per-share history, TTM, YoY growth, payment table
- ⭐ **Watchlist** — persisted locally, with live quotes in a comparison table

---

## Project structure

```
Financial-app/
├── backend/            FastAPI service (FMP proxy + caching)
│   ├── app/
│   │   ├── main.py         app + CORS + health
│   │   ├── config.py       settings (reads .env)
│   │   ├── routers/        HTTP routes
│   │   └── services/       FMP client + domain logic
│   ├── requirements.txt
│   └── .env.example
└── frontend/           React + Vite SPA
    └── src/
        ├── api/            typed API client
        ├── components/     UI + charts
        ├── hooks/          data fetching + watchlist
        └── pages/          Home, Stock (tabs), Watchlist
```

---

## Getting started

### 1. Get an FMP API key

Create a free key at
<https://site.financialmodelingprep.com/developer/docs>. The free tier is enough
to explore the app (US stocks, limited history/requests per day).

### 2. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edit .env and set FMP_API_KEY=your_key_here

uvicorn app.main:app --reload --port 8000
```

Check it's up: <http://localhost:8000/health> →
`{"status":"ok","fmp_configured":true}`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies `/api/*` to the
backend on port 8000, so no CORS/config is needed in development.

---

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/search?query=` | Ticker/company search |
| GET | `/api/stocks/{symbol}/overview` | Profile + quote + latest metrics/growth |
| GET | `/api/stocks/{symbol}/financials?statement=income\|balance\|cashflow&period=annual\|quarter` | Statements |
| GET | `/api/stocks/{symbol}/metrics?period=` | Key metrics, ratios, growth |
| GET | `/api/stocks/{symbol}/dividends` | Dividend history |
| GET | `/api/stocks/{symbol}/price-history?days=` | Historical closes |
| GET | `/health` | Health + key-configured flag |

Responses from FMP are cached in-memory for `CACHE_TTL` seconds (default 600) to
stay within the free-tier rate limit.

---

## Deploy (use it from web & phone)

The app ships as a **single Docker image**: the frontend is compiled and served
by FastAPI, so everything lives behind one public URL — open it in any browser,
desktop or mobile.

### Run the production image locally

```bash
docker build -t finscope .
docker run -p 8000:8000 -e FMP_API_KEY=your_key_here finscope
# open http://localhost:8000
```

### Deploy to Render (free tier, ~2 minutes)

1. Push this repo to GitHub (already done if you're reading this there).
2. On <https://render.com>: **New + → Blueprint**, and select this repo.
   Render reads [`render.yaml`](./render.yaml) and provisions a Docker web service.
3. When prompted, set the **`FMP_API_KEY`** environment variable to your key.
4. Deploy. Render gives you a public `https://finscope-xxxx.onrender.com` URL —
   that's your app, reachable from any phone or computer.

> The same image works on **Railway** or **Fly.io** — they inject a `$PORT`
> which the container already respects. Just set `FMP_API_KEY` in their dashboard.

> On Render's free tier the service sleeps after inactivity and takes a few
> seconds to wake on the first request.

## Continuous integration & image builds

Two GitHub Actions workflows run automatically (see [`.github/workflows`](./.github/workflows)):

- **CI** (`ci.yml`) — on every push and PR: typechecks & builds the frontend and
  installs & imports the backend, so broken code is caught before deploy.
- **Docker** (`docker.yml`) — on pushes to `main`/`claude/**` and version tags:
  builds the image and publishes it to the GitHub Container Registry at
  `ghcr.io/<owner>/<repo>`. No external secrets required — it uses the built-in
  `GITHUB_TOKEN`.

Once published you can deploy the prebuilt image directly instead of building:

```bash
docker run -p 8000:8000 -e FMP_API_KEY=your_key_here ghcr.io/manto87/financial-app:latest
```

## Notes

- **Not investment advice.** Data is provided for educational/informational use.
- If you see an "FMP_API_KEY is not configured" error in the UI, set the key in
  `backend/.env` and restart the backend.
- The backend never exposes your API key to the browser — all FMP calls are
  server-side.

## Roadmap ideas

- User accounts + server-persisted watchlists/portfolios
- Peer comparison and screener
- Dividend-safety score and earnings estimates
- Redis cache for multi-worker deployments
