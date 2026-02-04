# FoodScope

Production-ready web app to scan product ingredients, get allergen alerts, health scores, and personalized recommendations. Includes offline mode and ML-ready backend.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, Supabase Auth, IndexedDB, Service Worker
- **Backend:** FastAPI (Python), Supabase (PostgreSQL + Service Role)
- **ML:** Generic model loader (scikit-learn / TensorFlow / PyTorch ready)
- **Data:** Open Food Facts CSV (11K+ products) for nutrition lookup, health scoring, and alternatives
- **Offline:** Service Workers + IndexedDB; sync when back online

## Project Structure

```
Foodscope/
├── frontend/          # Next.js app
│   ├── src/
│   │   ├── app/       # App Router pages & layout
│   │   ├── components/
│   │   └── lib/       # API, Supabase, offline DB
│   └── public/       # manifest.json, sw.js, icons
├── backend/           # FastAPI
│   ├── app/
│   │   ├── api/       # scan, bmi, recommend, predict
│   │   ├── services/  # ML loader, allergen rules, Supabase, FoodFacts CSV
│   │   └── main.py
│   └── openfoodfacts_nutrition_final_2025-12-10.csv  # Product nutrition data (11K+ products)
├── supabase/
│   └── schema.sql    # Tables + RLS
└── README.md
```

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com) (or use your existing project).
2. In **SQL Editor**, run the contents of `supabase/schema.sql`.
3. In **Settings → API**:
   - Copy **Project URL** (e.g., `https://idixqwdfqstxsapgozid.supabase.co`)
   - Copy **anon/public** key for the frontend
   - Copy **service_role** key for the backend (⚠️ keep secret!)
   
   See `SETUP_GUIDE.md` for detailed instructions.

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local:
# NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm install
npm run dev
```

App: [http://localhost:3000](http://localhost:3000).

### 3. Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env:
# SUPABASE_URL=https://xxx.supabase.co
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
# CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]
# ML_MODEL_PATH=models/health_classifier.pkl

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Note:** The Open Food Facts CSV is not in the repo (to keep pushes fast). For full health scoring and alternatives, place `openfoodfacts_nutrition_final_2025-12-10.csv` in `backend/`. The backend loads it on first API request; without it, the app still works with rule-based scoring.

API: [http://localhost:8000](http://localhost:8000). Docs: [http://localhost:8000/docs](http://localhost:8000/docs).

### 4. PWA Icons (optional)

Add `frontend/public/icon-192.png` and `frontend/public/icon-512.png` for install prompt and manifest. Otherwise the app still runs; install prompt may not show without icons.

## API Overview

| Method | Endpoint   | Description |
|--------|------------|-------------|
| POST   | `/scan`    | Analyze ingredients; returns health label, score, allergens, harmful, alternatives. |
| POST   | `/bmi`     | BMI from `height_cm`, `weight_kg`. |
| POST   | `/recommend` | Goal-based alternatives and tips. |
| POST   | `/predict` | ML inference: health label + confidence. |
| GET    | `/health`  | Health check. |

See [http://localhost:8000/docs](http://localhost:8000/docs) for request/response schemas.

## ML Model & Data

- **Placeholder:** No file at `ML_MODEL_PATH` → rule-based fallback in `app/services/ml_loader.py`.
- **Custom model:** Implement `get_model_predictor()` in `ml_loader.py` to load your pickle/ONNX/TF/PyTorch model and return a callable `(text: str) -> {"label": "Healthy"|"Unhealthy"|"Neutral", "confidence": float}`.
- **Open Food Facts CSV:** The `backend/openfoodfacts_nutrition_final_2025-12-10.csv` file (11K+ products) is automatically loaded on startup and used for:
  - **Health scoring:** Adjusts scores based on nutrition values (sugars, fat, salt, fiber, protein) and Nutri-Score grades
  - **Alternatives:** Finds similar products with better Nutri-Score (A/B) as healthier alternatives
  - **Product matching:** Searches for products with similar ingredients
- Dataset and vectorizer/tokenizer are up to you; keep the same input/output contract.

## Offline Mode

- UI and key routes are cached by the service worker (`public/sw.js`).
- Recent scans are stored in IndexedDB; manual ingredient input and viewing cached results work offline.
- When the app comes back online, it attempts to sync unsynced scans to the backend (POST `/scan`).

## Deployment

### Frontend (Vercel)

1. Push repo to GitHub and import in Vercel.
2. Set env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL` (your backend URL).
3. Build command: `npm run build`; output: Next.js.
4. Optional: add `icon-192.png` and `icon-512.png` in `public/` for PWA.

### Backend (Render / Fly.io)

**Render**

1. New → Web Service; connect repo; root: `backend`.
2. Build: `pip install -r requirements.txt`.
3. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Env: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CORS_ORIGINS` (include your Vercel URL).

**Fly.io**

```bash
cd backend
fly launch
# Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CORS_ORIGINS in fly secrets
fly deploy
```

After deployment, set `NEXT_PUBLIC_API_URL` in Vercel to your backend URL.

## Features

- **UI:** Landing, auth (Supabase email/password), dashboard (scan + manual input, BMI, goal), results (breakdown, alerts, health score, alternatives carousel), dark mode, toasts, loading skeletons.
- **Backend:** Scan, BMI, recommend, predict; Supabase storage; modular ML loader.
- **Offline:** Service Worker cache, IndexedDB scans, sync on reconnect.
- **PWA:** Manifest and install prompt (with icons).

## License

MIT.
