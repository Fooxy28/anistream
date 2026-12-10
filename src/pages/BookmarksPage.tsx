import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/States";
import type { SavedBookmark, WatchHistoryItem } from "../types/anime";
import {
  clearWatchHistory,
  getBookmarks,
  getWatchHistory,
  removeBookmark,
} from "../utils/storage";

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);

  useEffect(() => {
    document.title = "Daftar Tonton & Riwayat | AniStream";
    setBookmarks(getBookmarks());
    setHistory(getWatchHistory());
  }, []);

  function handleRemoveBookmark(animeId: string) {
    setBookmarks(removeBookmark(animeId));
  }

  function handleClearHistory() {
    clearWatchHistory();
    setHistory([]);
  }

  return (
    <>
      <section className="container page-section">
        <div className="section-header">
          <div>
            <h1 className="section-title">Daftar Tonton</h1>
            <p className="section-subtitle">
              Anime yang Anda simpan tersimpan langsung di peramban ini.
            </p>
          </div>
        </div>

        {bookmarks.length === 0 ? (
          <EmptyState
            title="Daftar tonton masih kosong"
            message="Buka halaman anime mana saja lalu klik Simpan ke Daftar Tonton agar mudah ditemukan kembali."
            actionLabel="Cari Anime"
            actionTo="/search"
          />
        ) : (
          <div className="poster-grid">
            {bookmarks.map((item) => (
              <div key={item.animeId} className="anime-card">
                <Link
                  to={`/anime/${encodeURIComponent(item.animeId)}`}
                  className="anime-card-media"
                >
                  <img
                    src={item.poster}
                    alt={`Poster ${item.title}`}
                    width={240}
                    height={360}
                    loading="lazy"
                    className="anime-card-img"
                  />
                  {item.status && (
                    <span className="anime-card-badge">{item.status}</span>
                  )}
                </Link>
                <div className="anime-card-body">
                  <Link
                    to={`/anime/${encodeURIComponent(item.animeId)}`}
                    className="anime-card-title"
                  >
                    {item.title}
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: "auto", width: "100%" }}
                    onClick={() => handleRemoveBookmark(item.animeId)}
                  >
                    Hapus dari Daftar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="page-section" aria-labelledby="heading-riwayat">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="heading-riwayat" className="section-title">
                Riwayat Tontonan
              </h2>
              <p className="section-subtitle">
                Episode yang baru saja Anda putar.
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleClearHistory}
              >
                Bersihkan Riwayat
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat tontonan"
              message="Mulai putar salah satu episode anime untuk mencatat progres tontonan Anda."
              actionLabel="Buka Beranda"
              actionTo="/"
            />
          ) : (
            <div className="history-grid">
              {history.map((entry) => (
                <Link
                  key={entry.episodeId}
                  to={`/watch/${encodeURIComponent(entry.episodeId)}`}
                  className="history-card"
                >
                  {entry.poster && (
                    <img
                      src={entry.poster}
                      alt={`Poster ${entry.animeTitle}`}
                      width={50}
                      height={70}
                      loading="lazy"
                      className="history-thumb"
                    />
                  )}
                  <div className="reel-text">
                    <span className="reel-title">{entry.animeTitle}</span>
                    <span className="reel-sub">{entry.episodeTitle}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
