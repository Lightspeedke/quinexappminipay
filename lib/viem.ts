import { createPublicClient, createWalletClient, custom, http } from "viem"
import { celoMainnet } from "./config"

// Public client for reading blockchain data
export const publicClient = createPublicClient({
  chain: celoMainnet,
  transport: http(),
})

// Wallet client for transactions (will be created when wallet is connected)
export const createWalletClientFromWindow = () => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No ethereum provider found")
  }

  return createWalletClient({
    chain: celoMainnet,
    transport: custom(window.ethereum),
  })
}

// Helper to check if we're on the correct network
export const isCorrectNetwork = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !window.ethereum) {
    return false
  }

  try {
    const chainId = await window.ethereum.request({ method: "eth_chainId" })
    return Number.parseInt(chainId, 16) === celoMainnet.id
  } catch {
    return false
  }
}

// Helper to switch to Celo mainnet
export const switchToCeloMainnet = async (): Promise<void> => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No ethereum provider found")
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: `0x${celoMainnet.id.toString(16)}` }],
    })
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask/MiniPay
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: `0x${celoMainnet.id.toString(16)}`,
            chainName: celoMainnet.name,
            nativeCurrency: celoMainnet.nativeCurrency,
            rpcUrls: [celoMainnet.rpcUrls.default.http[0]],
            blockExplorerUrls: [celoMainnet.blockExplorers.default.url],
          },
        ],
      })
    } else {
      throw switchError
    }
  }
}
