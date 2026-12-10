import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CloseIcon, MenuIcon, SearchIcon } from "./Icons";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/season", label: "Musim" },
  { to: "/search", label: "Cari" },
  { to: "/bookmarks", label: "Daftar Tonton" },
];

export function Navbar() {
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setDrawerOpen(false);
  }

  return (
    <header className="site-header">
      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <div className="container header-inner">
        <Link to="/" className="brand-wordmark" aria-label="AniStream Beranda">
          <span className="brand-mark-bar" aria-hidden="true" />
          AniStream
        </Link>

        <nav aria-label="Navigasi utama">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    isActive ? "nav-link is-active" : "nav-link"
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <form className="header-search" role="search" onSubmit={handleSearchSubmit}>
            <label htmlFor="desktop-search" className="sr-only">
              Cari judul anime
            </label>
            <input
              id="desktop-search"
              type="search"
              className="header-search-input"
              placeholder="Cari anime..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="header-search-btn"
              aria-label="Cari anime"
            >
              <SearchIcon />
            </button>
          </form>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={drawerOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            {drawerOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-drawer"
        className={drawerOpen ? "mobile-drawer is-open" : "mobile-drawer"}
      >
        <form
          className="header-search"
          style={{ display: "flex", width: "100%" }}
          role="search"
          onSubmit={handleSearchSubmit}
        >
          <label htmlFor="mobile-search" className="sr-only">
            Cari judul anime
          </label>
          <input
            id="mobile-search"
            type="search"
            className="header-search-input"
            style={{ width: "100%" }}
            placeholder="Cari judul anime..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="header-search-btn"
            aria-label="Cari anime"
          >
            <SearchIcon />
          </button>
        </form>

        <nav aria-label="Navigasi seluler">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    isActive ? "mobile-nav-link is-active" : "mobile-nav-link"
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
