import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, SearchResult } from "../api/client";

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (query.trim().length < 1) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      api
        .search(query.trim())
        .then((r) => {
          setResults(r.slice(0, 8));
          setOpen(true);
          setActive(0);
        })
        .catch(() => setResults([]));
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (symbol: string) => {
    setOpen(false);
    setQuery("");
    navigate(`/stock/${symbol}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) {
      if (e.key === "Enter" && query.trim()) go(query.trim().toUpperCase());
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active].symbol);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className={`relative ${compact ? "w-full max-w-md" : "w-full max-w-xl"}`}>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-ink-800 px-4 py-2.5 focus-within:border-brand-500/60">
        <svg className="h-4 w-4 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.45 4.39l3.08 3.08a1 1 0 01-1.42 1.42l-3.08-3.08A7 7 0 012 9z" clipRule="evenodd" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search a ticker or company (e.g. AAPL, Microsoft)…"
          className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-ink-800 shadow-2xl shadow-black/40">
          {results.map((r, i) => (
            <li key={`${r.symbol}-${i}`}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.symbol)}
                data-active={i === active}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm data-[active=true]:bg-white/5"
              >
                <span className="flex items-center gap-3">
                  <span className="font-semibold text-slate-100">{r.symbol}</span>
                  <span className="truncate text-slate-400">{r.name}</span>
                </span>
                <span className="text-xs text-slate-500">{r.exchange}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
