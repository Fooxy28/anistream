import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimeCard } from "../components/AnimeCard";
import { BookmarkIcon, ChevronRightIcon, PlayIcon } from "../components/Icons";
import { EmptyState, ErrorState } from "../components/States";
import { fetchAnimeDetail } from "../services/api";
import type { OtakuAnimeDetail } from "../types/anime";
import { isBookmarked, toggleBookmark } from "../utils/storage";

export function AnimeDetailPage() {
  const { animeId = "" } = useParams<{ animeId: string }>();

  const [details, setDetails] = useState<OtakuAnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [saved, setSaved] = useState(false);
  const [episodeFilter, setEpisodeFilter] = useState("");
  const [oldestFirst, setOldestFirst] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setEpisodeFilter("");

    fetchAnimeDetail(animeId, controller.signal)
      .then((data) => {
        setDetails(data);
        setSaved(isBookmarked(animeId));
        document.title = `${data.title} | AniStream`;
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Gagal memuat detail anime.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [animeId, retryTick]);

  const filteredEpisodes = useMemo(() => {
    const base = details?.episodeList ?? [];
    const ordered = oldestFirst ? [...base].reverse() : base;
    const q = episodeFilter.trim().toLowerCase();
    if (!q) return ordered;
    return ordered.filter((ep) => ep.title.toLowerCase().includes(q));
  }, [details, episodeFilter, oldestFirst]);

  function handleBookmarkToggle() {
    if (!details) return;
    const next = toggleBookmark({
      animeId,
      title: details.title,
      poster: details.poster,
      status: details.status,
    });
    setSaved(next);
  }

  if (loading) {
    return (
      <section className="container page-section" aria-busy="true">
        <div className="detail-hero">
          <div
            className="skeleton-box"
            style={{ aspectRatio: "2 / 3", width: "100%" }}
          />
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="skeleton-box" style={{ height: 40, width: "70%" }} />
            <div className="skeleton-box" style={{ height: 120, width: "100%" }} />
            <div className="skeleton-box" style={{ height: 90, width: "90%" }} />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container page-section">
        <h1 className="sr-only">Detail Anime</h1>
        <ErrorState
          title="Detail anime tidak dapat dimuat"
          message={error}
          onRetry={() => setRetryTick((t) => t + 1)}
        />
      </section>
    );
  }

  if (!details) {
    return (
      <section className="container page-section">
        <h1 className="sr-only">Detail Anime</h1>
        <EmptyState
          title="Anime tidak ditemukan"
          message="Judul yang Anda buka tidak tersedia atau ID anime tidak valid."
          actionLabel="Kembali ke Beranda"
          actionTo="/"
        />
      </section>
    );
  }

  const latestEpisode = details.episodeList[0] ?? null;
  const firstEpisode =
    details.episodeList.length > 0
      ? details.episodeList[details.episodeList.length - 1]
      : null;

  const watchState = {
    animePoster: details.poster,
    animeTitle: details.title,
  };

  const specs = [
    { label: "Status", value: details.status },
    { label: "Skor", value: details.score },
    { label: "Tipe", value: details.type },
    { label: "Total Episode", value: details.episodes },
    { label: "Durasi", value: details.duration },
    { label: "Studio", value: details.studios },
    { label: "Tanggal Rilis", value: details.aired },
  ].filter((spec) => spec.value && spec.value.trim() !== "");

  return (
    <>
      <section className="container page-section">
        <div className="detail-hero">
          <img
            src={details.poster}
            alt={`Poster ${details.title}`}
            width={260}
            height={390}
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="detail-poster"
          />

          <div>
            <h1 className="hero-title" style={{ maxWidth: "none" }}>
              {details.title}
            </h1>
            {details.japanese && (
              <p className="detail-japanese">{details.japanese}</p>
            )}

            <div className="hero-actions">
              {firstEpisode && (
                <Link
                  to={`/watch/${encodeURIComponent(firstEpisode.episodeId)}`}
                  state={watchState}
                  className="btn btn-primary"
                >
                  <PlayIcon />
                  Mulai Nonton
                </Link>
              )}
              {latestEpisode &&
                latestEpisode.episodeId !== firstEpisode?.episodeId && (
                  <Link
                    to={`/watch/${encodeURIComponent(latestEpisode.episodeId)}`}
                    state={watchState}
                    className="btn btn-secondary"
                  >
                    Episode Terbaru
                  </Link>
                )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleBookmarkToggle}
              >
                <BookmarkIcon filled={saved} />
                {saved ? "Tersimpan" : "Simpan ke Daftar Tonton"}
              </button>
            </div>

            {specs.length > 0 && (
              <dl className="detail-specs">
                {specs.map((spec) => (
                  <div key={spec.label} className="spec-item">
                    <dt className="spec-label">{spec.label}</dt>
                    <dd className="spec-value" style={{ margin: 0 }}>
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {details.genreList.length > 0 && (
              <div className="detail-genres" aria-label="Genre anime">
                {details.genreList.map((genre) => (
                  <span key={genre.genreId || genre.title} className="meta-tag">
                    {genre.title}
                  </span>
                ))}
              </div>
            )}

            {details.synopsis.length > 0 && (
              <div className="detail-synopsis">
                {details.synopsis.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="heading-episode-list">
        <div className="container">
          <div className="episode-toolbar">
            <h2 id="heading-episode-list" className="section-title">
              Daftar Episode ({details.episodeList.length})
            </h2>
            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              <label htmlFor="episode-filter" className="sr-only">
                Filter daftar episode
              </label>
              <input
                id="episode-filter"
                type="search"
                className="episode-filter-input"
                placeholder="Cari nomor episode..."
                value={episodeFilter}
                onChange={(e) => setEpisodeFilter(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setOldestFirst((prev) => !prev)}
              >
                Urutan: {oldestFirst ? "Terlama dulu" : "Terbaru dulu"}
              </button>
            </div>
          </div>

          {filteredEpisodes.length === 0 ? (
            <EmptyState
              title="Episode tidak ditemukan"
              message="Tidak ada episode yang cocok dengan kata kunci pencarian Anda."
            />
          ) : (
            <div className="episode-list">
              {filteredEpisodes.map((ep) => (
                <Link
                  key={ep.episodeId}
                  to={`/watch/${encodeURIComponent(ep.episodeId)}`}
                  state={watchState}
                  className="episode-card"
                >
                  <span>{ep.title}</span>
                  <ChevronRightIcon />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {details.recommendedAnimeList.length > 0 && (
        <section className="page-section" aria-labelledby="heading-rekomendasi">
          <div className="container">
            <div className="section-header">
              <h2 id="heading-rekomendasi" className="section-title">
                Rekomendasi Serupa
              </h2>
            </div>
            <div className="poster-grid">
              {details.recommendedAnimeList.map((rec) => (
                <AnimeCard
                  key={rec.animeId}
                  to={`/anime/${encodeURIComponent(rec.animeId)}`}
                  title={rec.title}
                  poster={rec.poster}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
