# SCORE — موقع المستخدمين | Users site (MuRex)

موقع بطولات الفيوم للاعبين: بلياردو وبلايستيشن فقط. هذا الريبو خاص **بموقع المستخدمين فقط** — الأدمن في ريبو لوحده: `mafia707025/score-admin`.

## Live site
https://mafia707025.github.io/score/

## Stack
Vite + React 19 + TypeScript + Tailwind CSS 4 + Supabase (JS client v2).

## Supabase project
- Project: `score` — URL: `https://uelswcyubvftqshewqyo.supabase.co`
- Tables used: `tournaments`, `registrations`, `matches`, `hall_of_fame` (read + Realtime)
- Auth: Supabase Auth (email + password) for user accounts. New sign-ups get a `user_profiles` row automatically (trigger `on_auth_user_created_murex`).
- The anon key is a **public** client key (safe to ship in the bundle); it lives in `.env` as `VITE_SUPABASE_ANON_KEY` and in the deploy workflow. Never put the `service_role` key here.

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # outputs dist/
npm run lint     # tsc --noEmit
```

## Deploy
Push to `main` → GitHub Actions builds and deploys to GitHub Pages automatically (see `.github/workflows/deploy.yml`). No manual upload needed.

## Rules (do not break)
- بلياردو وبلايستيشن فقط — **لا كرة قدم** نهائيًا (لا نصوص، لا أيقونات، لا بيانات تجريبية).
- التصميم الموحّد: خلفية فاتحة `#F6F8FB`، نص `#0F172A`، كروت بيضاء، ذهبي `#F5B041`، مع زر تبديل الوضع الليلي/النهاري (يُحفظ في `localStorage` بمفتاح `score-theme`).
- لا شريط تنقّل سفلي (MobileBottomNav محذوف).
- كل البيانات حقيقية من Supabase — لا نصوص عشوائية أو وهمية.
- الدفع: فودافون كاش `01060291032` — واتساب: `01060291032`.
- العلامة التجارية: **MuRex** فقط، ولا سطر "تمت البرمجة من خلال..." في أي مكان.
- البطولة الحالية: بطولة سكور الكبرى للبلياردو — 10 ديسمبر 2026، 6 مساءً، اشتراك 100 جنيه، جائزة 5000 جنيه، 64 لاعبًا.

## Who owns what
- **هذا الريبو (score): موقع المستخدمين فقط** — يعمل عليه أداة واحدة.
- **ريبو score-admin: لوحة الإدارة فقط** — يعمل عليه أداة أخرى.
- لا تعدّل الريبو الآخر. البيانات المشتركة في Supabase فقط.
