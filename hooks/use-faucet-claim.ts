"use client"

import { useState, useEffect, useCallback } from "react"
import { createWalletClientFromWindow, publicClient } from "@/lib/viem"
import { config } from "@/lib/config"
import { faucetAbi } from "@/lib/abis/faucet"
import type { ClaimState } from "@/lib/types"

export function useFaucetClaim(address: `0x${string}` | null, isConnected: boolean, isCorrectNetwork: boolean) {
  const [claimState, setClaimState] = useState<ClaimState>({
    canClaim: false,
    secondsUntilClaim: 0,
    isLoading: false,
  })
  const [isClaiming, setIsClaiming] = useState(false)

  // Fetch claim status from contract
  const fetchClaimStatus = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork) {
      setClaimState({
        canClaim: false,
        secondsUntilClaim: 0,
        isLoading: false,
      })
      return
    }

    setClaimState((prev) => ({ ...prev, isLoading: true }))

    try {
      const secondsUntilClaim = await publicClient.readContract({
        address: config.addresses.faucet,
        abi: faucetAbi,
        functionName: "secondsUntilClaim",
        args: [address],
      })

      const seconds = Number(secondsUntilClaim)
      setClaimState({
        canClaim: seconds === 0,
        secondsUntilClaim: seconds,
        isLoading: false,
      })
    } catch (error) {
      console.error("Failed to fetch claim status:", error)
      setClaimState({
        canClaim: false,
        secondsUntilClaim: 0,
        isLoading: false,
      })
    }
  }, [address, isConnected, isCorrectNetwork])

  // Claim tokens from faucet
  const claimTokens = useCallback(async () => {
    if (!address || !isConnected || !isCorrectNetwork || !claimState.canClaim) {
      throw new Error("Cannot claim at this time")
    }

    setIsClaiming(true)

    try {
      const walletClient = createWalletClientFromWindow()

      const hash = await walletClient.writeContract({
        address: config.addresses.faucet,
        abi: faucetAbi,
        functionName: "claim",
        account: address,
      })

      // Wait for transaction confirmation
      await publicClient.waitForTransactionReceipt({ hash })

      // Refresh claim status after successful claim
      await fetchClaimStatus()

      return hash
    } catch (error) {
      console.error("Failed to claim tokens:", error)
      throw error
    } finally {
      setIsClaiming(false)
    }
  }, [address, isConnected, isCorrectNetwork, claimState.canClaim, fetchClaimStatus])

  // Fetch claim status on mount and when dependencies change
  useEffect(() => {
    fetchClaimStatus()
  }, [fetchClaimStatus])

  // Set up countdown timer
  useEffect(() => {
    if (claimState.secondsUntilClaim <= 0) return

    const interval = setInterval(() => {
      setClaimState((prev) => {
        const newSeconds = Math.max(0, prev.secondsUntilClaim - 1)
        return {
          ...prev,
          secondsUntilClaim: newSeconds,
          canClaim: newSeconds === 0,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [claimState.secondsUntilClaim])

  return {
    ...claimState,
    isClaiming,
    claimTokens,
    refreshClaimStatus: fetchClaimStatus,
  }
}
