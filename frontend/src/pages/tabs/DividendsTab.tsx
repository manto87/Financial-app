import { api, DividendRow } from "../../api/client";
import BarSeriesChart, { SeriesPoint } from "../../components/charts/BarSeriesChart";
import StatCard from "../../components/StatCard";
import { EmptyState, ErrorBox, Spinner } from "../../components/States";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../lib/format";

export default function DividendsTab({ symbol }: { symbol: string }) {
  const { data, loading, error } = useAsync(() => api.dividends(symbol), [symbol]);

  if (loading) return <Spinner label="Loading dividends…" />;
  if (error) return <ErrorBox message={error} />;

  const history = data?.history ?? [];
  if (history.length === 0)
    return <EmptyState message={`${symbol} has no recorded dividend history.`} />;

  // Sum dividends per calendar year (history is most-recent first).
  const byYear = new Map<string, number>();
  for (const d of history) {
    const year = String(d.date).slice(0, 4);
    byYear.set(year, (byYear.get(year) ?? 0) + (d.adjDividend || d.dividend || 0));
  }
  const years = [...byYear.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const annualSeries: SeriesPoint[] = years.slice(-12).map(([y, v]) => ({ label: y, value: v }));

  const lastYear = years[years.length - 1];
  const prevYear = years[years.length - 2];
  const growth =
    lastYear && prevYear && prevYear[1] > 0
      ? ((lastYear[1] - prevYear[1]) / prevYear[1]) * 100
      : null;

  const ttm = history.slice(0, 4).reduce((s, d) => s + (d.adjDividend || d.dividend || 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Last payment" value={formatCurrency(history[0]?.adjDividend)} hint={history[0]?.date} />
        <StatCard label="TTM dividend" value={formatCurrency(ttm)} hint="Last 4 payments" />
        <StatCard
          label="Latest annual"
          value={lastYear ? formatCurrency(lastYear[1]) : "—"}
          hint={lastYear?.[0]}
        />
        <StatCard
          label="YoY growth"
          value={growth == null ? "—" : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`}
          accent={growth == null ? undefined : growth >= 0 ? "text-brand-400" : "text-rose-400"}
        />
      </div>

      <div className="card">
        <div className="stat-label mb-3">Dividend per share (annual)</div>
        <BarSeriesChart data={annualSeries} colorNegative={false} />
      </div>

      <div className="card overflow-x-auto scroll-slim">
        <div className="stat-label mb-2">Payment history</div>
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="text-xs text-slate-500">
              <th className="py-2 text-left font-medium">Ex-Date</th>
              <th className="py-2 text-left font-medium">Payment Date</th>
              <th className="py-2 text-right font-medium">Dividend</th>
            </tr>
          </thead>
          <tbody>
            {history.slice(0, 24).map((d: DividendRow, i) => (
              <tr key={i} className="border-t border-white/5">
                <td className="py-2 text-slate-300">{d.date}</td>
                <td className="py-2 text-slate-400">{d.paymentDate || "—"}</td>
                <td className="py-2 text-right font-medium tabular-nums text-slate-100">
                  {formatCurrency(d.adjDividend || d.dividend)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
