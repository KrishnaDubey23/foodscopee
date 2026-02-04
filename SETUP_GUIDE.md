# FoodScope Setup Guide

## Supabase Configuration

Based on your Supabase project, here's how to configure it:

### 1. Get Your Supabase Project URL and API Keys

From your Supabase dashboard:

1. **Project URL**: Go to **Settings → API**
   - Your project URL should be: `https://idixqwdfqstxsapgozid.supabase.co`
   - (This is the API URL, not the PostgreSQL connection string)

2. **API Keys**: In the same **Settings → API** page:
   - **anon/public key**: Use this for the frontend (safe to expose)
   - **service_role key**: Use this for the backend (keep secret!)

### 2. Frontend Configuration

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://idixqwdfqstxsapgozid.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Where to find**: Supabase Dashboard → Settings → API → Project API keys → `anon` `public` key

### 3. Backend Configuration

Create `backend/.env`:

```env
SUPABASE_URL=https://idixqwdfqstxsapgozid.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]
ML_MODEL_PATH=models/health_classifier.pkl
```

**Where to find**: Supabase Dashboard → Settings → API → Project API keys → `service_role` key (⚠️ Keep this secret!)

### 4. PostgreSQL Connection (Optional)

If you need direct PostgreSQL access (for migrations, SQL tools, etc.):

```
postgresql://postgres:[YOUR-PASSWORD]@db.idixqwdfqstxsapgozid.supabase.co:5432/postgres
```

**Where to find**: Supabase Dashboard → Settings → Database → Connection string → Connection pooling (or Direct connection)

**Note**: The Supabase Python client (which we use) doesn't need this connection string—it uses the API URL and service role key instead.

### 5. Run the Schema

1. Go to Supabase Dashboard → **SQL Editor**
2. Copy the contents of `supabase/schema.sql`
3. Paste and run it
4. This creates the `profiles`, `scans`, and `recommendations` tables with RLS policies

### 6. Verify Setup

**Frontend**:
```bash
cd frontend
npm install
npm run dev
# Visit http://localhost:3000
```

**Backend**:
```bash
cd backend
python -m venv venv
# Activate venv (Windows: venv\Scripts\activate)
pip install -r requirements.txt
uvicorn app.main:app --reload
# Visit http://localhost:8000/docs
```

### Troubleshooting

- **"Invalid API key"**: Double-check you're using the correct key (anon for frontend, service_role for backend)
- **"Connection refused"**: Make sure your Supabase project is active (not paused)
- **RLS errors**: Ensure you've run the schema.sql file in the SQL Editor
- **CORS errors**: Add your frontend URL to `CORS_ORIGINS` in backend `.env`
