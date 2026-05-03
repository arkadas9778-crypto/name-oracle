# ✦ Name Oracle

A mystical name insights app — enter any name and discover its origin, acrostic poem, and fascinating facts, powered by Claude AI.

## What it does
- **Acrostic poem** — one positive word per letter of your name, with meaning
- **Origin & meaning** — the name's linguistic history and traditional significance
- **Fascinating insights** — 3 unique, uplifting facts about your name

---

## Deploy to Vercel in 3 steps

### 1. Push to GitHub
Create a new GitHub repository and push these files to it.

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/name-oracle.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Vercel will auto-detect the project — click **Deploy**

### 3. Add your Anthropic API key
1. In your Vercel project dashboard, go to **Settings → Environment Variables**
2. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your key from [console.anthropic.com](https://console.anthropic.com)
3. Click **Save**, then **Redeploy** the project

That's it — your Name Oracle is live! 🎉

---

## Project structure

```
name-oracle/
├── index.html        ← Beautiful frontend (stars, animations, input + results)
├── api/
│   └── insights.js   ← Vercel serverless function → calls Claude API
├── vercel.json       ← Routing config
└── README.md
```

## Local development

```bash
npm install -g vercel
vercel dev
```

Set `ANTHROPIC_API_KEY` in a `.env.local` file for local testing.
