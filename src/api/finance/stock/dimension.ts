import request from '@/config/axios'

export interface StockDimensionPeriodMetricsVO {
  closedCount: number
  tradeCount: number
  totalProfitLoss: number
  averageProfitRate: number | null
  closedWinRate: number | null
  averageExcessReturn: number | null
  totalFee: number | null
}

export interface StockDimensionGroupItemVO {
  key: string
  label: string
  count: number
  winCount: number
  winRate: number | null
  totalProfitLoss: number | null
  averageProfitRate: number | null
  averageExcessReturn: number | null
}

export interface StockDimensionVO {
  key: string
  label: string
  items: StockDimensionGroupItemVO[]
}

export interface StockDimensionAnalysisVO {
  beginDate: string
  endDate: string
  previousBeginDate: string
  previousEndDate: string
  currentPeriod: StockDimensionPeriodMetricsVO
  previousPeriod: StockDimensionPeriodMetricsVO
  dimensions: StockDimensionVO[]
  insights: string[]
}

export const DimensionStockApi = {
  getDimensionAnalysis: (params?: { beginDate?: string; endDate?: string }) =>
    request.get<StockDimensionAnalysisVO>({
      url: '/finance/stock-dimension-analysis/summary',
      params
    })
}
