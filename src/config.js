// Everything the page needs to know about chains and the swap widget lives here.

export const FEE_COLLECTOR = "0xF09230db86A38e6fA8bB47e4736E6370Cfd0e064";

// Integrator id registered at portal.li.fi (fee wallet = FEE_COLLECTOR). The fee only
// takes effect once this id exists on the portal; until then swaps run with no fee.
export const INTEGRATOR = import.meta.env?.VITE_LIFI_INTEGRATOR || "multichain-swap-hub";
export const FEE = 0.005; // 0.5 %

export const CHAINS = [
  { id: 1, key: "eth", name: "Ethereum", llama: "Ethereum", gas: "ETH" },
  { id: 8453, key: "bas", name: "Base", llama: "Base", gas: "ETH" },
  { id: 42161, key: "arb", name: "Arbitrum", llama: "Arbitrum", gas: "ETH" },
  { id: 10, key: "opt", name: "Optimism", llama: "OP Mainnet", gas: "ETH" },
  { id: 137, key: "pol", name: "Polygon", llama: "Polygon", gas: "POL" },
];

export const TRACKED = ["USDC", "USDT", "ETH", "WETH", "WBTC", "DAI"];

const palette = (mode) => ({
  palette: {
    primary: { main: mode === "dark" ? "#D98A6C" : "#B5562F" },
    secondary: { main: mode === "dark" ? "#A9A59C" : "#6B665E" },
    ...(mode === "dark"
      ? { background: { default: "#1F1E1D", paper: "#2A2826" }, text: { primary: "#ECE9E2", secondary: "#A9A59C" } }
      : { background: { default: "#FBFAF7", paper: "#F3F0EA" }, text: { primary: "#1F1E1D", secondary: "#6B665E" } }),
  },
});

export function widgetConfig(theme) {
  return {
    integrator: INTEGRATOR,
    // LI.FI widget v4: the integrator fee lives in feeConfig (0.005 = 0.5 %), shown to the user before signing
    feeConfig: { fee: FEE, name: "Interface fee", showFeePercentage: true, showFeeTooltip: true },
    variant: "compact",
    appearance: theme,
    chains: { allow: CHAINS.map((c) => c.id) },
    fromChain: 8453,
    toChain: 42161,
    hiddenUI: { poweredBy: true, appearance: true },
    theme: {
      colorSchemes: { light: palette("light"), dark: palette("dark") },
      container: { borderRadius: "10px", boxShadow: "none", border: "1px solid var(--line)" },
      shape: { borderRadius: 6, borderRadiusSecondary: 6 },
      typography: { fontFamily: "Be Vietnam Pro, Segoe UI, sans-serif" },
    },
  };
}
