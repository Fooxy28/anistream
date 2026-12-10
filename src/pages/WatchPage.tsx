import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "../components/Icons";
import { EmptyState, ErrorState } from "../components/States";
import { fetchEpisodeDetail, fetchServerUrl } from "../services/api";
import type { OtakuEpisodeDetail } from "../types/anime";
import { recordWatchHistory } from "../utils/storage";

interface WatchLocationState {
  animePoster?: string;
  animeTitle?: string;
}

export function WatchPage() {
  const { episodeId = "" } = useParams<{ episodeId: string }>();
  const location = useLocation();
  const routeState = (location.state as WatchLocationState | null) ?? null;

  const [episode, setEpisode] = useState<OtakuEpisodeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [streamUrl, setStreamUrl] = useState("");
  const [activeServerId, setActiveServerId] = useState("default");
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setServerError(null);
    setActiveServerId("default");

    fetchEpisodeDetail(episodeId, controller.signal)
      .then((data) => {
        setEpisode(data);
        setStreamUrl(data.defaultStreamingUrl || "");
        document.title = `${data.title} | AniStream`;
        setLoading(false);

        recordWatchHistory({
          episodeId,
          episodeTitle: data.title,
          animeId: data.animeId || undefined,
          animeTitle: routeState?.animeTitle || data.title,
          poster: routeState?.animePoster,
        });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Gagal memuat halaman episode.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [episodeId, retryTick, routeState?.animePoster, routeState?.animeTitle]);

  async function handleSelectServer(serverId: string) {
    if (serverId === "default") {
      setStreamUrl(episode?.defaultStreamingUrl || "");
      setActiveServerId("default");
      setServerError(null);
      return;
    }

    setServerLoading(true);
    setServerError(null);
    setActiveServerId(serverId);

    try {
      const nextUrl = await fetchServerUrl(serverId);
      if (!nextUrl) {
        throw new Error("Server tidak mengembalikan tautan pemutar video.");
      }
      setStreamUrl(nextUrl);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Mirror server gagal dimuat. Coba pilih server atau resolusi lain."
      );
    } finally {
      setServerLoading(false);
    }
  }

  if (loading) {
    return (
      <section className="container page-section" aria-busy="true">
        <div
          className="skeleton-box"
          style={{ width: "100%", aspectRatio: "16 / 9", maxHeight: 540 }}
        />
        <div
          className="skeleton-box"
          style={{ height: 32, width: "60%", marginTop: "1.25rem" }}
        />
      </section>
    );
  }

  if (error) {
    return (
      <section className="container page-section">
        <h1 className="sr-only">Pemutar Episode</h1>
        <ErrorState
          title="Episode tidak dapat dimuat"
          message={error}
          onRetry={() => setRetryTick((t) => t + 1)}
        />
      </section>
    );
  }

  if (!episode) {
    return (
      <section className="container page-section">
        <h1 className="sr-only">Pemutar Episode</h1>
        <EmptyState
          title="Episode tidak ditemukan"
          message="Episode yang Anda buka tidak tersedia."
          actionLabel="Kembali ke Beranda"
          actionTo="/"
        />
      </section>
    );
  }

  return (
    <section className="container page-section">
      <div style={{ marginBottom: "1rem" }}>
        {episode.animeId ? (
          <Link
            to={`/anime/${encodeURIComponent(episode.animeId)}`}
            className="section-link"
            style={{ paddingLeft: 0 }}
          >
            <ChevronLeftIcon />
            Kembali ke Detail Anime
          </Link>
        ) : (
          <Link to="/" className="section-link" style={{ paddingLeft: 0 }}>
            <ChevronLeftIcon />
            Kembali ke Beranda
          </Link>
        )}
        <h1 className="section-title" style={{ marginTop: "0.25rem" }}>
          {episode.title}
        </h1>
        {episode.releaseTime && (
          <p className="section-subtitle">{episode.releaseTime}</p>
        )}
      </div>

      <div className="watch-layout">
        <div>
          <div className="player-stage">
            {streamUrl ? (
              <iframe
                key={streamUrl}
                src={streamUrl}
                title={`Pemutar video ${episode.title}`}
                width={1280}
                height={720}
                className="player-iframe"
                allowFullScreen
                allow="autoplay; fullscreen; picture-in-picture"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                style={{
                  height: "100%",
                  display: "grid",
                  placeItems: "center",
                  padding: "1.5rem",
                  textAlign: "center",
                  color: "var(--text-muted)",
                }}
              >
                Pilih salah satu server dan resolusi di bawah untuk memulai pemutaran.
              </div>
            )}
          </div>

          {serverLoading && (
            <p
              role="status"
              style={{
                marginTop: "0.75rem",
                color: "var(--text-muted)",
                fontSize: "0.9rem",
              }}
            >
              Memuat tautan server...
            </p>
          )}

          {serverError && (
            <p
              role="alert"
              style={{
                marginTop: "0.75rem",
                color: "var(--accent-text)",
                fontSize: "0.9rem",
              }}
            >
              {serverError}
            </p>
          )}

          <div className="player-controls-bar">
            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              {episode.prevEpisode ? (
                <Link
                  to={`/watch/${encodeURIComponent(episode.prevEpisode.episodeId)}`}
                  state={routeState}
                  className="btn btn-secondary btn-sm"
                >
                  <ChevronLeftIcon />
                  Episode Sebelumnya
                </Link>
              ) : (
                <button type="button" className="btn btn-secondary btn-sm" disabled>
                  <ChevronLeftIcon />
                  Episode Sebelumnya
                </button>
              )}

              {episode.nextEpisode ? (
                <Link
                  to={`/watch/${encodeURIComponent(episode.nextEpisode.episodeId)}`}
                  state={routeState}
                  className="btn btn-primary btn-sm"
                >
                  Episode Selanjutnya
                  <ChevronRightIcon />
                </Link>
              ) : (
                <button type="button" className="btn btn-secondary btn-sm" disabled>
                  Episode Selanjutnya
                  <ChevronRightIcon />
                </button>
              )}
            </div>

            {streamUrl && (
              <a
                href={streamUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Buka Pemutar di Tab Baru
              </a>
            )}
          </div>

          <div className="server-panel" aria-label="Pilihan server dan resolusi">
            <div>
              <h2 className="section-title" style={{ fontSize: "1.1rem" }}>
                Pilih Server dan Resolusi
              </h2>
              <p
                style={{
                  marginTop: "0.25rem",
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                }}
              >
                Pilih resolusi 360p, 480p, atau 720p beserta mirror server yang tersedia.
              </p>
            </div>

            {episode.defaultStreamingUrl && (
              <div className="quality-group">
                <span className="quality-label">Server Utama</span>
                <div className="server-btn-row">
                  <button
                    type="button"
                    className={
                      activeServerId === "default"
                        ? "server-btn is-active"
                        : "server-btn"
                    }
                    onClick={() => handleSelectServer("default")}
                  >
                    Default Stream
                  </button>
                </div>
              </div>
            )}

            {episode.qualities.map((quality, idx) => (
              <div key={idx} className="quality-group">
                <span className="quality-label">{quality.title}</span>
                <div className="server-btn-row">
                  {quality.serverList.map((srv) => (
                    <button
                      key={srv.serverId}
                      type="button"
                      disabled={serverLoading && activeServerId === srv.serverId}
                      className={
                        activeServerId === srv.serverId
                          ? "server-btn is-active"
                          : "server-btn"
                      }
                      onClick={() => handleSelectServer(srv.serverId)}
                    >
                      {srv.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {episode.downloads.length > 0 && (
            <div className="server-panel" aria-label="Tautan unduh episode">
              <h2 className="section-title" style={{ fontSize: "1.1rem" }}>
                Unduh Episode
              </h2>
              <div className="download-grid">
                {episode.downloads.map((q, idx) => (
                  <div key={idx} className="download-row">
                    <span className="download-quality">
                      {q.title} {q.size ? `(${q.size})` : ""}
                    </span>
                    {q.urls.map((link, lIdx) => (
                      <a
                        key={lIdx}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="download-link"
                      >
                        {link.title}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="watch-sidebar" aria-label="Daftar episode lainnya">
          <h2 className="section-title" style={{ fontSize: "1.05rem" }}>
            Daftar Episode ({episode.episodeList.length})
          </h2>
          {episode.episodeList.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Daftar episode lain tidak tersedia.
            </p>
          ) : (
            <div className="watch-sidebar-list">
              {episode.episodeList.map((ep) => {
                const isCurrent = ep.episodeId === episodeId;
                return (
                  <Link
                    key={ep.episodeId}
                    to={`/watch/${encodeURIComponent(ep.episodeId)}`}
                    state={routeState}
                    aria-current={isCurrent ? "page" : undefined}
                    className={
                      isCurrent ? "episode-card is-current" : "episode-card"
                    }
                  >
                    <span>{ep.title}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
