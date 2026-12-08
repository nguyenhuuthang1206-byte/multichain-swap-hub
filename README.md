# Multichain Swap Hub

Compare five EVM networks side by side — TVL, 24 h DEX volume and the price of USDC, USDT and ETH on each — then swap
or bridge on the same page.

**Live:** https://nguyenhuuthang1206-byte.github.io/multichain-swap-hub/

## What is on the page
- **Chain comparison** for Ethereum, Base, Arbitrum, Optimism and Polygon. TVL and DEX volume come from DefiLlama,
  token prices from the LI.FI token API, all fetched in the browser when the page opens. The USDC spread line shows how
  far the stablecoin's price drifts between chains, in basis points.
- **Swap or bridge** with the [LI.FI widget](https://github.com/lifinance/widget): routes across DEXs and bridges, the
  user's own wallet signs every transaction, nothing passes through this site.

## Fees
The widget adds a 0.5 % interface fee (`feeConfig.fee = 0.005` in `src/config.js`), shown in the quote before the user
signs, next to LI.FI's own 0.25 % routing fee. It is collected through the integrator `multichain-swap-hub` registered on the LI.FI partner portal, paid to the integrator's EVM wallet.

## Run, test, build
```bash
npm install
npm test          # data helpers and widget config
npm run dev       # http://localhost:5173/multichain-swap-hub/
npm run build     # writes the static site to docs/ (served by GitHub Pages from main /docs)
```
Set `VITE_LIFI_INTEGRATOR=<your id>` before `npm run build` to use another integrator id.

## License
MIT
