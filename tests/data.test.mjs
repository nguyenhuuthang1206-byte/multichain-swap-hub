import assert from "node:assert/strict";
import test from "node:test";
import { chainRows, fmtPrice, fmtUsd, pickTokens, usdcPeg } from "../src/data.js";
import { CHAINS, FEE, FEE_COLLECTOR, widgetConfig } from "../src/config.js";

const lifi = {
  tokens: {
    8453: [{ symbol: "USDC", priceUSD: "0.9998", address: "0x8335", decimals: 6 }, { symbol: "ETH", priceUSD: "3100", address: "0x0", decimals: 18 }],
    42161: [{ symbol: "USDC", priceUSD: "1.0004", address: "0xaf88", decimals: 6 }],
  },
};

test("widget config: 0.5 % fee, five EVM chains, Base to Arbitrum by default", () => {
  const c = widgetConfig("dark");
  assert.equal(c.feeConfig.fee, 0.005);
  assert.equal(c.hiddenUI.poweredBy, true);
  assert.ok(c.theme.colorSchemes.dark.palette.primary.main);
  assert.equal(FEE, 0.005);
  assert.deepEqual(c.chains.allow, [1, 8453, 42161, 10, 137]);
  assert.equal(c.fromChain, 8453);
  assert.match(FEE_COLLECTOR, /^0x[0-9a-fA-F]{40}$/);
});

test("rows merge DefiLlama and LI.FI data per chain and tolerate missing sources", () => {
  const rows = chainRows([{ name: "Base", tvl: 3.2e9 }], { Base: { total24h: 8e8, change_7d: -4.2 } }, lifi);
  assert.equal(rows.length, CHAINS.length);
  const base = rows.find((r) => r.id === 8453);
  assert.equal(base.tvl, 3.2e9);
  assert.equal(base.dex24h, 8e8);
  assert.equal(base.tokens.USDC.price, 0.9998);
  const eth = rows.find((r) => r.id === 1);
  assert.equal(eth.tvl, null);
  assert.deepEqual(eth.tokens, {});
});

test("USDC spread in basis points and USD formatting", () => {
  const rows = chainRows([], {}, lifi);
  assert.equal(usdcPeg(rows), 6);
  assert.equal(usdcPeg([]), null);
  assert.equal(fmtUsd(3.2e9), "$3.20B");
  assert.equal(fmtUsd(8.1e5), "$810.0K");
  assert.equal(fmtUsd(null), "—");
  assert.equal(fmtPrice(1412.37), "$1,412");
  assert.equal(fmtPrice(0.99981), "$0.9998");
  assert.equal(Object.keys(pickTokens(lifi, 999)).length, 0);
});
