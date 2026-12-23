# HABZ GAMES

Versi terpecah dari `catur 3d habz_5.html` untuk di-push ke GitHub dan di-deploy ke Vercel.

## Struktur
- `index.html` — Kerangka UI & CDN
- `styles.css` — Styling papan & komik
- `js/pieces.js` — Generator SVG bidak komik
- `js/app.js` — Logika game, mesin Dambas/Checkers, AI, Firebase & UI
- `vercel.json` — Konfigurasi dasar Vercel

## Deploy ke Vercel
1. Push isi folder ini ke repo GitHub.
2. Import di Vercel → Framework Preset: **Other** → Deploy.
3. Tambahkan domain `*.vercel.app` ke **Firebase Console → Authentication → Settings → Authorized domains**.
