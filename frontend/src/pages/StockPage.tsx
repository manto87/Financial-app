import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { ErrorBox, Spinner } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { useWatchlist } from "../hooks/useWatchlist";
import { changeColor, formatCompact, formatCurrency, formatPercentRaw } from "../lib/format";
import OverviewTab from "./tabs/OverviewTab";
import FinancialsTab from "./tabs/FinancialsTab";
import DividendsTab from "./tabs/DividendsTab";
import ValuationTab from "./tabs/ValuationTab";

const TABS = ["Overview", "Financials", "Valuation", "Dividends"] as const;
type Tab = (typeof TABS)[number];

export default function StockPage() {
  const { symbol = "" } = useParams();
  const sym = symbol.toUpperCase();
  const [tab, setTab] = useState<Tab>("Overview");
  const { has, toggle } = useWatchlist();

  const { data, loading, error } = useAsync(() => api.overview(sym), [sym]);

  if (loading) return <Spinner label={`Loading ${sym}…`} />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <ErrorBox message="No data available." />;

  const { profile, quote } = data;
  const price = quote?.price ?? profile?.price;
  const changePct = quote?.changesPercentage;
  const currency = profile?.currency || "USD";

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {profile?.image && (
            <img
              src={profile.image}
              alt=""
              className="h-14 w-14 rounded-xl bg-white/5 object-contain p-1.5"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-100">{profile?.companyName || sym}</h1>
              <span className="rounded bg-white/5 px-2 py-0.5 text-xs font-semibold text-slate-300">
                {sym}
              </span>
            </div>
            <div className="mt-0.5 text-sm text-slate-400">
              {profile?.exchangeShortName} · {profile?.sector || "—"}
              {profile?.industry ? ` · ${profile.industry}` : ""}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-slate-100">
              {formatCurrency(price, currency)}
            </div>
            {changePct !== undefined && changePct !== null && (
              <div className={`text-sm font-medium ${changeColor(changePct)}`}>
                {changePct >= 0 ? "▲" : "▼"} {formatPercentRaw(Math.abs(changePct))} today
              </div>
            )}
          </div>
          <button
            onClick={() => toggle(sym)}
            title={has(sym) ? "Remove from watchlist" : "Add to watchlist"}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              has(sym)
                ? "border-brand-500/50 bg-brand-500/15 text-brand-400"
                : "border-white/10 text-slate-300 hover:border-white/20"
            }`}
          >
            {has(sym) ? "★ Watching" : "☆ Watch"}
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <MiniStat label="Market Cap" value={formatCompact(profile?.mktCap ?? quote?.marketCap)} />
        <MiniStat label="P/E" value={quote?.pe != null ? quote.pe.toFixed(2) : "—"} />
        <MiniStat label="EPS" value={quote?.eps != null ? formatCurrency(quote.eps, currency) : "—"} />
        <MiniStat label="52W High" value={formatCurrency(quote?.yearHigh, currency)} />
        <MiniStat label="52W Low" value={formatCurrency(quote?.yearLow, currency)} />
        <MiniStat label="Volume" value={formatCompact(quote?.volume)} />
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 border-b border-white/5 pb-2">
        {TABS.map((t) => (
          <button key={t} className="tab-btn" data-active={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "Overview" && <OverviewTab symbol={sym} overview={data} />}
        {tab === "Financials" && <FinancialsTab symbol={sym} />}
        {tab === "Valuation" && <ValuationTab symbol={sym} />}
        {tab === "Dividends" && <DividendsTab symbol={sym} />}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-ink-800/60 px-3 py-2">
      <div className="stat-label">{label}</div>
      <div className="mt-0.5 text-sm font-semibold text-slate-100">{value}</div>
    </div>
  );
}
