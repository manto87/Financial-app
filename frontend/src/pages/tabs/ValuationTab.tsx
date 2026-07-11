import { api } from "../../api/client";
import BarSeriesChart, { SeriesPoint } from "../../components/charts/BarSeriesChart";
import StatCard from "../../components/StatCard";
import { EmptyState, ErrorBox, Spinner } from "../../components/States";
import { useAsync } from "../../hooks/useAsync";
import { formatPercentRaw } from "../../lib/format";

export default function ValuationTab({ symbol }: { symbol: string }) {
  const { data, loading, error } = useAsync(() => api.metrics(symbol), [symbol]);

  if (loading) return <Spinner label="Loading valuation…" />;
  if (error) return <ErrorBox message={error} />;
  if (!data || data.keyMetrics.length === 0) return <EmptyState message="No valuation data available." />;

  // FMP returns most-recent first for these endpoints.
  const latest = data.keyMetrics[0] || {};
  const latestRatios = data.ratios[0] || {};

  const peSeries: SeriesPoint[] = [...data.keyMetrics]
    .reverse()
    .map((m) => ({ label: String(m.calendarYear ?? "").slice(-2) || "", value: num(m.peRatio) }))
    .filter((p) => p.value !== 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="P/E" value={fmt(latest.peRatio)} />
        <StatCard label="P/S" value={fmt(latest.priceToSalesRatio)} />
        <StatCard label="P/B" value={fmt(latestRatios.priceToBookRatio)} />
        <StatCard label="P/FCF" value={fmt(latest.pfcfRatio)} />
        <StatCard label="EV/EBITDA" value={fmt(latest.enterpriseValueOverEBITDA)} />
        <StatCard label="Debt/Equity" value={fmt(latest.debtToEquity)} />
        <StatCard label="Current Ratio" value={fmt(latest.currentRatio)} />
        <StatCard
          label="Dividend Yield"
          value={latest.dividendYield != null ? formatPercentRaw(num(latest.dividendYield) * 100) : "—"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card">
          <div className="stat-label mb-2">Profitability</div>
          <dl className="space-y-2 text-sm">
            <Row label="Gross Margin" value={pctRatio(latestRatios.grossProfitMargin)} />
            <Row label="Operating Margin" value={pctRatio(latestRatios.operatingProfitMargin)} />
            <Row label="Net Margin" value={pctRatio(latestRatios.netProfitMargin)} />
            <Row label="ROE" value={pctRatio(latestRatios.returnOnEquity)} />
            <Row label="ROA" value={pctRatio(latestRatios.returnOnAssets)} />
          </dl>
        </div>
        <div className="card">
          <div className="stat-label mb-3">P/E over time</div>
          {peSeries.length > 0 ? (
            <BarSeriesChart data={peSeries} colorNegative={false} height={220} />
          ) : (
            <EmptyState message="No P/E history." />
          )}
        </div>
      </div>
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

function num(v: number | null | undefined): number {
  return v == null || Number.isNaN(v) ? 0 : v;
}
function fmt(v: number | null | undefined): string {
  return v == null || Number.isNaN(v) ? "—" : v.toFixed(2);
}
function pctRatio(v: number | null | undefined): string {
  return v == null || Number.isNaN(v) ? "—" : formatPercentRaw(v * 100);
}
