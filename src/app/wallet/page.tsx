"use client";

import { useState } from "react";
import clsx from "clsx";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, cb: (...args: unknown[]) => void) => void;
    };
  }
}

interface Balance { symbol: string; balance: string; usdValue: number; icon: string }
interface WalletData { address: string; chainId: number; balances: Balance[] }

const CHAINS: Record<number, { name: string; color: string; icon: string }> = {
  1: { name: "Ethereum Mainnet", color: "text-blue-400 bg-blue-400/10 border-blue-400/20", icon: "Ξ" },
  137: { name: "Polygon", color: "text-purple-400 bg-purple-400/10 border-purple-400/20", icon: "⬡" },
  56: { name: "BNB Chain", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20", icon: "◆" },
  42161: { name: "Arbitrum One", color: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20", icon: "◈" },
  10: { name: "Optimism", color: "text-red-400 bg-red-400/10 border-red-400/20", icon: "●" },
  43114: { name: "Avalanche", color: "text-red-500 bg-red-500/10 border-red-500/20", icon: "▲" },
};

const CHAIN_TOKENS: Record<number, string> = { 1: "ETH", 137: "MATIC", 56: "BNB", 42161: "ETH", 10: "ETH", 43114: "AVAX" };

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function connectMetaMask() {
    if (!window.ethereum) {
      setError("MetaMask not detected. Please install the MetaMask browser extension.");
      return;
    }
    setConnecting(true);
    setError("");
    try {
      const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const chainIdHex = (await window.ethereum.request({ method: "eth_chainId" })) as string;
      const chainId = parseInt(chainIdHex, 16);
      const balanceWei = (await window.ethereum.request({
        method: "eth_getBalance",
        params: [accounts[0], "latest"],
      })) as string;
      const nativeBalance = (parseInt(balanceWei, 16) / 1e18).toFixed(6);
      const nativeSymbol = CHAIN_TOKENS[chainId] ?? "ETH";

      setWallet({
        address: accounts[0],
        chainId,
        balances: [{ symbol: nativeSymbol, balance: nativeBalance, usdValue: 0, icon: CHAINS[chainId]?.icon ?? "◎" }],
      });
    } catch {
      setError("Connection rejected or failed. Please try again.");
    } finally {
      setConnecting(false);
    }
  }

  function copyAddress() {
    if (!wallet) return;
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const chain = wallet ? CHAINS[wallet.chainId] : null;

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      {/* Header */}
      <div>
        <p className="section-title mb-1">Web3</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Wallet</h1>
        <p className="text-gray-500 text-sm mt-1">Connect your EVM wallet to track on-chain balances across networks</p>
      </div>

      {!wallet ? (
        <div className="space-y-4">
          {/* Connect card */}
          <div className="card text-center py-16 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-brand/5 to-transparent pointer-events-none" />
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-surface-elevated border border-surface-border mx-auto flex items-center justify-center text-4xl mb-5 shadow-brand-glow">
                🦊
              </div>
              <h2 className="font-bold text-xl mb-2">Connect MetaMask</h2>
              <p className="text-gray-500 text-sm max-w-xs mx-auto mb-8 leading-relaxed">
                Connect your MetaMask wallet to view on-chain balances and track holdings across all EVM-compatible networks.
              </p>
              {error && (
                <div className="mb-5 inline-flex items-center gap-2 bg-down/10 border border-down/20 text-down text-sm px-4 py-2.5 rounded-xl">
                  <span>⚠</span> {error}
                </div>
              )}
              <div className="flex gap-3 justify-center">
                <button onClick={connectMetaMask} disabled={connecting} className="btn-primary">
                  {connecting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                      Connecting…
                    </span>
                  ) : "Connect Wallet"}
                </button>
              </div>
            </div>
          </div>

          {/* Supported chains */}
          <div className="card">
            <h3 className="font-semibold text-gray-100 mb-4">Supported EVM Networks</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(CHAINS).map(([id, c]) => (
                <div key={id} className="flex items-center gap-3 bg-surface-elevated border border-surface-border rounded-xl p-3">
                  <span className={clsx("w-8 h-8 rounded-lg border flex items-center justify-center text-sm font-bold", c.color)}>
                    {c.icon}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-gray-200">{c.name.split(" ")[0]}</p>
                    <p className="text-xs text-gray-600">{CHAIN_TOKENS[Number(id)]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          {/* Wallet info card */}
          <div className="card relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand/5 rounded-full -translate-y-12 translate-x-12 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="section-title mb-2">Connected Wallet</p>
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center text-black text-base font-bold shadow-brand-glow">
                      🦊
                    </div>
                    <div>
                      <p className="font-bold text-gray-100 mono text-sm">
                        {wallet.address.slice(0, 8)}…{wallet.address.slice(-6)}
                      </p>
                      {chain && (
                        <span className={clsx("text-xs px-2 py-0.5 rounded-full border font-medium", chain.color)}>
                          {chain.icon} {chain.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copyAddress}
                    className={clsx("btn-ghost text-xs", copied && "border-brand/30 text-brand")}
                  >
                    {copied ? "✓ Copied" : "Copy Address"}
                  </button>
                  <button onClick={() => setWallet(null)} className="btn-ghost text-xs text-down border-down/20 hover:bg-down/10">
                    Disconnect
                  </button>
                </div>
              </div>

              {/* Full address */}
              <div className="bg-surface-elevated border border-surface-border rounded-xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs text-gray-600 mr-2 flex-shrink-0">Address</span>
                <span className="font-mono text-xs text-gray-400 truncate">{wallet.address}</span>
              </div>
            </div>
          </div>

          {/* Balances */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-100">On-Chain Balances</h3>
                <p className="text-xs text-gray-600 mt-0.5">Native tokens on connected network</p>
              </div>
            </div>

            <div className="space-y-2">
              {wallet.balances.map(b => (
                <div
                  key={b.symbol}
                  className="flex items-center justify-between p-4 bg-surface-elevated border border-surface-border rounded-xl hover:border-brand/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {chain && (
                      <div className={clsx("w-10 h-10 rounded-xl border flex items-center justify-center text-lg font-bold", chain.color)}>
                        {b.icon}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-sm text-gray-100">{b.symbol}</p>
                      <p className="text-xs text-gray-600">Native token</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold mono">{b.balance}</p>
                    <p className="text-xs text-gray-600">{b.symbol}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Features info */}
          <div className="card">
            <h3 className="font-semibold text-gray-100 mb-3">Coming Soon</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: "🪙", label: "ERC-20 Tokens", desc: "View all token balances" },
                { icon: "🖼", label: "NFT Portfolio", desc: "Track your NFT holdings" },
                { icon: "📊", label: "DeFi Positions", desc: "Uniswap, Aave, Compound" },
                { icon: "📜", label: "TX History", desc: "Full transaction history" },
              ].map(f => (
                <div key={f.label} className="bg-surface-elevated border border-surface-border rounded-xl p-3 opacity-60">
                  <span className="text-xl mb-2 block">{f.icon}</span>
                  <p className="text-sm font-medium text-gray-300">{f.label}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
