import request from '@/config/axios'

export interface StockDataQualityItemVO {
  trackId: number
  stockId: number
  market: string | null
  code: string | null
  name: string | null
  status: 'OK' | 'WARN' | 'ERROR'
  score: number
  priceCount: number
  latestTradeDate: string | null
  staleDays: number
  missingVolumeCount: number
  invalidOhlcCount: number
  weekendCount: number
  gapCount: number
  closeMismatchCount: number
  localClose: number | null
  externalPrice: number | null
  priceDeviationPercent: number | null
  issues: string[]
}

export interface StockDataQualityVO {
  generatedAt: string | null
  trackCount: number
  okCount: number
  warnCount: number
  errorCount: number
  score: number
  totalPriceCount: number
  invalidOhlcCount: number
  weekendPriceCount: number
  missingVolumeCount: number
  staleTrackCount: number
  mismatchCount: number
  items: StockDataQualityItemVO[]
}

export interface StockOpsMetricsVO {
  generatedAt: string | null
  counters: Record<string, number>
  failures: Array<{
    time: string | null
    category: string
    source: string | null
    message: string | null
  }>
}

export const DataQualityStockApi = {
  getOverview: () =>
    request.get<StockDataQualityVO>({ url: '/finance/stock-data-quality/overview' }),

  getOpsMetrics: () =>
    request.get<StockOpsMetricsVO>({ url: '/finance/stock-ops/metrics' })
}
