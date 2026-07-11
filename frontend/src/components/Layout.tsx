import { Link, useLocation } from "react-router-dom";
import SearchBar from "./SearchBar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/5 bg-ink-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-sm font-black text-ink-900">
              F
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-100">FinScope</span>
          </Link>
          {!isHome && (
            <div className="flex-1">
              <SearchBar compact />
            </div>
          )}
          <nav className="ml-auto hidden gap-4 text-sm text-slate-400 sm:flex">
            <Link to="/" className="hover:text-slate-100">
              Home
            </Link>
            <Link to="/watchlist" className="hover:text-slate-100">
              Watchlist
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-slate-600">
        Data by Financial Modeling Prep · For educational use only, not investment advice.
      </footer>
    </div>
  );
}
