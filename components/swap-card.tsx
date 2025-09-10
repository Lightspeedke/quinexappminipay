"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowDownUp, ChevronDown, ExternalLink } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"
import { useState, useEffect } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "@/hooks/use-toast"

const TOKENS = {
  QNX: {
    symbol: "QNX",
    name: "Quinex",
    address: process.env.NEXT_PUBLIC_QNX_ADDRESS || "0x029A50BC15da765Dc45861e416AD9644f87e52Ec",
    decimals: 18,
    logo: "/logo.png",
  },
  CUSD: {
    symbol: "cUSD",
    name: "Celo Dollar",
    address: process.env.NEXT_PUBLIC_CUSD_ADDRESS || "0x765DE816845861e75A25fCA122bb6898B8B1282a",
    decimals: 18,
    logo: "https://cryptologos.cc/logos/celo-celo-logo.png",
  },
  CUSDC: {
    symbol: "cUSDC",
    name: "Celo USD Coin",
    address: process.env.NEXT_PUBLIC_USDC_ADDRESS || "0xcebA9300f2b948710d2653dD7B07f33A8B32118C",
    decimals: 6,
    logo: "/cusdc-logo.png",
  },
}

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transfer(address to, uint256 amount) returns (bool)",
]

const UNISWAP_V3_ROUTER_ABI = [
  "function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) external payable returns (uint256 amountOut)",
]

interface PoolData {
  data: {
    attributes: {
      base_token_price_usd: string
      quote_token_price_usd: string
      base_token_price_quote_token: string
      quote_token_price_base_token: string
    }
  }
}

