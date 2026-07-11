import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PricePoint } from "../../api/client";
import { formatCurrency } from "../../lib/format";

export default function PriceAreaChart({ data, height = 300 }: { data: PricePoint[]; height?: number }) {
  const up = data.length >= 2 && data[data.length - 1].close >= data[0].close;
  const color = up ? "#10b981" : "#fb7185";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: "#94a3b8", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          minTickGap={48}
          tickFormatter={(d) => String(d).slice(0, 7)}
        />
        <YAxis
          domain={["auto", "auto"]}
          tick={{ fill: "#94a3b8", fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(v) => `$${Number(v).toFixed(0)}`}
        />
        <Tooltip
          contentStyle={{
            background: "#111827",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 10,
            color: "#e2e8f0",
          }}
          formatter={(v: number) => [formatCurrency(v), "Close"]}
        />
        <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill="url(#priceFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
