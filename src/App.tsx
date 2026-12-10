import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { EmptyState } from "./components/States";
import { AnimeDetailPage } from "./pages/AnimeDetailPage";
import { BookmarksPage } from "./pages/BookmarksPage";
import { HomePage } from "./pages/HomePage";
import { SearchPage } from "./pages/SearchPage";
import { SeasonPage } from "./pages/SeasonPage";
import { WatchPage } from "./pages/WatchPage";

function NotFoundPage() {
  return (
    <section className="container page-section">
      <h1 className="sr-only">Halaman Tidak Ditemukan</h1>
      <EmptyState
        title="Halaman tidak ditemukan"
        message="Tautan yang Anda buka tidak tersedia di AniStream."
        actionLabel="Kembali ke Beranda"
        actionTo="/"
      />
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main id="konten-utama" className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/season" element={<SeasonPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/anime/:animeId" element={<AnimeDetailPage />} />
            <Route path="/watch/:episodeId" element={<WatchPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
