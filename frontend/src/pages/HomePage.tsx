import { Link } from "react-router-dom";
import SearchBar from "../components/SearchBar";

const POPULAR = ["AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "TSLA", "META", "JPM", "KO", "JNJ"];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-400">
        Fundamental market analysis
      </span>
      <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight text-slate-100 sm:text-5xl">
        Understand any stock in seconds.
      </h1>
      <p className="mt-4 max-w-xl text-slate-400">
        Search a company to explore its financials, valuation, growth, and dividend history —
        with clean charts built for long-term investors.
      </p>

      <div className="mt-8 flex w-full justify-center">
        <SearchBar />
      </div>

      <div className="mt-8">
        <div className="stat-label mb-3">Popular tickers</div>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR.map((s) => (
            <Link
              key={s}
              to={`/stock/${s}`}
              className="rounded-lg border border-white/10 bg-ink-800 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-brand-500/50 hover:text-brand-400"
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-14 grid w-full gap-4 sm:grid-cols-3">
        {[
          { t: "Financial statements", d: "10+ years of income, balance sheet & cash flow, charted." },
          { t: "Valuation & ratios", d: "P/E, P/FCF, ROE, margins and more at a glance." },
          { t: "Dividend tracking", d: "History, growth and yield for income investors." },
        ].map((f) => (
          <div key={f.t} className="card text-left">
            <div className="text-sm font-semibold text-slate-100">{f.t}</div>
            <p className="mt-1 text-sm text-slate-400">{f.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
