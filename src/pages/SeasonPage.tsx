import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimeCard } from "../components/AnimeCard";
import { ChevronLeftIcon, ChevronRightIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingPosterGrid } from "../components/States";
import { fetchSeasonAnimes } from "../services/api";
import type {
  AnimeSeason,
  SeasonPageResult,
  SeasonSort,
} from "../types/anime";

const SEASONS: { value: AnimeSeason; label: string; months: string }[] = [
  { value: "WINTER", label: "Winter", months: "Jan-Mar" },
  { value: "SPRING", label: "Spring", months: "Apr-Jun" },
  { value: "SUMMER", label: "Summer", months: "Jul-Sep" },
  { value: "FALL", label: "Fall", months: "Okt-Des" },
];

function getDefaultSeason(): AnimeSeason {
  const month = new Date().getMonth() + 1;
  if (month <= 3) return "WINTER";
  if (month <= 6) return "SPRING";
  if (month <= 9) return "SUMMER";
  return "FALL";
}

function isValidSeason(val: string | null): val is AnimeSeason {
  return (
    val === "WINTER" ||
    val === "SPRING" ||
    val === "SUMMER" ||
    val === "FALL"
  );
}

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1999 },
  (_, idx) => CURRENT_YEAR - idx
);

export function SeasonPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSeason = searchParams.get("season")?.toUpperCase() ?? null;
  const season: AnimeSeason = isValidSeason(rawSeason)
    ? rawSeason
    : getDefaultSeason();
  const parsedYear = Number(searchParams.get("year"));
  const year =
    parsedYear >= 2000 && parsedYear <= CURRENT_YEAR + 1
      ? parsedYear
      : CURRENT_YEAR;
  const sort: SeasonSort =
    searchParams.get("sort") === "SCORE_DESC" ? "SCORE_DESC" : "POPULARITY_DESC";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [data, setData] = useState<SeasonPageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const seasonLabel =
    SEASONS.find((s) => s.value === season)?.label ?? season;

  useEffect(() => {
    document.title = `Anime ${seasonLabel} ${year} | AniStream`;
  }, [seasonLabel, year]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchSeasonAnimes(season, year, page, sort, controller.signal)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Gagal memuat katalog musim.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [season, year, page, sort, retryTick]);

  function updateParams(next: {
    season?: AnimeSeason;
    year?: number;
    sort?: SeasonSort;
    page?: number;
  }) {
    setSearchParams({
      season: next.season ?? season,
      year: String(next.year ?? year),
      sort: next.sort ?? sort,
      page: String(next.page ?? 1),
    });
    if (next.page && next.page !== page) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const items = data?.items ?? [];

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <h1 className="section-title">
            Anime Musim {seasonLabel} {year}
          </h1>
          <p className="section-subtitle">
            Pilih musim dan tahun tayang. Klik judul anime untuk langsung mencarinya di
            Otakudesu.
          </p>
        </div>
      </div>

      <div className="season-toolbar">
        <div className="day-tabs" role="tablist" aria-label="Pilih musim" style={{ marginBottom: 0 }}>
          {SEASONS.map((s) => (
            <button
              key={s.value}
              type="button"
              role="tab"
              aria-selected={s.value === season}
              className={s.value === season ? "day-tab is-active" : "day-tab"}
              onClick={() => updateParams({ season: s.value, page: 1 })}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="season-select-group">
          <label htmlFor="season-year-select" className="filter-label">
            Tahun
          </label>
          <select
            id="season-year-select"
            className="filter-select"
            value={year}
            onChange={(e) =>
              updateParams({ year: Number(e.target.value), page: 1 })
            }
          >
            {YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <label htmlFor="season-sort-select" className="filter-label">
            Urutkan
          </label>
          <select
            id="season-sort-select"
            className="filter-select"
            value={sort}
            onChange={(e) =>
              updateParams({ sort: e.target.value as SeasonSort, page: 1 })
            }
          >
            <option value="POPULARITY_DESC">Terpopuler</option>
            <option value="SCORE_DESC">Skor Tertinggi</option>
          </select>
        </div>
      </div>

      {loading && <LoadingPosterGrid count={15} />}

      {!loading && error && (
        <ErrorState
          title="Katalog musim tidak dapat dimuat"
          message={error}
          onRetry={() => setRetryTick((t) => t + 1)}
        />
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title={`Belum ada anime untuk ${seasonLabel} ${year}`}
          message="Coba pilih musim atau tahun lainnya."
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="poster-grid">
            {items.map((anime) => (
              <AnimeCard
                key={anime.id}
                to={`/search?q=${encodeURIComponent(anime.title)}`}
                title={anime.title}
                poster={anime.poster}
                badge={anime.format || undefined}
                metaLeft={anime.score ? `Skor ${anime.score}` : undefined}
                metaRight={anime.episodes ? `${anime.episodes} Ep` : undefined}
              />
            ))}
          </div>

          {(page > 1 || data?.hasNextPage) && (
            <nav className="pagination" aria-label="Navigasi halaman musim">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
              >
                <ChevronLeftIcon />
                Sebelumnya
              </button>
              <span className="pagination-status" aria-current="page">
                Halaman {data?.currentPage ?? page}
                {data?.lastPage ? ` dari ${data.lastPage}` : ""}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={!data?.hasNextPage}
                onClick={() => updateParams({ page: page + 1 })}
              >
                Berikutnya
                <ChevronRightIcon />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
