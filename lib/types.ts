// Type definitions for the QUINEX MiniPay app
export interface WalletState {
  isConnected: boolean
  address: `0x${string}` | null
  isCorrectNetwork: boolean
}

export interface TokenBalance {
  qnx: string
  cusd: string // Updated from usdc to cusd
}

export interface ClaimState {
  canClaim: boolean
  secondsUntilClaim: number
  isLoading: boolean
}

export interface SwapState {
  amountIn: string
  isApproving: boolean
  isSwapping: boolean
  needsApproval: boolean
}

// Extend window object for ethereum provider
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, callback: (...args: any[]) => void) => void
      removeListener: (event: string, callback: (...args: any[]) => void) => void
    }
  }
}
