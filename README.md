# AniStream

Website streaming anime pribadi yang simpel, minimalis, dan ringan. Dibangun dengan React, TypeScript, dan Vite, serta terhubung langsung ke **Sanka Vollerei Otakudesu API** (`https://www.sankavollerei.web.id/anime`) tanpa memerlukan server backend lokal.

## Fitur Inti

- **Cari Anime** (`/` & `/search`): Pencarian cepat yang hanya menampilkan halaman seri anime lengkap dengan poster, status, dan skor (tanpa episode satuan atau batch).
- **Sedang Tayang & Tamat Pilihan** (`/`): Daftar rilisan terbaru dan anime tamat di beranda.
- **Detail Anime** (`/anime/:animeId`): Poster, skor, studio, sinopsis, rekomendasi serupa, dan daftar episode dengan filter nomor episode.
- **Pemutar Streaming Multi-Resolusi** (`/watch/:episodeId`):
  - Pemutar 16:9 dengan `Default Stream` serta pilihan resolusi **360p, 480p, dan 720p** beserta mirror server (`filedon`, `vidhide`, `mega`, dll.).
  - Navigasi Episode Sebelumnya/Selanjutnya, daftar episode di panel samping, dan tautan unduh per resolusi.
- **Daftar Tonton & Lanjut Tonton** (`/bookmarks`): Tersimpan lokal di peramban (`localStorage`).

## Struktur Proyek

```text
.
├── index.html          # Entry HTML & font
├── package.json        # Dependensi dan skrip npm
├── vite.config.ts      # Konfigurasi Vite
├── .env.example        # Contoh override URL API
├── public/             # Aset statis
└── src/
    ├── components/     # Navbar, Footer, AnimeCard, Icons, States
    ├── pages/          # HomePage, SearchPage, AnimeDetailPage, WatchPage, BookmarksPage
    ├── services/       # Klien Otakudesu API (api.ts) dengan cache 5 menit
    ├── styles/         # tokens.css & global.css
    ├── types/          # Tipe TypeScript (anime.ts)
    ├── utils/          # Penyimpanan lokal (storage.ts)
    ├── App.tsx         # Routing utama (5 halaman inti)
    └── main.tsx        # Entry point React
```

## Cara Menjalankan

```powershell
# 1. Install dependensi (cukup sekali di awal)
npm install

# 2. Jalankan mode development
npm run dev
```

Buka browser di `http://localhost:5173`.

Untuk build produksi:
```powershell
npm run build
npm run preview
```
