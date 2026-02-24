# Inbox Decision Assistant

Minimal SaaS prototype built with Next.js 14, Supabase auth/database, and OpenAI analysis.

## Features

- Email/password login via Supabase Auth
- Upload `.txt` chat export files
- Store raw chat text in `conversations`
- Analyze chats with OpenAI and store reports in `analysis_reports`
- Dashboard listing uploaded conversations and clickable report pages
- Clean dark Tailwind UI

## 1) Create Supabase project

Enable Email authentication in **Authentication → Providers**.

Run this SQL in the Supabase SQL Editor:

```sql
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  raw_text text not null
);

create table if not exists public.analysis_reports (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  result jsonb not null
);

alter table public.conversations enable row level security;
alter table public.analysis_reports enable row level security;

create policy "Users can manage their own conversations"
  on public.conversations
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own analysis reports"
  on public.analysis_reports
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## 2) Configure environment variables

Copy env template:

```bash
cp .env.example .env.local
```

Set values in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```

## 3) Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## App flow

1. Log in at `/login`.
2. Upload a `.txt` file at `/upload`.
3. Wait for analysis.
4. View report from `/dashboard` or `/conversations/:id`.
