import { useState } from "react";
import { api, StatementRow } from "../../api/client";
import BarSeriesChart, { SeriesPoint } from "../../components/charts/BarSeriesChart";
import { EmptyState, ErrorBox, Spinner } from "../../components/States";
import { useAsync } from "../../hooks/useAsync";
import { formatCompact } from "../../lib/format";

type StatementKey = "income" | "balance" | "cashflow";

const STATEMENTS: { key: StatementKey; label: string }[] = [
  { key: "income", label: "Income" },
  { key: "balance", label: "Balance Sheet" },
  { key: "cashflow", label: "Cash Flow" },
];

// The headline metric charted for each statement, plus the rows shown in the table.
const CONFIG: Record<StatementKey, { chart: { key: string; label: string }; rows: [string, string][] }> = {
  income: {
    chart: { key: "revenue", label: "Revenue" },
    rows: [
      ["revenue", "Revenue"],
      ["grossProfit", "Gross Profit"],
      ["operatingIncome", "Operating Income"],
      ["netIncome", "Net Income"],
      ["eps", "EPS"],
      ["ebitda", "EBITDA"],
    ],
  },
  balance: {
    chart: { key: "totalAssets", label: "Total Assets" },
    rows: [
      ["totalAssets", "Total Assets"],
      ["totalLiabilities", "Total Liabilities"],
      ["totalStockholdersEquity", "Shareholder Equity"],
      ["cashAndCashEquivalents", "Cash & Equivalents"],
      ["totalDebt", "Total Debt"],
    ],
  },
  cashflow: {
    chart: { key: "freeCashFlow", label: "Free Cash Flow" },
    rows: [
      ["operatingCashFlow", "Operating Cash Flow"],
      ["capitalExpenditure", "CapEx"],
      ["freeCashFlow", "Free Cash Flow"],
      ["dividendsPaid", "Dividends Paid"],
      ["netChangeInCash", "Net Change in Cash"],
    ],
  },
};

export default function FinancialsTab({ symbol }: { symbol: string }) {
  const [statement, setStatement] = useState<StatementKey>("income");
  const [period, setPeriod] = useState<"annual" | "quarter">("annual");
  const { data, loading, error } = useAsync(
    () => api.financials(symbol, statement, period),
    [symbol, statement, period]
  );

  const config = CONFIG[statement];
  const rows = data ?? [];
  const chartData: SeriesPoint[] = rows.map((r) => ({
    label: colLabel(r),
    value: Number(r[config.chart.key] ?? 0),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {STATEMENTS.map((s) => (
            <button
              key={s.key}
              className="tab-btn"
              data-active={statement === s.key}
              onClick={() => setStatement(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 text-xs">
          {(["annual", "quarter"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              data-active={period === p}
              className="rounded-md px-2.5 py-1 font-medium text-slate-400 transition hover:text-slate-100 data-[active=true]:bg-brand-500/15 data-[active=true]:text-brand-400"
            >
              {p === "annual" ? "Annual" : "Quarterly"}
            </button>
          ))}
        </div>
      </div>

      {loading && <Spinner label="Loading financials…" />}
      {error && <ErrorBox message={error} />}
      {!loading && !error && rows.length === 0 && <EmptyState message="No financial data available." />}

      {!loading && !error && rows.length > 0 && (
        <>
          <div className="card">
            <div className="stat-label mb-3">{config.chart.label}</div>
            <BarSeriesChart data={chartData} />
          </div>

          <div className="card overflow-x-auto scroll-slim">
            <table className="w-full min-w-[560px] text-right text-sm">
              <thead>
                <tr className="text-xs text-slate-500">
                  <th className="sticky left-0 bg-ink-800/70 py-2 pr-4 text-left font-medium">Metric</th>
                  {rows.map((r, i) => (
                    <th key={i} className="px-3 py-2 font-medium">
                      {colLabel(r)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {config.rows.map(([key, label]) => (
                  <tr key={key} className="border-t border-white/5">
                    <td className="sticky left-0 bg-ink-800/70 py-2 pr-4 text-left text-slate-300">
                      {label}
                    </td>
                    {rows.map((r, i) => {
                      const raw = r[key];
                      const v = raw == null ? null : Number(raw);
                      return (
                        <td
                          key={i}
                          className={`px-3 py-2 tabular-nums ${
                            v != null && v < 0 ? "text-rose-400" : "text-slate-100"
                          }`}
                        >
                          {v == null ? "—" : key === "eps" ? v.toFixed(2) : formatCompact(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function colLabel(r: StatementRow): string {
  if (r.period && r.period !== "FY" && r.calendarYear) return `${r.period} ${r.calendarYear}`;
  return r.calendarYear || String(r.date).slice(0, 4);
}
