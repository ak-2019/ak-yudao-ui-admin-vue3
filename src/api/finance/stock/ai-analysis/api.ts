import request from '@/config/axios'
import type {
  StockAiAnalysisSessionCreateReqVO,
  StockAiSingleAnalysisSessionCreateReqVO,
  StockAiSingleAnalysisSessionVO,
  StockAiAnalysisConfigStatusVO,
  StockSystemAnalysisVO,
  StockAiAnalysisSessionVO,
  StockAiAnalysisHistoryVO,
  StockAiCapabilityTrendVO,
  StockAiUsageVO
} from './types'

export const StockAiAnalysisApi = {
  getConfigStatus: () =>
    request.get<StockAiAnalysisConfigStatusVO>({
      url: '/finance/stock-ai-analysis/config-status'
    }),

  analyzeDashboard: (data: StockAiAnalysisSessionCreateReqVO) =>
    request.post<StockSystemAnalysisVO>({
      url: '/finance/stock-ai-analysis/dashboard',
      data,
      timeout: 120_000
    }),

  createSession: (data: StockAiAnalysisSessionCreateReqVO) =>
    request.post<StockAiAnalysisSessionVO>({
      url: '/finance/stock-ai-analysis/session',
      data,
      timeout: 120_000
    }),

  createSingleStockSession: (data: StockAiSingleAnalysisSessionCreateReqVO) =>
    request.post<StockAiSingleAnalysisSessionVO>({
      url: '/finance/stock-ai-analysis/single-session',
      data,
      timeout: 120_000
    }),

  getHistory: () =>
    request.get<StockAiAnalysisHistoryVO[]>({
      url: '/finance/stock-ai-analysis/history'
    }),

  getCapabilityTrend: () =>
    request.get<StockAiCapabilityTrendVO>({
      url: '/finance/stock-ai-analysis/capability-trend'
    }),

  getSession: (conversationId: number) =>
    request.get<StockAiAnalysisSessionVO>({
      url: `/finance/stock-ai-analysis/session/${conversationId}`
    }),

  getUsageSummary: (days = 30) =>
    request.get<StockAiUsageVO>({
      url: '/finance/stock-ai-usage/summary',
      params: { days }
    })
}
