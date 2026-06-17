"use client";

import { useState } from "react";
import Image from "next/image";
import { usePortfolioAssets, useAppDispatch, useAppSelector } from "@/lib/hooks";
import { addHolding, removeHolding } from "@/lib/store/slices/portfolioSlice";
import { searchCoins } from "@/lib/api/coingecko";
import { AllocationPieChart } from "@/components/charts/AllocationPieChart";
import clsx from "clsx";

interface SearchResult { id: string; name: string; symbol: string; large: string }

export default function PortfolioPage() {
  const assets = usePortfolioAssets();
  const dispatch = useAppDispatch();
  const [showAdd, setShowAdd] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<SearchResult | null>(null);
  const [qty, setQty] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [searching, setSearching] = useState(false);

  const totalValue = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalPnl = assets.reduce((s, a) => s + a.pnl, 0);
  const totalCost = assets.reduce((s, a) => s + a.costBasis, 0);
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  const bestAsset = assets.reduce((best, a) => !best || a.pnlPercent > best.pnlPercent ? a : best, assets[0]);
  const worstAsset = assets.reduce((worst, a) => !worst || a.pnlPercent < worst.pnlPercent ? a : worst, assets[0]);

  async function handleSearch(q: string) {
    setQuery(q);
    if (q.length < 2) { setResults([]); return; }
    setSearching(true);
    const r = await searchCoins(q).finally(() => setSearching(false));
    setResults(r);
  }

  function handleAdd() {
    if (!selectedCoin || !qty || !buyPrice) return;
    dispatch(addHolding({
      coinId: selectedCoin.id,
      symbol: selectedCoin.symbol,
      name: selectedCoin.name,
      image: selectedCoin.large,
      quantity: parseFloat(qty),
      avgBuyPrice: parseFloat(buyPrice),
    }));
    closeModal();
  }

  function closeModal() {
    setShowAdd(false);
    setSelectedCoin(null);
    setQuery("");
    setResults([]);
    setQty("");
    setBuyPrice("");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="section-title mb-1">Positions</p>
          <h1 className="text-3xl font-extrabold tracking-tight">My Portfolio</h1>
          <p className="text-gray-500 text-sm mt-1">{assets.length} assets</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">+ Add Asset</button>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Value",
            value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
            sub: undefined, positive: undefined,
          },
          {
            label: "Total P&L",
            value: `${totalPnl >= 0 ? "+" : ""}$${Math.abs(totalPnl).toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
            sub: `${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}%`,
            positive: totalPnl >= 0,
          },
          {
            label: "Best Performer",
            value: bestAsset ? `+${bestAsset.pnlPercent.toFixed(2)}%` : "–",
            sub: bestAsset?.symbol.toUpperCase(),
            positive: true,
          },
          {
            label: "Worst Performer",
            value: worstAsset ? `${worstAsset.pnlPercent.toFixed(2)}%` : "–",
            sub: worstAsset?.symbol.toUpperCase(),
            positive: worstAsset ? worstAsset.pnlPercent >= 0 : undefined,
          },
        ].map(c => (
          <div key={c.label} className="card-hover">
            <p className="section-title mb-2">{c.label}</p>
            <p className={clsx("text-xl font-bold mono", c.positive === undefined ? "text-gray-100" : c.positive ? "text-up" : "text-down")}>
              {c.value}
            </p>
            {c.sub && <p className="text-xs text-gray-600 mt-1">{c.sub}</p>}
          </div>
        ))}
      </div>

      {/* Holdings + allocation */}
      {assets.length > 0 && (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Table */}
          <div className="lg:col-span-2 card overflow-x-auto p-0">
            <div className="px-5 pt-5 pb-3 border-b border-surface-border flex items-center justify-between">
              <p className="font-semibold text-gray-100">Holdings</p>
              <span className="text-xs text-gray-600">{assets.length} positions</span>
            </div>
            <table className="w-full data-table text-sm">
              <thead>
                <tr>
                  <th className="text-left pb-3 pl-5 pr-4">Asset</th>
                  <th className="text-right pb-3 pr-4">Qty</th>
                  <th className="text-right pb-3 pr-4">Avg Buy</th>
                  <th className="text-right pb-3 pr-4">Current</th>
                  <th className="text-right pb-3 pr-4">Value</th>
                  <th className="text-right pb-3 pr-4">P&L</th>
                  <th className="text-right pb-3 pr-4">Alloc</th>
                  <th className="pb-3 pr-5" />
                </tr>
              </thead>
              <tbody>
                {assets.map(a => (
                  <tr key={a.coinId}>
                    <td className="py-3.5 pr-4 pl-5">
                      <div className="flex items-center gap-2.5">
                        <Image src={a.image} alt={a.name} width={32} height={32} className="rounded-full flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-gray-100">{a.symbol.toUpperCase()}</p>
                          <p className="text-gray-600 text-xs">{a.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-right text-gray-300 mono text-xs">{a.quantity}</td>
                    <td className="py-3.5 pr-4 text-right text-gray-500 mono text-xs">${a.avgBuyPrice.toLocaleString()}</td>
                    <td className="py-3.5 pr-4 text-right font-medium mono">${a.currentPrice.toLocaleString()}</td>
                    <td className="py-3.5 pr-4 text-right font-semibold mono">
                      ${a.currentValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <p className={clsx("font-semibold mono text-xs", a.pnl >= 0 ? "text-up" : "text-down")}>
                        {a.pnl >= 0 ? "+" : ""}${Math.abs(a.pnl).toFixed(2)}
                      </p>
                      <p className={clsx("text-xs", a.pnlPercent >= 0 ? "text-up/70" : "text-down/70")}>
                        {a.pnlPercent >= 0 ? "+" : ""}{a.pnlPercent.toFixed(2)}%
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-12 h-1 rounded-full bg-surface-elevated overflow-hidden">
                          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.min(a.allocation, 100)}%` }} />
                        </div>
                        <span className="text-gray-500 text-xs mono w-8 text-right">{a.allocation.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-5 text-right">
                      <button onClick={() => dispatch(removeHolding(a.coinId))} className="btn-danger">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Allocation chart */}
          <div className="card">
            <h2 className="font-semibold text-gray-100 mb-1">Allocation</h2>
            <p className="text-xs text-gray-600 mb-4">Portfolio distribution</p>
            <AllocationPieChart assets={assets} />
          </div>
        </div>
      )}

      {/* Empty state */}
      {assets.length === 0 && (
        <div className="card border-dashed border-brand/20 text-center py-16 animate-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto flex items-center justify-center text-black text-2xl font-bold mb-5 shadow-brand-glow">
            ₿
          </div>
          <h3 className="font-bold text-lg mb-2">No holdings yet</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
            Add your crypto holdings to start tracking your portfolio performance, P&L, and allocation.
          </p>
          <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto">Add Your First Asset</button>
        </div>
      )}

      {/* Add asset modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in" />
          <div
            className="relative bg-surface-card border border-surface-border rounded-2xl w-full max-w-md shadow-card-hover animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between p-5 border-b border-surface-border">
              <h2 className="font-bold text-lg">Add Asset</h2>
              <button onClick={closeModal} className="w-8 h-8 rounded-lg bg-surface-elevated border border-surface-border flex items-center justify-center text-gray-400 hover:text-gray-100 transition-colors text-sm">✕</button>
            </div>

            <div className="p-5">
              {!selectedCoin ? (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 mb-3">Search for a cryptocurrency to add</p>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-sm pointer-events-none">⌕</span>
                    <input
                      type="text"
                      placeholder="Bitcoin, ETH, SOL…"
                      value={query}
                      onChange={e => handleSearch(e.target.value)}
                      className="input pl-9"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1 mt-2">
                    {searching && (
                      <div className="text-center py-6 text-gray-600 text-sm">Searching…</div>
                    )}
                    {!searching && results.map(r => (
                      <button
                        key={r.id}
                        onClick={() => { setSelectedCoin(r); setResults([]); }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-surface-hover rounded-xl transition-colors text-left group"
                      >
                        <Image src={r.large} alt={r.name} width={36} height={36} className="rounded-full flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-gray-100">{r.name}</p>
                          <p className="text-gray-600 text-xs mono">{r.symbol.toUpperCase()}</p>
                        </div>
                        <span className="ml-auto text-gray-600 group-hover:text-gray-400 text-xs">Select →</span>
                      </button>
                    ))}
                    {!searching && query.length >= 2 && results.length === 0 && (
                      <div className="text-center py-6 text-gray-600 text-sm">No results for "{query}"</div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Selected coin display */}
                  <div className="flex items-center gap-3 p-3 bg-surface-elevated border border-surface-border rounded-xl">
                    <Image src={selectedCoin.large} alt={selectedCoin.name} width={40} height={40} className="rounded-full" />
                    <div>
                      <p className="font-semibold text-gray-100">{selectedCoin.name}</p>
                      <p className="text-gray-600 text-xs mono">{selectedCoin.symbol.toUpperCase()}</p>
                    </div>
                    <button onClick={() => setSelectedCoin(null)} className="ml-auto text-gray-600 hover:text-gray-300 transition-colors text-sm">← Change</button>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 mb-1.5 block">Quantity</label>
                    <input
                      type="number"
                      placeholder="e.g. 0.5"
                      value={qty}
                      onChange={e => setQty(e.target.value)}
                      className="input"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 mb-1.5 block">Average Buy Price (USD)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-sm pointer-events-none">$</span>
                      <input
                        type="number"
                        placeholder="e.g. 42000"
                        value={buyPrice}
                        onChange={e => setBuyPrice(e.target.value)}
                        className="input pl-8"
                      />
                    </div>
                  </div>

                  {qty && buyPrice && (
                    <div className="bg-surface-elevated border border-surface-border rounded-xl p-3 text-xs space-y-1.5">
                      <div className="flex justify-between text-gray-500">
                        <span>Total cost basis</span>
                        <span className="text-gray-300 mono">${(parseFloat(qty) * parseFloat(buyPrice)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <button onClick={closeModal} className="btn-ghost flex-1">Cancel</button>
                    <button
                      onClick={handleAdd}
                      disabled={!qty || !buyPrice || parseFloat(qty) <= 0 || parseFloat(buyPrice) <= 0}
                      className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Add to Portfolio
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
