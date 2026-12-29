import request from '@/config/axios'
import type {
  MarketDataResult,
  StockInformationVO,
  StockInformationLocalVO,
  StockInformationSyncVO,
  StockResearchReportVO,
  StockFundamentalVO,
  PagedResult,
  StockInformationPageParams,
  StockInformationLocalPageParams,
  StockInformationGroupPageParams,
  StockInformationSyncTrackVO,
  StockInformationSyncGroupVO,
  StockResearchReportPageParams
} from './types'

export const InformationStockApi = {
  getInformationPage: (params: StockInformationPageParams) =>
    request.get<MarketDataResult<PagedResult<StockInformationVO>>>({
      url: '/finance/stock-information/page',
      params
    }),

  getLocalInformationPage: (params: StockInformationLocalPageParams) =>
    request.get<MarketDataResult<PagedResult<StockInformationLocalVO>>>({
      url: '/finance/stock-information/local-page',
      params
    }),

  getGroupInformationPage: (params: StockInformationGroupPageParams) =>
    request.get<MarketDataResult<PagedResult<StockInformationLocalVO>>>({
      url: '/finance/stock-information/group-page',
      params
    }),

  syncTrackInformation: (data: StockInformationSyncTrackVO) =>
    request.post<StockInformationSyncVO>({
      url: '/finance/stock-information/sync-track',
      data
    }),

  syncGroupInformation: (data: StockInformationSyncGroupVO) =>
    request.post<StockInformationSyncVO>({
      url: '/finance/stock-information/sync-group',
      data
    }),

  getResearchReportPage: (params: StockResearchReportPageParams) =>
    request.get<MarketDataResult<PagedResult<StockResearchReportVO>>>({
      url: '/finance/stock-research-report/page',
      params
    }),

  getFundamental: (trackId: number) =>
    request.get<MarketDataResult<StockFundamentalVO>>({
      url: '/finance/stock-fundamental/get',
      params: { trackId }
    })
}
