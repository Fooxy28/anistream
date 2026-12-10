import { Link } from "react-router-dom";

export function LoadingPosterGrid({ count = 10 }: { count?: number }) {
  return (
    <div className="poster-grid" aria-busy="true" aria-label="Memuat daftar anime">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="anime-card">
          <div className="anime-card-media skeleton-box" />
          <div className="anime-card-body">
            <div className="skeleton-box" style={{ height: 18, width: "85%" }} />
            <div className="skeleton-box" style={{ height: 14, width: "55%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  title = "Gagal memuat data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-panel" role="alert">
      <h2 className="state-title">{title}</h2>
      <p className="state-message">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Muat Ulang Data
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  actionTo,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="state-panel">
      <h2 className="state-title">{title}</h2>
      <p className="state-message">{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-secondary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
