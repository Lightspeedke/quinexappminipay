"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Gift, Clock, CheckCircle } from "lucide-react"
import { useFaucetClaim } from "@/hooks/use-faucet-claim"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"
import { config } from "@/lib/config"
import { formatUnits } from "viem"

export function ClaimCard({ onClaimSuccess }: { onClaimSuccess?: () => void }) {
  const { address, isConnected, isCorrectNetwork } = useWallet()
  const { canClaim, secondsUntilClaim, isLoading, isClaiming, claimTokens } = useFaucetClaim(
    address,
    isConnected,
    isCorrectNetwork,
  )
  const { toast } = useToast()

  const handleClaim = async () => {
    try {
      const hash = await claimTokens()
      toast({
        title: "Claim Successful!",
        description: `Successfully claimed ${formatUnits(BigInt(config.dailyClaimAmount), 18)} QNX tokens`,
      })
      // Refresh balances in parent component
      onClaimSuccess?.()
    } catch (error) {
      toast({
        title: "Claim Failed",
        description: error instanceof Error ? error.message : "Failed to claim tokens",
        variant: "destructive",
      })
    }
  }

  const formatCountdown = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    }
    if (minutes > 0) {
      return `${minutes}m ${secs}s`
    }
    return `${secs}s`
  }

  if (!isConnected || !isCorrectNetwork) {
    return null
  }

  return (
    <Card className="border-2 border-green-200 shadow-lg bg-gradient-to-br from-card to-green-50/30">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-green-600">
          <Gift className="h-5 w-5" />
          Daily Claim
        </CardTitle>
        <CardDescription>Claim 10 QNX tokens every 24 hours</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="text-center py-6">
            <div className="text-sm text-muted-foreground">Checking claim status...</div>
          </div>
        ) : canClaim ? (
          <div className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700 font-medium">
                You can claim 10 QNX tokens now!
              </AlertDescription>
            </Alert>
            <Button
              onClick={handleClaim}
              disabled={isClaiming}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-6 text-lg shadow-lg transform transition-transform hover:scale-105"
              size="lg"
            >
              {isClaiming ? "Claiming..." : "🎁 Claim 10 QNX"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert className="border-amber-200 bg-amber-50">
              <Clock className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700">
                Next claim available in:{" "}
                <span className="font-mono font-bold text-lg text-amber-800 bg-amber-100 px-2 py-1 rounded">
                  {formatCountdown(secondsUntilClaim)}
                </span>
              </AlertDescription>
            </Alert>
            <Button disabled className="w-full opacity-50" size="lg">
              ⏰ Claim 10 QNX
            </Button>
          </div>
        )}

        <div className="text-xs text-muted-foreground text-center p-2 bg-muted/30 rounded">
          Daily limit: 10 QNX per wallet per 24 hours
        </div>
      </CardContent>
    </Card>
  )
}