export function SwapCard({ onSwapSuccess }: { onSwapSuccess?: () => void }) {
  const { address, isConnected, isCorrectNetwork, signer } = useWallet()
  const [fromToken, setFromToken] = useState<keyof typeof TOKENS>("QNX")
  const [toToken, setToToken] = useState<keyof typeof TOKENS>("CUSDC")
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [exchangeRate, setExchangeRate] = useState<number>(0)
  const [isLoadingPrice, setIsLoadingPrice] = useState(false)
  const [priceError, setPriceError] = useState<string | null>(null)

  const fetchPrice = async () => {
    setIsLoadingPrice(true)
    setPriceError(null)
    try {
      const response = await fetch(
        "https://api.geckoterminal.com/api/v2/networks/celo/pools/0x14a23cddba88a0f2c1d83b5d43f36d58b0a0aef5",
      )

      if (!response.ok) {
        throw new Error("Failed to fetch price data")
      }

      const data: PoolData = await response.json()

      // Get the exchange rate based on which direction we're swapping
      let rate = 0
      if (fromToken === "QNX" && toToken === "CUSD") {
        rate = Number.parseFloat(data.data.attributes.base_token_price_quote_token)
      } else if (fromToken === "CUSD" && toToken === "QNX") {
        rate = Number.parseFloat(data.data.attributes.quote_token_price_base_token)
      } else if (fromToken === "QNX" && toToken === "CUSDC") {
        rate = Number.parseFloat(data.data.attributes.base_token_price_quote_token)
      } else if (fromToken === "CUSDC" && toToken === "QNX") {
        rate = Number.parseFloat(data.data.attributes.quote_token_price_base_token)
      }

      setExchangeRate(rate)
      console.log("[v0] Fetched exchange rate:", rate)
    } catch (error) {
      console.error("[v0] Error fetching price:", error)
      setPriceError("Failed to fetch current price")
      setExchangeRate(0)
    } finally {
      setIsLoadingPrice(false)
    }
  }

  useEffect(() => {
    fetchPrice()
    // Set up interval to refresh price every 30 seconds
    const interval = setInterval(fetchPrice, 30000)
    return () => clearInterval(interval)
  }, [fromToken, toToken])

  useEffect(() => {
    if (fromAmount && exchangeRate > 0) {
      const calculatedAmount = (Number.parseFloat(fromAmount) * exchangeRate).toFixed(6)
      setToAmount(calculatedAmount)
    } else {
      setToAmount("")
    }
  }, [fromAmount, exchangeRate])

  const handleSwapTokens = () => {
    const tempToken = fromToken
    const tempAmount = fromAmount
    setFromToken(toToken)
    setToToken(tempToken)
    setFromAmount(toAmount)
    setToAmount(tempAmount)
  }

  const handleSwap = () => {
    if (!fromAmount) {
      toast({
        title: "Error",
        description: "Please enter an amount to swap",
        variant: "destructive",
      })
      return
    }

    // Open Uniswap in new tab
    window.open("https://app.uniswap.org/swap", "_blank")

    toast({
      title: "Opening Uniswap",
      description: "Redirecting to Uniswap for token swap",
    })
  }

  if (!isConnected || !isCorrectNetwork) {
    return (
      <Card className="border-2 border-primary/20 shadow-lg bg-gradient-to-br from-card to-primary/5">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-primary">
            <ArrowDownUp className="h-5 w-5" />
            Swap Tokens
          </CardTitle>
          <CardDescription>
            {!isConnected
              ? "Connect your wallet to start swapping"
              : !isCorrectNetwork
                ? "Switch to Celo Mainnet to swap tokens"
                : "Loading swap interface..."}
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-primary/20 shadow-lg bg-gradient-to-br from-card to-primary/5">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-primary">
          <ArrowDownUp className="h-5 w-5" />
          Swap Tokens
        </CardTitle>
        <CardDescription>Trade tokens on Uniswap via Celo Network</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* From Token */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">From</label>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-32 justify-between bg-transparent">
                  <div className="flex items-center gap-2">
                    <img
                      src={TOKENS[fromToken].logo || "/placeholder.svg"}
                      alt={TOKENS[fromToken].symbol}
                      className="w-5 h-5 rounded-full"
                    />
                    {TOKENS[fromToken].symbol}
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(TOKENS).map(([key, token]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => setFromToken(key as keyof typeof TOKENS)}
                    disabled={key === toToken}
                  >
                    <div className="flex items-center gap-2">
                      <img src={token.logo || "/placeholder.svg"} alt={token.symbol} className="w-5 h-5 rounded-full" />
                      <span>{token.symbol}</span>
                      <span className="text-muted-foreground text-sm">{token.name}</span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Input
              type="number"
              placeholder="0.0"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="icon"
            onClick={handleSwapTokens}
            className="rounded-full border-primary/20 hover:border-primary hover:bg-primary/10 bg-transparent"
          >
            <ArrowDownUp className="h-4 w-4" />
          </Button>
        </div>

        {/* To Token */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">To</label>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-32 justify-between bg-transparent">
                  <div className="flex items-center gap-2">
                    <img
                      src={TOKENS[toToken].logo || "/placeholder.svg"}
                      alt={TOKENS[toToken].symbol}
                      className="w-5 h-5 rounded-full"
                    />
                    {TOKENS[toToken].symbol}
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(TOKENS).map(([key, token]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => setToToken(key as keyof typeof TOKENS)}
                    disabled={key === fromToken}
                  >
                    <div className="flex items-center gap-2">
                      <img src={token.logo || "/placeholder.svg"} alt={token.symbol} className="w-5 h-5 rounded-full" />
                      <span>{token.symbol}</span>
                      <span className="text-muted-foreground text-sm">{token.name}</span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Input
              type="number"
              placeholder="0.0"
              value={toAmount}
              onChange={(e) => setToAmount(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>

        {/* Swap Action Button */}
        <Button
          onClick={handleSwap}
          disabled={!fromAmount}
          className="w-full bg-gradient-to-r from-primary to-yellow-500 hover:from-primary/90 hover:to-yellow-500/90 text-white font-semibold"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Swap on Uniswap
        </Button>

        {/* Swap Details */}
        {fromAmount && (
          <div className="text-sm text-muted-foreground space-y-1 pt-2 border-t border-border/50">
            <div className="flex justify-between">
              <span>Platform</span>
              <span>Uniswap V3</span>
            </div>
            <div className="flex justify-between">
              <span>Network</span>
              <span>Celo Mainnet</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>Opens in</span>
              <span>New Tab</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
