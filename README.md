# Pose Atelier

A 100% free-to-run pre-shoot pose planning studio and async client portal built for photographers.

## Features
- **Photographer Studio Dashboard** (password-protected) with status tracking (`Draft`, `In Review`, `Submitted`).
- **Shoot Boards Grouped by Looks / Scenes** with client-visible posing cues and private photographer notes (lens, lighting, camera angle).
- **Reusable Personal Pose Library** with tags, search, and browser-side WebP compression (so Supabase's free 1GB bucket holds thousands of photos).
- **100% Free AI Pose Studio**: Google AI Studio (**Gemini Free Tier**) generates tailored pose ideas, client cues, framing notes, and clean minimalist SVG pose sketches, plus optional free AI editorial photos (Pollinations / Hugging Face free tier) with automatic fallback to sketches.
- **Async Bilingual Client Portal (English & Swedish)**: shareable secret link with optional 4-digit PIN, 3-state voting (`Love` / `Maybe` / `Pass` — `Älskar` / `Kanske` / `Hoppa över`), per-pose comment threads, and a one-tap **WhatsApp / SMS** summary notification button upon submitting.
- **Mobile Shoot-Day Checklist**: filtered to `Love` & `Maybe` poses, grouped by Look, displaying both client cues and private photographer notes with one-tap "Mark as Shot" progress tracking.

---

## Run Locally Right Away (Zero API Keys Needed)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
- In **Local Preview Mode**, data is persisted to `.local-data/db.json` and uploads go to `public/uploads/`.
- Default local studio password: **`studio1234`** (changeable in **Studio Settings**).
- Two sample shoots (one in English, one in Swedish with PIN `2468`) and 8 reusable library poses are preloaded.

---

## Go Live 100% Free (Vercel + Supabase + Gemini)

No credit card required for any service below:

### 1. Create a Free Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new free project (500MB Postgres + 1GB Storage).
2. Open **SQL Editor** in Supabase and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Go to **Project Settings → API** and copy:
   - **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - **service_role secret key** -> `SUPABASE_SERVICE_ROLE_KEY`

### 2. Create a Free Gemini API Key
1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and click **Create API Key** (free tier).
2. Copy the key -> `GEMINI_API_KEY`.

### 3. Configure `.env.local` (or Vercel Environment Variables)
Copy `.env.example` to `.env.local` and fill in:

```env
STUDIO_PASSWORD=your-chosen-studio-password
SESSION_SECRET=any-long-random-secret-string
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-free-tier-key
```

### 4. Deploy Free on Vercel
1. Push this repository to GitHub.
2. Import the repo at [vercel.com/new](https://vercel.com/new) (Hobby Free Tier).
3. Add the environment variables above in Vercel Project Settings and click **Deploy**.
