import request from '@/config/axios'
import type {
  StockWinRateParams,
  StockWinRateVO,
  StockStatisticsSnapshotPageParams,
  StockStatisticsTrendParams,
  StockStatisticsSnapshotBatchRebuildVO,
  StockStatisticsSnapshotBatchRebuildResultVO,
  StockStatisticsSnapshotVO,
  StockStatisticsType,
  StockBenchmark,
  StockStatisticsSnapshotDetailVO,
  StockCapabilityAnalysisVO,
  StockBenchmarkComparisonVO,
  StockPriceChangeVO,
  MarketDataResult,
  PagedResult
} from './types'

export const StatisticsStockApi = {
  getWinRate: (params: StockWinRateParams = {}) =>
    request.get<StockWinRateVO>({ url: '/finance/stock-statistics/win-rate', params }),

  getStatisticsSnapshotPage: (params: StockStatisticsSnapshotPageParams) =>
    request.get<PagedResult<StockStatisticsSnapshotVO>>({
      url: '/finance/stock-statistics/snapshot-page',
      params
    }),

  getStatisticsSnapshotTrend: (params: StockStatisticsTrendParams = {}) =>
    request.get<StockStatisticsSnapshotVO[]>({
      url: '/finance/stock-statistics/snapshot-trend',
      params
    }),

  getCapabilityAnalysis: (asOfDate: string) =>
    request.get<StockCapabilityAnalysisVO>({
      url: '/finance/stock-statistics/capability-analysis',
      params: { asOfDate }
    }),

  getBenchmarkComparison: (asOfDate: string, benchmark: StockBenchmark) =>
    request.get<MarketDataResult<StockBenchmarkComparisonVO>>({
      url: '/finance/stock-statistics/benchmark-comparison',
      params: { asOfDate, benchmark }
    }),

  getSnapshotDetails: (snapshotDate: string, statisticsType: StockStatisticsType) =>
    request.get<StockStatisticsSnapshotDetailVO[]>({
      url: '/finance/stock-statistics/snapshot-detail',
      params: { snapshotDate, statisticsType }
    }),

  rebuildStatisticsSnapshots: () =>
    request.post<number>({ url: '/finance/stock-statistics/snapshot-rebuild' }),

  rebuildStatisticsSnapshotsBatch: (data: StockStatisticsSnapshotBatchRebuildVO) =>
    request.post<StockStatisticsSnapshotBatchRebuildResultVO>({
      url: '/finance/stock-statistics/snapshot-rebuild-batch',
      data
    }),

  rebuildSnapshotDate: (snapshotDate: string) =>
    request.post<StockStatisticsSnapshotVO>({
      url: '/finance/stock-statistics/snapshot-rebuild-date',
      params: { snapshotDate }
    }),

  getPriceChange: (trackId: number) =>
    request.get<StockPriceChangeVO>({
      url: '/finance/stock-statistics/price-change',
      params: { trackId }
    }),

  getPriceChangeList: () =>
    request.get<StockPriceChangeVO[]>({
      url: '/finance/stock-statistics/price-change-list'
    })
}
