"use client"

import { useState, useEffect, useCallback } from "react"
import { formatUnits } from "viem"
import { publicClient } from "@/lib/viem"
import { config } from "@/lib/config"
import { erc20Abi } from "@/lib/abis/erc20"
import type { TokenBalance } from "@/lib/types"

export function useTokenBalances(address: `0x${string}` | null, isConnected: boolean, isCorrectNetwork: boolean) {
  const [balances, setBalances] = useState<TokenBalance>({
    qnx: "0",
    cusd: "0",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBalances = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork) {
      setBalances({ qnx: "0", cusd: "0" })
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Fetch both token balances in parallel
      const [qnxBalance, cusdBalance] = await Promise.all([
        publicClient.readContract({
          address: config.addresses.qnx,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [address],
        }),
        publicClient.readContract({
          address: config.addresses.cusd,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [address],
        }),
      ])

      // Format balances (both tokens use 18 decimals)
      setBalances({
        qnx: formatUnits(qnxBalance, 18),
        cusd: formatUnits(cusdBalance, 18),
      })
    } catch (err) {
      console.error("Failed to fetch token balances:", err)
      setError("Failed to fetch balances")
    } finally {
      setIsLoading(false)
    }
  }, [address, isConnected, isCorrectNetwork])

  // Fetch balances when dependencies change
  useEffect(() => {
    fetchBalances()
  }, [fetchBalances])

  // Refresh balances function for manual updates
  const refreshBalances = useCallback(() => {
    fetchBalances()
  }, [fetchBalances])

  return {
    balances,
    isLoading,
    error,
    refreshBalances,
  }
}
