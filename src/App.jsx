import { useEffect, useMemo, useState } from "react";
import { LiFiWidget } from "@lifi/widget";
import { FEE, widgetConfig } from "./config.js";
import { fmtPrice, fmtUsd, loadComparison, usdcPeg } from "./data.js";

function useTheme() {
  const saved = () => {
    try { return localStorage.getItem("msh-theme"); } catch { return null; }
  };
  const [theme, setTheme] = useState(saved() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("msh-theme", theme); } catch { /* private mode */ }
  }, [theme]);
  return [theme, () => setTheme(theme === "dark" ? "light" : "dark")];
}

const pct = (v) => (typeof v === "number" ? `${v > 0 ? "+" : ""}${v.toFixed(1)}%` : "—");
const stable = (t) => (t && typeof t.price === "number" ? `$${t.price.toFixed(4)}` : "—");

function Comparison({ data, error }) {
  if (error) return <p className="note">Market data could not be loaded right now ({error}). The swap still works.</p>;
  if (!data) return <p className="note">Loading chain data…</p>;
  const peg = usdcPeg(data.rows);
  const maxTvl = Math.max(...data.rows.map((r) => r.tvl || 0));
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Chain</th>
              <th className="num">TVL</th>
              <th className="num">DEX volume 24 h</th>
              <th className="num">7 d</th>
              <th className="num">USDC</th>
              <th className="num">USDT</th>
              <th className="num">ETH</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <span className="chain">{r.name}</span>
                  <span className="bar" style={{ width: `${maxTvl && r.tvl ? Math.max(4, (r.tvl / maxTvl) * 100) : 0}%` }} />
                </td>
                <td className="num">{fmtUsd(r.tvl)}</td>
                <td className="num">{fmtUsd(r.dex24h)}</td>
                <td className={`num ${r.dexChange7d > 0 ? "up" : r.dexChange7d < 0 ? "down" : ""}`}>{pct(r.dexChange7d)}</td>
                <td className="num">{stable(r.tokens.USDC)}</td>
                <td className="num">{stable(r.tokens.USDT)}</td>
                <td className="num">{fmtPrice((r.tokens.ETH || r.tokens.WETH)?.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        {peg !== null && <>USDC price spread across these chains: <b>{peg} bp</b>. </>}
        Sources: DefiLlama (TVL, DEX volume), LI.FI (token prices). Loaded {new Date(data.fetchedAt).toLocaleString()}
        {data.partial ? " — some sources did not answer; blanks are shown as —." : "."}
      </p>
    </>
  );
}

export default function App() {
  const [theme, toggle] = useTheme();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { loadComparison().then(setData).catch((e) => setError(e.message)); }, []);
  const config = useMemo(() => widgetConfig(theme), [theme]);

  return (
    <>
      <header className="top">
        <div className="wrap row">
          <a className="brand" href="./"><img src="favicon.svg" alt="" width="22" height="22" /> Multichain Swap Hub</a>
          <button className="ghost" onClick={toggle} aria-label="Toggle colour theme">{theme === "dark" ? "Light" : "Dark"}</button>
        </div>
      </header>

      <main className="wrap">
        <section className="intro">
          <h1>Pick the chain first, then move your tokens.</h1>
          <p>
            Five EVM networks side by side — where the liquidity is, where trading happens, and whether stablecoins
            hold their peg — next to a swap and bridge that routes across DEXs and bridges for the best quote.
          </p>
        </section>

        <div className="grid">
          <section className="panel" aria-labelledby="cmp">
            <h2 id="cmp">Chain comparison</h2>
            <Comparison data={data} error={error} />
          </section>

          <section className="panel swap" aria-labelledby="swp">
            <h2 id="swp">Swap or bridge</h2>
            <LiFiWidget integrator={config.integrator} config={config} />
          </section>
        </div>

        <section className="panel faq">
          <h2>How it works</h2>
          <dl>
            <dt>Who holds my funds?</dt>
            <dd>You do. The widget builds the transaction and your wallet signs it; nothing passes through this site.</dd>
            <dt>What does it cost?</dt>
            <dd>Network gas, the DEX or bridge fee shown in the quote, a {FEE * 100}% interface fee that keeps this page running, and LI.FI's own 0.25% routing fee. Every fee is listed in the quote before you sign.</dd>
            <dt>Which chains?</dt>
            <dd>Ethereum, Base, Arbitrum, Optimism and Polygon. Routes and quotes come from the LI.FI aggregation API.</dd>
          </dl>
        </section>
      </main>

      <footer className="wrap foot">
        Open source · <a href="https://github.com/nguyenhuuthang1206-byte/multichain-swap-hub" target="_blank" rel="noreferrer">GitHub</a> · <a href="https://solana-depin-blinks.pulse-x402-gateway.workers.dev/" target="_blank" rel="noreferrer">Solana DePIN Blink</a> · <a href="https://t.me/akepo_depin_bot" target="_blank" rel="noreferrer">DePIN Telegram Bot</a> · <a href="https://pulse-x402-gateway.pulse-x402-gateway.workers.dev/" target="_blank" rel="noreferrer">x402 API</a> · Not financial advice.
      </footer>
    </>
  );
}
