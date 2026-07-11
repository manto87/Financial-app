import { useState } from "react";
import { api, Overview } from "../../api/client";
import PriceAreaChart from "../../components/charts/PriceAreaChart";
import { EmptyState, Spinner } from "../../components/States";
import { useAsync } from "../../hooks/useAsync";
import { formatCompact, formatPercentRaw } from "../../lib/format";

const RANGES = [
  { label: "1M", days: 30 },
  { label: "6M", days: 182 },
  { label: "1Y", days: 365 },
  { label: "5Y", days: 1825 },
];

export default function OverviewTab({ symbol, overview }: { symbol: string; overview: Overview }) {
  const { profile, growth, metrics } = overview;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <PriceChart symbol={symbol} />
      </div>

      <div className="space-y-5">
        <div className="card">
          <div className="stat-label mb-2">Growth (YoY)</div>
          <dl className="space-y-2 text-sm">
            <Row label="Revenue growth" value={pct(growth?.revenueGrowth)} />
            <Row label="Net income growth" value={pct(growth?.netIncomeGrowth)} />
            <Row label="EPS growth" value={pct(growth?.epsgrowth)} />
            <Row label="FCF growth" value={pct(growth?.freeCashFlowGrowth)} />
          </dl>
        </div>
        <div className="card">
          <div className="stat-label mb-2">Per-share & returns</div>
          <dl className="space-y-2 text-sm">
            <Row label="Revenue / share" value={num(metrics?.revenuePerShare)} />
            <Row label="FCF / share" value={num(metrics?.freeCashFlowPerShare)} />
            <Row label="Book value / share" value={num(metrics?.bookValuePerShare)} />
            <Row label="ROE" value={pct(metrics?.roe)} />
          </dl>
        </div>
      </div>

      {profile?.description && (
        <div className="card lg:col-span-3">
          <div className="stat-label mb-2">About {profile.companyName}</div>
          <p className="text-sm leading-relaxed text-slate-300">{profile.description}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
            {profile.ceo && <span>CEO: {profile.ceo}</span>}
            {profile.fullTimeEmployees && (
              <span>Employees: {Number(profile.fullTimeEmployees).toLocaleString("en-US")}</span>
            )}
            {profile.country && <span>Country: {profile.country}</span>}
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="text-brand-400 hover:underline"
              >
                {profile.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PriceChart({ symbol }: { symbol: string }) {
  const [days, setDays] = useState<number>(365);
  const { data, loading } = useAsync(() => api.priceHistory(symbol, days), [symbol, days]);

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <div className="stat-label">Price</div>
        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setDays(r.days)}
              data-active={days === r.days}
              className="rounded-md px-2 py-1 text-xs font-medium text-slate-400 transition hover:text-slate-100 data-[active=true]:bg-brand-500/15 data-[active=true]:text-brand-400"
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <Spinner />
      ) : data && data.length > 0 ? (
        <PriceAreaChart data={data} />
      ) : (
        <EmptyState message="No price history available." />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-100">{value}</dd>
    </div>
  );
}

function pct(v: number | null | undefined) {
  return v == null ? "—" : formatPercentRaw(v * 100);
}
function num(v: number | null | undefined) {
  return v == null ? "—" : formatCompact(v);
}
