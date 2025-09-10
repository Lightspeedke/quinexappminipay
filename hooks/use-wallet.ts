"use client"

import { useState, useEffect, useCallback } from "react"
import { isCorrectNetwork, switchToCeloMainnet } from "@/lib/viem"
import type { WalletState } from "@/lib/types"

export function useWallet() {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    address: null,
    isCorrectNetwork: false,
  })
  const [isConnecting, setIsConnecting] = useState(false)

  const isWalletAvailable =
    typeof window !== "undefined" &&
    (!!window.ethereum ||
      !!window.walletConnect ||
      // Check for MiniPay specifically
      (window.ethereum && window.ethereum.isMiniPay))

  const connectWallet = useCallback(async () => {
    if (!isWalletAvailable) {
      throw new Error("No wallet found. Please install MiniPay, MetaMask, or use WalletConnect.")
    }

    setIsConnecting(true)
    try {
      let accounts: string[] = []

      if (window.ethereum) {
        accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        })
      } else {
        throw new Error("No Ethereum wallet found")
      }

      if (accounts.length === 0) {
        throw new Error("No accounts found")
      }

      const address = accounts[0] as `0x${string}`
      const correctNetwork = await isCorrectNetwork()

      setWalletState({
        isConnected: true,
        address,
        isCorrectNetwork: correctNetwork,
      })

      // If not on correct network, prompt to switch
      if (!correctNetwork) {
        await switchToCeloMainnet()
        setWalletState((prev) => ({ ...prev, isCorrectNetwork: true }))
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      throw error
    } finally {
      setIsConnecting(false)
    }
  }, [isWalletAvailable])

  // Switch network function
  const switchNetwork = useCallback(async () => {
    try {
      await switchToCeloMainnet()
      setWalletState((prev) => ({ ...prev, isCorrectNetwork: true }))
    } catch (error) {
      console.error("Failed to switch network:", error)
      throw error
    }
  }, [])

  // Check wallet connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (!isWalletAvailable || !window.ethereum) return

      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        })

        if (accounts.length > 0) {
          const address = accounts[0] as `0x${string}`
          const correctNetwork = await isCorrectNetwork()

          setWalletState({
            isConnected: true,
            address,
            isCorrectNetwork: correctNetwork,
          })
        }
      } catch (error) {
        console.error("Failed to check wallet connection:", error)
      }
    }

    checkConnection()
  }, [isWalletAvailable])

  // Listen for account and network changes
  useEffect(() => {
    if (!isWalletAvailable || !window.ethereum) return

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setWalletState({
          isConnected: false,
          address: null,
          isCorrectNetwork: false,
        })
      } else {
        setWalletState((prev) => ({
          ...prev,
          address: accounts[0] as `0x${string}`,
        }))
      }
    }

    const handleChainChanged = async () => {
      const correctNetwork = await isCorrectNetwork()
      setWalletState((prev) => ({ ...prev, isCorrectNetwork: correctNetwork }))
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [isWalletAvailable])

  return {
    ...walletState,
    isWalletAvailable,
    isConnecting,
    connectWallet,
    switchNetwork,
  }
}
