import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimeCard } from "../components/AnimeCard";
import { ChevronRightIcon, SearchIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingPosterGrid } from "../components/States";
import { fetchHome } from "../services/api";
import type { OtakuHomeData, WatchHistoryItem } from "../types/anime";
import { getWatchHistory } from "../utils/storage";

export function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [home, setHome] = useState<OtakuHomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);

  useEffect(() => {
    document.title = "AniStream | Streaming Anime Pribadi";
    setHistory(getWatchHistory());
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchHome(controller.signal)
      .then((data) => {
        setHome(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan saat memuat beranda."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [retryTick]);

  function handleHeroSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  const ongoing = home?.ongoing ?? [];
  const completed = home?.completed ?? [];

  return (
    <>
      <section className="hero-stage" aria-label="Pencarian cepat anime">
        <div className="container">
          <div className="hero-copy" style={{ maxWidth: 680 }}>
            <h1 className="hero-title" style={{ maxWidth: "none" }}>
              Cari dan tonton anime pilihan Anda
            </h1>
            <p className="hero-desc">
              Ketik judul anime untuk mencari, atau pilih anime sedang tayang dan tamat
              di bawah dengan pilihan resolusi 360p, 480p, dan 720p.
            </p>

            <form
              onSubmit={handleHeroSearch}
              role="search"
              style={{
                display: "flex",
                gap: "0.65rem",
                flexWrap: "wrap",
                marginTop: "1.4rem",
              }}
            >
              <label htmlFor="home-search-input" className="sr-only">
                Cari judul anime
              </label>
              <input
                id="home-search-input"
                type="search"
                className="episode-filter-input"
                style={{ flex: 1, minWidth: 230 }}
                placeholder="Cari judul anime (contoh: One Piece, Frieren, Naruto)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <SearchIcon />
                Cari Anime
              </button>
            </form>
          </div>
        </div>
      </section>

      {history.length > 0 && (
        <section className="page-section" aria-labelledby="heading-lanjut">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 id="heading-lanjut" className="section-title">
                  Lanjut Tonton
                </h2>
                <p className="section-subtitle">
                  Episode terakhir yang Anda putar di peramban ini.
                </p>
              </div>
              <Link to="/bookmarks" className="section-link">
                Semua Riwayat
                <ChevronRightIcon />
              </Link>
            </div>

            <div className="history-grid">
              {history.slice(0, 4).map((entry) => (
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
                      referrerPolicy="no-referrer"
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
          </div>
        </section>
      )}

      <section className="page-section" aria-labelledby="heading-ongoing">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="heading-ongoing" className="section-title">
                Sedang Tayang
              </h2>
              <p className="section-subtitle">
                Pembaruan episode mingguan terbaru subtitle Indonesia.
              </p>
            </div>
          </div>

          {loading && <LoadingPosterGrid count={10} />}

          {!loading && error && (
            <ErrorState
              title="Beranda tidak dapat dimuat"
              message={error}
              onRetry={() => setRetryTick((t) => t + 1)}
            />
          )}

          {!loading && !error && ongoing.length === 0 && (
            <EmptyState
              title="Belum ada anime sedang tayang"
              message="Gunakan kolom pencarian di atas untuk menemukan anime yang ingin Anda tonton."
            />
          )}

          {!loading && !error && ongoing.length > 0 && (
            <div className="poster-grid">
              {ongoing.slice(0, 15).map((anime) => (
                <AnimeCard
                  key={anime.animeId}
                  to={`/anime/${encodeURIComponent(anime.animeId)}`}
                  title={anime.title}
                  poster={anime.poster}
                  badge={anime.episodes ? `Ep ${anime.episodes}` : "Ongoing"}
                  metaLeft={anime.releaseDay}
                  metaRight={anime.latestReleaseDate}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {!loading && !error && completed.length > 0 && (
        <section className="page-section" aria-labelledby="heading-completed">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 id="heading-completed" className="section-title">
                  Anime Tamat Pilihan
                </h2>
                <p className="section-subtitle">
                  Seri yang sudah lengkap dan siap ditonton maraton.
                </p>
              </div>
            </div>

            <div className="editorial-list">
              {completed.slice(0, 10).map((anime) => (
                <Link
                  key={anime.animeId}
                  to={`/anime/${encodeURIComponent(anime.animeId)}`}
                  className="editorial-row"
                >
                  <img
                    src={anime.poster}
                    alt={`Poster ${anime.title}`}
                    width={84}
                    height={118}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="editorial-thumb"
                  />
                  <div className="editorial-info">
                    <h3 className="editorial-title">{anime.title}</h3>
                    <div className="editorial-meta">
                      {anime.episodes && (
                        <span className="meta-tag">{anime.episodes} Episode</span>
                      )}
                      {anime.score && (
                        <span className="meta-tag">Skor {anime.score}</span>
                      )}
                      {anime.lastReleaseDate && (
                        <span className="meta-tag">Tamat {anime.lastReleaseDate}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
