import request from '@/config/axios'

export interface StockBehaviorBucketVO {
  label: string
  count: number
  ratio: number | null
}

export interface StockBehaviorMonthlyVO {
  month: string
  tradeCount: number
  buyAmount: number
  sellAmount: number
  realizedProfit: number
}

export interface StockBehaviorStockStatVO {
  stockId: number | null
  code: string | null
  name: string | null
  tradeCount: number
  buyCount: number
  sellCount: number
  buyAmount: number | null
  sellAmount: number | null
  closedCount: number
  realizedProfit: number | null
  winRate: number | null
}

export interface StockBehaviorDiagnosisVO {
  code: string
  label: string
  severity: 'INFO' | 'WARN' | 'RISK'
  value: string | null
  description: string | null
}

export interface StockBehaviorReportVO {
  generatedAt: string | null
  beginDate: string | null
  endDate: string | null
  score: number
  rating: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR'
  ratingLabel: string
  tradeCount: number
  buyCount: number
  sellCount: number
  tradingDays: number
  monthlyAvgTrades: number | null
  totalTradeAmount: number | null
  totalFee: number | null
  feeRate: number | null
  turnoverRate: number | null
  annualTurnoverRate: number | null
  realizedProfit: number | null
  feeToProfitRate: number | null
  chaseBuyCount: number
  chaseBuyRate: number | null
  prematureSellCount: number
  prematureSellRate: number | null
  chaseRate: number | null
  avgWinHoldingDays: number | null
  avgLossHoldingDays: number | null
  dispositionGapDays: number | null
  dispositionFlag: boolean | null
  holdingPeriodBuckets: StockBehaviorBucketVO[]
  monthlyStats: StockBehaviorMonthlyVO[]
  stockStats: StockBehaviorStockStatVO[]
  diagnoses: StockBehaviorDiagnosisVO[]
  suggestions: string[]
}

export const BehaviorStockApi = {
  getReport: (params?: { beginDate?: string; endDate?: string }) =>
    request.get<StockBehaviorReportVO>({ url: '/finance/stock-behavior/report', params })
}
