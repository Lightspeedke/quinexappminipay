"use client"

import { WalletConnection } from "@/components/wallet-connection"
import { TokenBalances } from "@/components/token-balances"
import { ClaimCard } from "@/components/claim-card"
import { SwapCard } from "@/components/swap-card"
import { Toaster } from "@/components/ui/toaster"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useTokenBalances } from "@/hooks/use-token-balances"
import { useWallet } from "@/hooks/use-wallet"
import Image from "next/image"
import { Coins, Gift, ArrowLeftRight, Twitter, MessageCircle } from "lucide-react"

export default function Home() {
  const { address, isConnected, isCorrectNetwork } = useWallet()
  const { refreshBalances } = useTokenBalances(address, isConnected, isCorrectNetwork)

  const handleTransactionSuccess = () => {
    // Refresh token balances after successful claim or swap
    refreshBalances()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 p-4">
      <div className="mx-auto max-w-md space-y-6">
        <div className="text-center space-y-3 py-4">
          <div className="flex justify-center items-center mb-3">
            <Image
              src="/logo.png"
              alt="QUINEX Logo"
              width={60}
              height={60}
              className="rounded-full shadow-lg shadow-primary/20"
            />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            QUINEX
          </h1>
          <p className="text-muted-foreground text-sm">Claim QNX tokens and swap on Celo</p>
          <div className="w-12 h-0.5 bg-gradient-to-r from-primary to-accent mx-auto rounded-full"></div>
        </div>

        <WalletConnection />

        <Tabs defaultValue="balances" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
            <TabsTrigger
              value="balances"
              className="flex items-center gap-2 text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-black data-[state=active]:font-semibold"
            >
              <Coins className="w-4 h-4" />
              <span className="hidden sm:inline">Balances</span>
            </TabsTrigger>
            <TabsTrigger
              value="claim"
              className="flex items-center gap-2 text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-black data-[state=active]:font-semibold"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Claim</span>
            </TabsTrigger>
            <TabsTrigger
              value="swap"
              className="flex items-center gap-2 text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-black data-[state=active]:font-semibold"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span className="hidden sm:inline">Swap</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="balances" className="space-y-4">
            <TokenBalances />
          </TabsContent>

          <TabsContent value="claim" className="space-y-4">
            <ClaimCard onClaimSuccess={handleTransactionSuccess} />
          </TabsContent>

          <TabsContent value="swap" className="space-y-4">
            <SwapCard onSwapSuccess={handleTransactionSuccess} />
          </TabsContent>
        </Tabs>

        <div className="text-center space-y-4 pt-6 pb-4">
          <div className="w-12 h-0.5 bg-gradient-to-r from-primary to-accent mx-auto rounded-full"></div>
          <p className="text-sm text-muted-foreground font-medium">Follow us on</p>
          <div className="flex justify-center items-center gap-4">
            <a
              href="https://x.com/quinextoken?t=oOlzYMQjf8Qj8Leehv9fmw&s=09"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 hover:from-primary/20 hover:to-accent/20 transition-all duration-200 text-foreground hover:text-primary"
            >
              <Twitter className="w-4 h-4" />
              <span className="text-sm font-medium">X</span>
            </a>
            <a
              href="https://t.me/QUiNEXtoken"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 hover:from-primary/20 hover:to-accent/20 transition-all duration-200 text-foreground hover:text-primary"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Telegram</span>
            </a>
          </div>
        </div>
      </div>
      <Toaster />
    </main>
  )
}
