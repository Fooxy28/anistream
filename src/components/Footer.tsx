import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand-wordmark">
            <span className="brand-mark-bar" aria-hidden="true" />
            AniStream
          </Link>
          <p className="footer-note">
            Pemutar streaming anime pribadi yang ditenagai oleh{" "}
            <a
              href="https://www.sankavollerei.web.id/anime/"
              target="_blank"
              rel="noreferrer"
              style={{ color: "var(--accent-text)", textDecoration: "underline" }}
            >
              Sanka Vollerei Otakudesu API
            </a>
            .
          </p>
        </div>

        <nav className="footer-nav" aria-label="Tautan bawah">
          <Link to="/" className="footer-link">
            Beranda
          </Link>
          <Link to="/season" className="footer-link">
            Filter Musim
          </Link>
          <Link to="/search" className="footer-link">
            Cari Anime
          </Link>
          <Link to="/bookmarks" className="footer-link">
            Daftar Tonton
          </Link>
        </nav>
      </div>
    </footer>
  );
}
