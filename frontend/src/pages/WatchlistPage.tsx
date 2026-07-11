import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, Overview } from "../api/client";
import { Spinner } from "../components/States";
import { useWatchlist } from "../hooks/useWatchlist";
import { changeColor, formatCompact, formatCurrency, formatPercentRaw } from "../lib/format";

interface Loaded {
  symbol: string;
  overview: Overview | null;
}

export default function WatchlistPage() {
  const { symbols, toggle } = useWatchlist();
  const [rows, setRows] = useState<Loaded[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all(
      symbols.map(async (symbol) => {
        try {
          const overview = await api.overview(symbol);
          return { symbol, overview };
        } catch {
          return { symbol, overview: null };
        }
      })
    ).then((res) => {
      if (!cancelled) {
        setRows(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [symbols]);

  if (symbols.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-100">Your watchlist is empty</h1>
        <p className="mt-2 text-slate-400">
          Search a stock and tap <span className="text-brand-400">☆ Watch</span> to track it here.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-ink-900"
        >
          Find stocks
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-100">Watchlist</h1>
      {loading ? (
        <Spinner label="Loading watchlist…" />
      ) : (
        <div className="card overflow-x-auto scroll-slim p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-xs text-slate-500">
                <th className="px-4 py-3 text-left font-medium">Symbol</th>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">Change</th>
                <th className="px-4 py-3 text-right font-medium">Market Cap</th>
                <th className="px-4 py-3 text-right font-medium">P/E</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ symbol, overview }) => {
                const q = overview?.quote;
                const p = overview?.profile;
                return (
                  <tr key={symbol} className="border-t border-white/5 hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link to={`/stock/${symbol}`} className="font-semibold text-slate-100 hover:text-brand-400">
                        {symbol}
                      </Link>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-slate-400">
                      {p?.companyName || "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-100">
                      {q?.price != null ? formatCurrency(q.price, p?.currency || "USD") : "—"}
                    </td>
                    <td className={`px-4 py-3 text-right tabular-nums ${changeColor(q?.changesPercentage)}`}>
                      {q?.changesPercentage != null
                        ? `${q.changesPercentage >= 0 ? "+" : ""}${formatPercentRaw(q.changesPercentage)}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-300">
                      {formatCompact(p?.mktCap ?? q?.marketCap)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-300">
                      {q?.pe != null ? q.pe.toFixed(2) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggle(symbol)}
                        className="text-slate-500 hover:text-rose-400"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
