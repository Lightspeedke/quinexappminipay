"use client"

import { useState, useEffect, useCallback } from "react"
import { parseUnits } from "viem"
import { createWalletClientFromWindow, publicClient } from "@/lib/viem"
import { config } from "@/lib/config"
import { erc20Abi } from "@/lib/abis/erc20"
import { swapRouter02Abi } from "@/lib/abis/uniswap"
import type { SwapState } from "@/lib/types"

export type Token = {
  address: `0x${string}`
  symbol: string
  name: string
  decimals: number
}

export type SwapPair = {
  tokenIn: Token
  tokenOut: Token
}

export const TOKENS: Record<string, Token> = {
  QNX: {
    address: config.addresses.qnx,
    symbol: "QNX",
    name: "QUINEX",
    decimals: 18,
  },
  CUSD: {
    address: config.addresses.cusd,
    symbol: "cUSD",
    name: "Celo Dollar",
    decimals: 18,
  },
}

export const SWAP_PAIRS: SwapPair[] = [
  { tokenIn: TOKENS.QNX, tokenOut: TOKENS.CUSD },
  { tokenIn: TOKENS.CUSD, tokenOut: TOKENS.QNX },
]

export function useSwap(address: `0x${string}` | null, isConnected: boolean, isCorrectNetwork: boolean) {
  const [swapState, setSwapState] = useState<SwapState & { selectedPair: SwapPair }>({
    amountIn: "10",
    isApproving: false,
    isSwapping: false,
    needsApproval: false,
    selectedPair: SWAP_PAIRS[0], // Default to QNX → cUSD
  })

  const setSwapPair = useCallback((pair: SwapPair) => {
    setSwapState((prev) => ({
      ...prev,
      selectedPair: pair,
      amountIn: "10", // Reset amount when changing pairs
    }))
  }, [])

  const reverseSwapDirection = useCallback(() => {
    setSwapState((prev) => ({
      ...prev,
      selectedPair: {
        tokenIn: prev.selectedPair.tokenOut,
        tokenOut: prev.selectedPair.tokenIn,
      },
      amountIn: "10", // Reset amount when reversing
    }))
  }, [])

  const checkApproval = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork || !swapState.amountIn) {
      setSwapState((prev) => ({ ...prev, needsApproval: false }))
      return
    }

    try {
      const { tokenIn } = swapState.selectedPair
      const amountInWei = parseUnits(swapState.amountIn, tokenIn.decimals)

      const allowance = await publicClient.readContract({
        address: tokenIn.address,
        abi: erc20Abi,
        functionName: "allowance",
        args: [address, config.addresses.swapRouter02],
      })

      setSwapState((prev) => ({
        ...prev,
        needsApproval: allowance < amountInWei,
      }))
    } catch (error) {
      console.error("Failed to check allowance:", error)
      setSwapState((prev) => ({ ...prev, needsApproval: true }))
    }
  }, [address, isConnected, isCorrectNetwork, swapState.amountIn, swapState.selectedPair])

  const approveTokens = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork || !swapState.amountIn) {
      throw new Error("Cannot approve at this time")
    }

    setSwapState((prev) => ({ ...prev, isApproving: true }))

    try {
      const walletClient = createWalletClientFromWindow()
      const { tokenIn } = swapState.selectedPair
      const amountInWei = parseUnits(swapState.amountIn, tokenIn.decimals)

      const hash = await walletClient.writeContract({
        address: tokenIn.address,
        abi: erc20Abi,
        functionName: "approve",
        args: [config.addresses.swapRouter02, amountInWei],
        account: address,
      })

      await publicClient.waitForTransactionReceipt({ hash })
      await checkApproval()

      return hash
    } catch (error) {
      console.error("Failed to approve tokens:", error)
      throw error
    } finally {
      setSwapState((prev) => ({ ...prev, isApproving: false }))
    }
  }, [address, isConnected, isCorrectNetwork, swapState.amountIn, swapState.selectedPair, checkApproval])

  const executeSwap = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork || !swapState.amountIn || swapState.needsApproval) {
      throw new Error("Cannot swap at this time")
    }

    setSwapState((prev) => ({ ...prev, isSwapping: true }))

    try {
      const walletClient = createWalletClientFromWindow()
      const { tokenIn, tokenOut } = swapState.selectedPair
      const amountInWei = parseUnits(swapState.amountIn, tokenIn.decimals)

      const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200)

      const swapParams = {
        tokenIn: tokenIn.address,
        tokenOut: tokenOut.address,
        fee: config.uniswap.fee,
        recipient: address,
        deadline,
        amountIn: amountInWei,
        amountOutMinimum: 0n,
        sqrtPriceLimitX96: 0n,
      }

      const hash = await walletClient.writeContract({
        address: config.addresses.swapRouter02,
        abi: swapRouter02Abi,
        functionName: "exactInputSingle",
        args: [swapParams],
        account: address,
      })

      const receipt = await publicClient.waitForTransactionReceipt({ hash })
      setSwapState((prev) => ({ ...prev, amountIn: "10" }))

      return { hash, receipt }
    } catch (error) {
      console.error("Failed to execute swap:", error)
      throw error
    } finally {
      setSwapState((prev) => ({ ...prev, isSwapping: false }))
    }
  }, [address, isConnected, isCorrectNetwork, swapState.amountIn, swapState.needsApproval, swapState.selectedPair])

  const setAmountIn = useCallback((amount: string) => {
    setSwapState((prev) => ({ ...prev, amountIn: amount }))
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      checkApproval()
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [checkApproval])

  return {
    ...swapState,
    setAmountIn,
    setSwapPair,
    reverseSwapDirection,
    approveTokens,
    executeSwap,
    checkApproval,
  }
}
