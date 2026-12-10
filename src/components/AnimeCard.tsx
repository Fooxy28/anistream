import { Link } from "react-router-dom";

interface AnimeCardProps {
  to: string;
  title: string;
  poster: string;
  badge?: string;
  metaLeft?: string;
  metaRight?: string;
}

export function AnimeCard({
  to,
  title,
  poster,
  badge,
  metaLeft,
  metaRight,
}: AnimeCardProps) {
  return (
    <Link to={to} className="anime-card">
      <div className="anime-card-media">
        <img
          src={poster}
          alt={`Poster ${title}`}
          width={240}
          height={360}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="anime-card-img"
        />
        {badge && <span className="anime-card-badge">{badge}</span>}
      </div>
      <div className="anime-card-body">
        <h3 className="anime-card-title">{title}</h3>
        {(metaLeft || metaRight) && (
          <div className="anime-card-meta">
            <span>{metaLeft || ""}</span>
            <span>{metaRight || ""}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
