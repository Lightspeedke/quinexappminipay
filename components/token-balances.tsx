"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Coins, RefreshCw, AlertCircle } from "lucide-react"
import { useTokenBalances } from "@/hooks/use-token-balances"
import { useWallet } from "@/hooks/use-wallet"

export function TokenBalances() {
  const { address, isConnected, isCorrectNetwork } = useWallet()
  const { balances, isLoading, error, refreshBalances } = useTokenBalances(address, isConnected, isCorrectNetwork)

  const formatBalance = (balance: string) => {
    const num = Number.parseFloat(balance)
    if (num === 0) return "0"
    if (num < 0.001) return "< 0.001"
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 3,
    })
  }

  if (!isConnected || !isCorrectNetwork) {
    return null
  }

  return (
    <Card className="border-2 border-accent/20 shadow-lg bg-gradient-to-br from-card to-accent/5">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-accent">
            <Coins className="h-5 w-5" />
            Token Balances
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={refreshBalances}
            disabled={isLoading}
            className="h-8 w-8 p-0 hover:bg-accent/10 text-accent"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </CardTitle>
        <CardDescription>Your QNX and cUSD balances on Celo</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* QNX Balance */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
            <div className="text-sm font-medium text-primary mb-2">QNX</div>
            {isLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <div className="text-2xl font-bold text-primary">{formatBalance(balances.qnx)}</div>
            )}
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20">
            <div className="text-sm font-medium text-accent mb-2">cUSD</div>
            {isLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <div className="text-2xl font-bold text-accent">{formatBalance(balances.cusd)}</div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-accent/20 space-y-2">
          <div className="flex justify-between text-sm p-2 rounded bg-muted/50">
            <span className="text-muted-foreground">QNX Balance:</span>
            <span className="font-mono font-semibold text-primary">
              {isLoading ? "..." : `${formatBalance(balances.qnx)} QNX`}
            </span>
          </div>
          <div className="flex justify-between text-sm p-2 rounded bg-muted/50">
            <span className="text-muted-foreground">cUSD Balance:</span>
            <span className="font-mono font-semibold text-accent">
              {isLoading ? "..." : `${formatBalance(balances.cusd)} cUSD`}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
