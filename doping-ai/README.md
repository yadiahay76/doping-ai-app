# DopingAI — Sport Integrity Intelligence

Asisten AI untuk edukasi dan pencegahan doping dalam olahraga, dibangun dengan Next.js + Anthropic Claude.

## Cara Menjalankan Lokal

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Buat file `.env.local`**
   ```bash
   cp .env.local.example .env.local
   ```
   Lalu isi `ANTHROPIC_API_KEY` dengan API key dari https://console.anthropic.com

3. **Jalankan development server**
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000

---

## Deploy ke Vercel (Gratis)

### Langkah 1 — Upload ke GitHub
1. Buat repo baru di https://github.com/new
2. Di folder project, jalankan:
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git remote add origin https://github.com/USERNAME/doping-ai.git
   git push -u origin main
   ```

### Langkah 2 — Deploy di Vercel
1. Buka https://vercel.com dan login (bisa pakai akun GitHub)
2. Klik **"Add New Project"**
3. Pilih repo `doping-ai` dari GitHub
4. Klik **"Deploy"** — Vercel otomatis mendeteksi Next.js

### Langkah 3 — Tambahkan API Key
1. Di dashboard Vercel, buka project kamu
2. Pergi ke **Settings → Environment Variables**
3. Tambahkan:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-xxxxxxxx` (API key kamu)
4. Klik **Save**, lalu **Redeploy**

Selesai! Website kamu live di `https://nama-project.vercel.app` 🎉

---

## Struktur Project

```
doping-ai/
├── pages/
│   ├── index.js          # Halaman utama
│   ├── _app.js           # App wrapper
│   └── api/
│       └── chat.js       # Backend API (menyimpan API key dengan aman)
├── components/
│   └── DopingAI.jsx      # Komponen utama UI
├── styles/
│   └── globals.css       # Styling global
├── .env.local.example    # Template environment variable
└── package.json
```

## Teknologi
- **Next.js 14** — Framework React
- **Anthropic Claude** — AI model (claude-sonnet-4)
- **Streaming API** — Respons real-time kata per kata
- **Vercel** — Hosting gratis
