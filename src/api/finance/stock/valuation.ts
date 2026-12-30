import request from '@/config/axios'

export interface StockValuationStockVO {
  stockId: number | null
  code: string | null
  name: string | null
  peTtm: number | null
  lossMaking: boolean | null
  totalMarketValue: number | null
  revenue: number | null
  revenueYearOnYear: number | null
  netProfit: number | null
  netProfitYearOnYear: number | null
  reportPeriod: string | null
  reportType: string | null
  valuationDate: string | null
}

export interface StockValuationPeerVO {
  stockId: number | null
  code: string | null
  name: string | null
  peTtm: number | null
  lossMaking: boolean | null
  totalMarketValue: number | null
  revenue: number | null
  revenueYearOnYear: number | null
  netProfit: number | null
  netProfitYearOnYear: number | null
  reportPeriod: string | null
  self: boolean | null
}

export interface StockValuationTrendVO {
  reportPeriod: string | null
  reportType: string | null
  revenue: number | null
  revenueYearOnYear: number | null
  revenueQuarterOnQuarter: number | null
  netProfit: number | null
  netProfitYearOnYear: number | null
  netProfitQuarterOnQuarter: number | null
}

export interface StockValuationComparisonVO {
  generatedAt: string | null
  industry: string | null
  message: string | null
  stock: StockValuationStockVO | null
  peerCount: number
  validPeCount: number
  industryPeMedian: number | null
  pePercentile: number | null
  valuationLevel: 'LOW' | 'MID' | 'HIGH' | 'LOSS' | 'UNKNOWN'
  valuationLabel: string | null
  peers: StockValuationPeerVO[]
  trend: StockValuationTrendVO[]
  tips: string[]
}

export const ValuationStockApi = {
  compare: (trackId: number) =>
    request.get<StockValuationComparisonVO>({
      url: '/finance/stock-valuation/compare',
      params: { trackId }
    })
}
