"use client";

import { usePortfolioAssets, useAppSelector } from "@/lib/hooks";
import { PortfolioSummaryCard } from "@/components/portfolio/PortfolioSummaryCard";
import { AllocationPieChart } from "@/components/charts/AllocationPieChart";
import { PnlHeatmap } from "@/components/charts/PnlHeatmap";
import { TopMovers } from "@/components/portfolio/TopMovers";
import { PortfolioPerformanceChart } from "@/components/charts/PortfolioPerformanceChart";
import { CardSkeleton } from "@/components/ui/Skeleton";
import Link from "next/link";

export default function DashboardPage() {
  const assets = usePortfolioAssets();
  const coins = useAppSelector(s => s.market.coins);
  const status = useAppSelector(s => s.market.status);

  const totalValue = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalPnl = assets.reduce((s, a) => s + a.pnl, 0);
  const totalCost = assets.reduce((s, a) => s + a.costBasis, 0);
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  const dayChange = assets.reduce((s, a) => s + (a.currentPrice * a.quantity * a.priceChange24h) / 100, 0);

  const loading = status === "loading" && coins.length === 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="section-title mb-1">Overview</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
        </div>
        <Link href="/portfolio" className="btn-primary">+ Add Asset</Link>
      </div>

      {/* Summary cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <PortfolioSummaryCard
            label="Portfolio Value"
            value={`$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
            icon="◈"
            gradient="bg-brand"
          />
          <PortfolioSummaryCard
            label="Total P&L"
            value={`${totalPnl >= 0 ? "+" : ""}$${Math.abs(totalPnl).toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
            sub={`${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}% all time`}
            positive={totalPnl >= 0}
            icon="◉"
            gradient={totalPnl >= 0 ? "bg-up" : "bg-down"}
          />
          <PortfolioSummaryCard
            label="24h Change"
            value={`${dayChange >= 0 ? "+" : ""}$${Math.abs(dayChange).toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
            sub={dayChange >= 0 ? "Gaining today" : "Losing today"}
            positive={dayChange >= 0}
            icon="◎"
            gradient={dayChange >= 0 ? "bg-up" : "bg-down"}
          />
          <PortfolioSummaryCard
            label="Assets Tracked"
            value={String(assets.length)}
            sub={`of ${coins.length} market coins`}
            icon="⬡"
            gradient="bg-purple-500"
          />
        </div>
      )}

      {/* Main charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-semibold text-gray-100">Price History</h2>
            {assets[0] && (
              <span className="text-xs text-gray-600 bg-surface-elevated px-2 py-1 rounded-lg border border-surface-border">
                {assets[0].symbol.toUpperCase()}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 mb-4">
            {assets.length ? "Based on your primary holding" : "Select Bitcoin as default view"}
          </p>
          <PortfolioPerformanceChart assets={assets} />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-100 mb-1">Allocation</h2>
          <p className="text-xs text-gray-600 mb-4">Portfolio distribution</p>
          <AllocationPieChart assets={assets} />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold text-gray-100 mb-1">P&L Heatmap</h2>
          <p className="text-xs text-gray-600 mb-4">Unrealized gain/loss per asset</p>
          <PnlHeatmap assets={assets} />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-100 mb-1">Market Movers</h2>
          <p className="text-xs text-gray-600 mb-4">Top gainers & losers in 24h</p>
          <TopMovers coins={coins} />
        </div>
      </div>

      {/* Empty state CTA */}
      {!loading && assets.length === 0 && (
        <div className="card border-dashed border-brand/20 text-center py-12 animate-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto flex items-center justify-center text-black text-2xl font-bold mb-4 shadow-brand-glow">
            ₿
          </div>
          <h3 className="font-bold text-lg mb-2">Start tracking your portfolio</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
            Add your crypto holdings to track real-time P&L, asset allocation, and performance charts.
          </p>
          <Link href="/portfolio" className="btn-primary">Add Your First Asset</Link>
        </div>
      )}
    </div>
  );
}
