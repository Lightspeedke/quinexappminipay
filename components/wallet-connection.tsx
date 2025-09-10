"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, AlertTriangle, CheckCircle, Smartphone } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"

export function WalletConnection() {
  const { isConnected, address, isCorrectNetwork, isWalletAvailable, isConnecting, connectWallet, switchNetwork } =
    useWallet()
  const { toast } = useToast()

  const handleConnect = async () => {
    try {
      await connectWallet()
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to your wallet",
      })
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect wallet",
        variant: "destructive",
      })
    }
  }

  const handleSwitchNetwork = async () => {
    try {
      await switchNetwork()
      toast({
        title: "Network Switched",
        description: "Successfully switched to Celo Mainnet",
      })
    } catch (error) {
      toast({
        title: "Network Switch Failed",
        description: error instanceof Error ? error.message : "Failed to switch network",
        variant: "destructive",
      })
    }
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  if (!isWalletAvailable) {
    return (
      <Card className="border-2 border-destructive/20 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Wallet className="h-5 w-5" />
            Wallet Required
          </CardTitle>
          <CardDescription>Please install MiniPay, MetaMask, or use WalletConnect to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="border-destructive/30 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription>
              This app requires a Web3 wallet. Please install MiniPay (recommended for mobile), MetaMask, or use
              WalletConnect to connect your mobile wallet.
            </AlertDescription>
          </Alert>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Smartphone className="h-4 w-4" />
              <span>Mobile users: Use MiniPay or WalletConnect</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!isConnected) {
    return (
      <Card className="border-2 border-primary/20 shadow-lg bg-gradient-to-br from-card to-secondary/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-primary">
            <Wallet className="h-5 w-5" />
            Connect Wallet
          </CardTitle>
          <CardDescription>
            Connect your wallet to start using QUINEX MiniPay (MiniPay, MetaMask, or WalletConnect supported)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleConnect}
            disabled={isConnecting}
            className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-black font-semibold py-6 text-lg shadow-lg border-0"
          >
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Supports MiniPay, MetaMask, and WalletConnect
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-green-200 shadow-lg bg-gradient-to-br from-card to-green-50/30">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-green-600">
          <CheckCircle className="h-5 w-5" />
          Wallet Connected
        </CardTitle>
        <CardDescription className="font-mono text-sm">Address: {formatAddress(address!)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isCorrectNetwork && (
          <Alert className="border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="flex items-center justify-between">
              <span>Please switch to Celo Mainnet</span>
              <Button
                size="sm"
                onClick={handleSwitchNetwork}
                variant="outline"
                className="border-amber-300 text-amber-700 hover:bg-amber-100 bg-transparent"
              >
                Switch Network
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {isCorrectNetwork && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">Connected to Celo Mainnet</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
