// Typed API client. All requests go through the Vite proxy (/api -> backend).

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string | null;
  currency: string | null;
}

export interface Profile {
  symbol: string;
  companyName: string;
  price: number;
  currency: string;
  exchangeShortName: string;
  industry: string;
  sector: string;
  description: string;
  ceo: string;
  website: string;
  image: string;
  mktCap: number;
  fullTimeEmployees: string;
  country: string;
  range: string;
  [key: string]: unknown;
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  changesPercentage: number;
  change: number;
  dayLow: number;
  dayHigh: number;
  yearLow: number;
  yearHigh: number;
  marketCap: number;
  volume: number;
  avgVolume: number;
  pe: number | null;
  eps: number | null;
  [key: string]: unknown;
}

export interface Overview {
  profile: Profile;
  quote: Quote;
  metrics: Record<string, number | null>;
  growth: Record<string, number | null>;
}

export interface StatementRow {
  date: string;
  calendarYear?: string;
  period?: string;
  [key: string]: unknown;
}

export interface MetricsResponse {
  keyMetrics: Record<string, number | null>[];
  ratios: Record<string, number | null>[];
  growth: Record<string, number | null>[];
}

export interface DividendRow {
  date: string;
  dividend: number;
  adjDividend: number;
  recordDate?: string;
  paymentDate?: string;
  declarationDate?: string;
}

export interface PricePoint {
  date: string;
  close: number;
  volume: number;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      /* ignore parse errors */
    }
    throw new ApiError(detail, res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  search: (query: string) =>
    get<SearchResult[]>(`/api/search?query=${encodeURIComponent(query)}`),
  overview: (symbol: string) => get<Overview>(`/api/stocks/${symbol}/overview`),
  financials: (symbol: string, statement: string, period = "annual") =>
    get<StatementRow[]>(
      `/api/stocks/${symbol}/financials?statement=${statement}&period=${period}`
    ),
  metrics: (symbol: string, period = "annual") =>
    get<MetricsResponse>(`/api/stocks/${symbol}/metrics?period=${period}`),
  dividends: (symbol: string) =>
    get<{ symbol: string; history: DividendRow[] }>(`/api/stocks/${symbol}/dividends`),
  priceHistory: (symbol: string, days = 365) =>
    get<PricePoint[]>(`/api/stocks/${symbol}/price-history?days=${days}`),
};
