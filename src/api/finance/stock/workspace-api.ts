import request from '@/config/axios'
import type {
  StockSearchParams,
  StockSearchVO,
  StockMarketSearchVO,
  StockMarketCreateVO,
  StockTrackCreateVO,
  StockTrackVO,
  StockTrackPeriodUpdateVO,
  StockTrackPeriodBatchUpdateVO,
  StockGroupVO,
  StockGroupCreateVO,
  StockGroupUpdateVO,
  StockGroupAssignVO,
  StockGroupBatchAssignVO,
  StockTagVO,
  StockWorkspaceBootstrapVO,
  StockTagCreateVO,
  StockTagUpdateVO,
  StockTagAssignVO,
  StockIndustrySyncVO,
  StockIndustrySyncParams,
  StockDailyPriceCreateVO,
  StockDailyPriceUpdateVO,
  StockDailyPriceVO,
  StockDailyPriceHistoryParams,
  StockDailyPriceHistoryImportParams,
  StockDailyPriceHistoryPreviewVO,
  StockDailyPriceHistoryImportVO,
  StockDailyPricePageParams,
  StockDailyPriceChartParams,
  MarketDataResult,
  PagedResult
} from './types'

export const WorkspaceStockApi = {
  search: (params: StockSearchParams) =>
    request.get<StockSearchVO[]>({ url: '/finance/stock/search', params }),

  marketSearch: (params: StockSearchParams) =>
    request.get<MarketDataResult<StockMarketSearchVO[]>>({
      url: '/finance/stock/market-search',
      params
    }),

  getWorkspaceBootstrap: () =>
    request.get<StockWorkspaceBootstrapVO>({ url: '/finance/stock-workspace/bootstrap' }),

  getTrackList: () => request.get<StockTrackVO[]>({ url: '/finance/stock-track/list' }),

  createTrack: (data: StockTrackCreateVO) =>
    request.post<number>({ url: '/finance/stock-track/create', data }),

  createMarketTrack: (data: StockMarketCreateVO) =>
    request.post<number>({ url: '/finance/stock-track/create-market', data }),

  deleteTrack: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-track/delete', params: { id } }),

  updateTrackingPeriod: (data: StockTrackPeriodUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-track/update-period', data }),

  updateTrackingPeriodBatch: (data: StockTrackPeriodBatchUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-track/update-period-batch', data }),

  getGroupList: () => request.get<StockGroupVO[]>({ url: '/finance/stock-group/list' }),

  createGroup: (data: StockGroupCreateVO) =>
    request.post<number>({ url: '/finance/stock-group/create', data }),

  updateGroup: (data: StockGroupUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-group/update', data }),

  deleteGroup: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-group/delete', params: { id } }),

  assignTrackGroups: (data: StockGroupAssignVO) =>
    request.put<boolean>({ url: '/finance/stock-group/assign', data }),

  assignTrackGroupsBatch: (data: StockGroupBatchAssignVO) =>
    request.put<boolean>({ url: '/finance/stock-group/assign-batch', data }),

  getTagList: () => request.get<StockTagVO[]>({ url: '/finance/stock-tag/list' }),

  createTag: (data: StockTagCreateVO) =>
    request.post<number>({ url: '/finance/stock-tag/create', data }),

  updateTag: (data: StockTagUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-tag/update', data }),

  deleteTag: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-tag/delete', params: { id } }),

  assignTrackTags: (data: StockTagAssignVO) =>
    request.put<boolean>({ url: '/finance/stock-tag/assign', data }),

  syncIndustry: (data: StockIndustrySyncParams) =>
    request.post<StockIndustrySyncVO>({ url: '/finance/stock/sync-industry', data }),

  getDailyPricePage: (params: StockDailyPricePageParams) =>
    request.get<PagedResult<StockDailyPriceVO>>({
      url: '/finance/stock-daily-price/page',
      params
    }),

  getDailyPrice: (id: number) =>
    request.get<StockDailyPriceVO>({ url: '/finance/stock-daily-price/get', params: { id } }),

  getChartList: (params: StockDailyPriceChartParams) =>
    request.get<StockDailyPriceVO[]>({ url: '/finance/stock-daily-price/chart-list', params }),

  getAdjustedChartList: (params: StockDailyPriceChartParams) =>
    request.get<MarketDataResult<StockDailyPriceVO[]>>({
      url: '/finance/stock-daily-price/adjusted-chart',
      params
    }),

  createDailyPrice: (data: StockDailyPriceCreateVO) =>
    request.post<number>({ url: '/finance/stock-daily-price/create', data }),

  updateDailyPrice: (data: StockDailyPriceUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-daily-price/update', data }),

  deleteDailyPrice: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-daily-price/delete', params: { id } }),

  previewDailyPriceHistory: (params: StockDailyPriceHistoryParams) =>
    request.get<MarketDataResult<StockDailyPriceHistoryPreviewVO>>({
      url: '/finance/stock-daily-price/history-preview',
      params
    }),

  importDailyPriceHistory: (data: StockDailyPriceHistoryImportParams) =>
    request.post<StockDailyPriceHistoryImportVO>({
      url: '/finance/stock-daily-price/history-import',
      data
    }),

  exportBackup: () =>
    request.get<Record<string, unknown>>({ url: '/finance/stock/export/backup' })
}
