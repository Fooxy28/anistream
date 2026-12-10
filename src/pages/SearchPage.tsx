import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimeCard } from "../components/AnimeCard";
import { SearchIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingPosterGrid } from "../components/States";
import { fetchSearch } from "../services/api";
import type { OtakuSearchItem } from "../types/anime";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = (searchParams.get("q") || "").trim();

  const [inputValue, setInputValue] = useState(activeQuery);
  const [results, setResults] = useState<OtakuSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setInputValue(activeQuery);
    document.title = activeQuery
      ? `Cari "${activeQuery}" | AniStream`
      : "Cari Anime | AniStream";
  }, [activeQuery]);

  useEffect(() => {
    if (!activeQuery) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchSearch(activeQuery, controller.signal)
      .then((list) => {
        setResults(list);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Pencarian gagal dijalankan.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [activeQuery, retryTick]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setSearchParams({ q: trimmed });
  }

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <h1 className="section-title">
            {activeQuery ? `Hasil Pencarian: "${activeQuery}"` : "Cari Anime"}
          </h1>
          <p className="section-subtitle">
            Ketik judul anime dalam huruf romaji atau Inggris.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        role="search"
        style={{
          display: "flex",
          gap: "0.65rem",
          flexWrap: "wrap",
          marginBottom: "2rem",
          maxWidth: 560,
        }}
      >
        <label htmlFor="page-search-input" className="sr-only">
          Kata kunci pencarian anime
        </label>
        <input
          id="page-search-input"
          type="search"
          className="episode-filter-input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Contoh: One Piece, Naruto, Frieren..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <SearchIcon />
          Cari Judul
        </button>
      </form>

      {!activeQuery && (
        <EmptyState
          title="Masukkan judul anime"
          message="Ketik kata kunci di kotak pencarian di atas untuk mulai mencari."
          actionLabel="Kembali ke Beranda"
          actionTo="/"
        />
      )}

      {activeQuery && loading && <LoadingPosterGrid count={10} />}

      {activeQuery && !loading && error && (
        <ErrorState
          title="Pencarian terhenti"
          message={error}
          onRetry={() => setRetryTick((t) => t + 1)}
        />
      )}

      {activeQuery && !loading && !error && results.length === 0 && (
        <EmptyState
          title={`Tidak ada hasil untuk "${activeQuery}"`}
          message="Periksa ejaan judul atau coba gunakan kata kunci yang lebih singkat."
          actionLabel="Kembali ke Beranda"
          actionTo="/"
        />
      )}

      {activeQuery && !loading && !error && results.length > 0 && (
        <div className="poster-grid">
          {results.map((anime) => (
            <AnimeCard
              key={anime.animeId}
              to={`/anime/${encodeURIComponent(anime.animeId)}`}
              title={anime.title}
              poster={anime.poster}
              badge={anime.status || undefined}
              metaLeft={anime.score ? `Skor ${anime.score}` : undefined}
              metaRight={anime.genreList?.[0]?.title}
            />
          ))}
        </div>
      )}
    </section>
  );
}
