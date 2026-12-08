// Public data for the comparison table: DefiLlama (chain TVL, 24 h DEX volume) and
// LI.FI (token prices per chain). Pure helpers are exported for the tests.
import { CHAINS, TRACKED } from "./config.js";

export function pickTokens(lifiTokens, chainId) {
  const list = lifiTokens?.tokens?.[chainId] || [];
  const out = {};
  for (const sym of TRACKED) {
    const t = list.find((x) => x.symbol === sym);
    if (t) out[sym] = { price: Number(t.priceUSD) || null, address: t.address, decimals: t.decimals };
  }
  return out;
}

export function chainRows(llamaChains, dexByChain, lifiTokens) {
  return CHAINS.map((c) => {
    const l = (llamaChains || []).find((x) => x.name === c.llama) || {};
    const d = dexByChain?.[c.llama] || {};
    return {
      ...c,
      tvl: typeof l.tvl === "number" ? l.tvl : null,
      dex24h: typeof d.total24h === "number" ? d.total24h : null,
      dexChange7d: typeof d.change_7d === "number" ? d.change_7d : null,
      tokens: pickTokens(lifiTokens, c.id),
    };
  });
}

export function usdcPeg(rows) {
  // spread of USDC prices across chains, in basis points (how far the stablecoin drifts per chain)
  const p = rows.map((r) => r.tokens.USDC?.price).filter((x) => typeof x === "number");
  if (p.length < 2) return null;
  return Math.round(((Math.max(...p) - Math.min(...p)) / Math.min(...p)) * 10000 * 10) / 10;
}

export function fmtPrice(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "—";
  return `$${v.toLocaleString("en-US", { maximumFractionDigits: v < 10 ? 4 : 0 })}`;
}

export function fmtUsd(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "—";
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(v < 10 ? 4 : 2)}`;
}

async function getJson(url) {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  return r.json();
}

export async function loadComparison() {
  const [llama, lifi, ...dex] = await Promise.allSettled([
    getJson("https://api.llama.fi/v2/chains"),
    getJson(`https://li.quest/v1/tokens?chains=${CHAINS.map((c) => c.id).join(",")}`),
    ...CHAINS.map((c) => getJson(`https://api.llama.fi/overview/dexs/${encodeURIComponent(c.llama)}?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true`)),
  ]);
  const dexByChain = {};
  CHAINS.forEach((c, i) => { if (dex[i].status === "fulfilled") dexByChain[c.llama] = dex[i].value; });
  return {
    rows: chainRows(llama.status === "fulfilled" ? llama.value : [], dexByChain, lifi.status === "fulfilled" ? lifi.value : {}),
    fetchedAt: new Date().toISOString(),
    partial: [llama, lifi, ...dex].some((x) => x.status === "rejected"),
  };
}
