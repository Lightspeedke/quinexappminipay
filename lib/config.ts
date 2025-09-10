// Configuration for QUINEX MiniPay Mini App on Celo Mainnet
export const config = {
  // Network configuration
  chainId: Number.parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "42220"),
  chainName: process.env.NEXT_PUBLIC_CHAIN || "celo-mainnet",

  // WalletConnect project ID
  walletConnect: {
    projectId: "5e8305937840e562f9451c9f86757cad",
  },

  // Token addresses
  addresses: {
    qnx: (process.env.NEXT_PUBLIC_QNX_ADDRESS as `0x${string}`) || "0x029A50BC15da765Dc45861e416AD9644f87e52Ec",
    faucet: (process.env.NEXT_PUBLIC_FAUCET_ADDRESS as `0x${string}`) || "0xa047b393bA7d8ba783f94b26a52c462784F856AD",
    usdc: (process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`) || "0xcebA9300f2b948710d2653dD7B07f33A8B32118C",
    cusd: (process.env.NEXT_PUBLIC_CUSD_ADDRESS as `0x${string}`) || "0x765DE816845861e75A25fCA122bb6898B8B1282a",
    universalRouter:
      (process.env.NEXT_PUBLIC_UNI_V3_UNIVERSAL_ROUTER as `0x${string}`) ||
      "0x643770E279d5D0733F21d6DC03A8efbABf3255B4",
    swapRouter02:
      (process.env.NEXT_PUBLIC_UNI_V3_SWAPROUTER02 as `0x${string}`) || "0x5615CDAb10dc425a742d643d949a7F474C01abc4",
  },

  // Uniswap configuration
  uniswap: {
    fee: Number.parseInt(process.env.NEXT_PUBLIC_UNI_V3_FEE || "10000"), // 1%
  },

  // App constants
  dailyClaimAmount: "10000000000000000000", // 10 QNX with 18 decimals
} as const

// Celo mainnet RPC configuration
export const celoMainnet = {
  id: 42220,
  name: "Celo",
  network: "celo",
  nativeCurrency: {
    decimals: 18,
    name: "Celo",
    symbol: "CELO",
  },
  rpcUrls: {
    default: {
      http: ["https://forno.celo.org"],
    },
    public: {
      http: ["https://forno.celo.org"],
    },
  },
  blockExplorers: {
    default: { name: "Celoscan", url: "https://celoscan.io" },
  },
} as const
