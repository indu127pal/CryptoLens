"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useAppSelector } from "@/lib/hooks";
import type { Coin } from "@/types";
import { CoinDetailDrawer } from "@/components/charts/CoinDetailDrawer";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import clsx from "clsx";

type SortKey = "rank" | "price" | "change24h" | "change7d" | "cap";
type SortDir = "asc" | "desc";

export default function MarketPage() {
  const coins = useAppSelector(s => s.market.coins);
  const status = useAppSelector(s => s.market.status);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Coin | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }

  const filtered = useMemo(() => {
    let list = coins.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
    );
    list = [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortKey === "rank") return (a.market_cap_rank - b.market_cap_rank) * mul;
      if (sortKey === "price") return (a.current_price - b.current_price) * mul;
      if (sortKey === "change24h") return ((a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0)) * mul;
      if (sortKey === "change7d") return ((a.price_change_percentage_7d_in_currency ?? 0) - (b.price_change_percentage_7d_in_currency ?? 0)) * mul;
      if (sortKey === "cap") return (a.market_cap - b.market_cap) * mul;
      return 0;
    });
    return list;
  }, [coins, search, sortKey, sortDir]);

  const loading = status === "loading" && coins.length === 0;

  function SortHeader({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k;
    return (
      <th
        className={clsx("text-right pb-3 pr-4 cursor-pointer select-none hover:text-gray-300 transition-colors", active ? "text-brand" : "text-gray-500")}
        onClick={() => toggleSort(k)}
      >
        <span className="flex items-center justify-end gap-1">
          {label}
          <span className="text-xs opacity-60">{active ? (sortDir === "asc" ? "▲" : "▼") : "⇅"}</span>
        </span>
      </th>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="section-title mb-1">Live Data</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Market</h1>
          <p className="text-gray-500 text-sm mt-1">Top {coins.length} cryptocurrencies · updates every 30s</p>
        </div>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-sm pointer-events-none">⌕</span>
          <input
            type="text"
            placeholder="Search name or symbol…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 w-64"
          />
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Gainers 24h", value: coins.filter(c => c.price_change_percentage_24h > 0).length, color: "text-up" },
          { label: "Losers 24h", value: coins.filter(c => c.price_change_percentage_24h < 0).length, color: "text-down" },
          { label: "Total Listed", value: coins.length, color: "text-brand" },
        ].map(s => (
          <div key={s.label} className="card py-3 px-4">
            <p className="text-xs text-gray-600 mb-1">{s.label}</p>
            <p className={clsx("text-xl font-bold mono", s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        <div className="px-5 pt-5 pb-3 border-b border-surface-border">
          <p className="text-sm font-medium text-gray-400">
            Showing <span className="text-gray-100 font-semibold">{filtered.length}</span> assets
            {search && ` matching "${search}"`}
          </p>
        </div>

        {loading ? (
          <div className="p-5">
            <TableSkeleton rows={10} />
          </div>
        ) : (
          <table className="w-full data-table text-sm">
            <thead className="px-5">
              <tr>
                <th
                  className={clsx("text-left pb-3 pr-4 pl-5 cursor-pointer select-none hover:text-gray-300 transition-colors", sortKey === "rank" ? "text-brand" : "text-gray-500")}
                  onClick={() => toggleSort("rank")}
                >
                  <span className="flex items-center gap-1 text-xs uppercase tracking-wider font-medium">
                    # {sortKey === "rank" && <span className="text-xs opacity-60">{sortDir === "asc" ? "▲" : "▼"}</span>}
                  </span>
                </th>
                <th className="text-left pb-3 pr-4 text-xs text-gray-500 uppercase tracking-wider font-medium">Asset</th>
                <SortHeader label="Price" k="price" />
                <SortHeader label="24h %" k="change24h" />
                <SortHeader label="7d %" k="change7d" />
                <th className="text-right pb-3 pr-4 text-xs text-gray-500 uppercase tracking-wider font-medium">7d Chart</th>
                <SortHeader label="Market Cap" k="cap" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(coin => {
                const change24 = coin.price_change_percentage_24h ?? 0;
                const up24 = change24 >= 0;
                const change7 = coin.price_change_percentage_7d_in_currency ?? 0;
                const up7 = change7 >= 0;
                const spark = (coin.sparkline_in_7d?.price ?? []).slice(-30).map(p => ({ p }));

                return (
                  <tr
                    key={coin.id}
                    onClick={() => setSelected(coin)}
                    className="cursor-pointer"
                  >
                    <td className="py-3.5 pr-4 pl-5 text-gray-500 mono text-xs">{coin.market_cap_rank}</td>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <Image src={coin.image} alt={coin.name} width={32} height={32} className="rounded-full flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-gray-100">{coin.name}</p>
                          <p className="text-gray-600 text-xs mono">{coin.symbol.toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold mono">${coin.current_price.toLocaleString()}</td>
                    <td className="py-3.5 pr-4 text-right">
                      <span className={up24 ? "badge-up" : "badge-down"}>
                        {up24 ? "+" : ""}{change24.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <span className={up7 ? "badge-up" : "badge-down"}>
                        {up7 ? "+" : ""}{change7.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="w-24 h-10 ml-auto">
                        {spark.length > 0 && (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={spark}>
                              <Line type="monotone" dataKey="p" stroke={up7 ? "#10b981" : "#ef4444"} strokeWidth={1.5} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pr-5 text-right text-gray-400 mono text-xs">
                      ${(coin.market_cap / 1e9).toFixed(2)}B
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selected && <CoinDetailDrawer coin={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
