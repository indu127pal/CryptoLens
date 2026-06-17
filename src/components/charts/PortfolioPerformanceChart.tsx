"use client";

import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from "recharts";
import type { PortfolioAsset } from "@/types";
import { useCoinHistory } from "@/lib/hooks";
import { useState } from "react";
import type { TimeRange } from "@/types";
import clsx from "clsx";
import { Skeleton } from "@/components/ui/Skeleton";

const RANGES: TimeRange[] = ["1D", "7D", "30D", "90D", "1Y"];

interface Props { assets: PortfolioAsset[] }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-4 py-3 shadow-card">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-bold mono text-gray-100">${payload[0].value.toLocaleString()}</p>
    </div>
  );
}

export function PortfolioPerformanceChart({ assets }: Props) {
  const [range, setRange] = useState<TimeRange>("7D");
  const primaryCoin = assets[0]?.coinId ?? "bitcoin";
  const { data, loading } = useCoinHistory(primaryCoin, range);

  const firstPrice = data[0]?.price ?? 0;
  const lastPrice = data[data.length - 1]?.price ?? 0;
  const change = firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;
  const up = change >= 0;

  const chartData = data.map(d => ({
    date: range === "1D"
      ? new Date(d.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : new Date(d.timestamp).toLocaleDateString([], { month: "short", day: "numeric" }),
    price: parseFloat(d.price.toFixed(2)),
  }));

  const color = up ? "#10b981" : "#ef4444";

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          {!loading && data.length > 0 && (
            <div className="flex items-baseline gap-2">
              <span className={clsx("text-sm font-semibold", up ? "text-up" : "text-down")}>
                {up ? "▲ +" : "▼ "}{Math.abs(change).toFixed(2)}%
              </span>
              <span className="text-xs text-gray-600">over {range}</span>
            </div>
          )}
        </div>
        <div className="flex gap-1 bg-surface-elevated rounded-lg p-1 border border-surface-border">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                "px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150",
                range === r ? "bg-brand/20 text-brand" : "text-gray-500 hover:text-gray-300"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-[200px] w-full" />
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="grad-perf" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#4b5563" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#4b5563" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`}
              width={48}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: "4 2" }} />
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              strokeWidth={2}
              fill="url(#grad-perf)"
              dot={false}
              activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
