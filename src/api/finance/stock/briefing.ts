import request from '@/config/axios'

export type StockBriefingType = 'DAILY' | 'WEEKLY'

export interface StockBriefingVO {
  id: number
  briefingType: StockBriefingType
  briefingDate: string
  beginDate: string
  endDate: string
  title: string
  summaryText: string
  metricsJson: string
  calculationVersion: string
  createTime: string
  updateTime: string
}

export const BriefingStockApi = {
  getList: (params?: { type?: StockBriefingType; limit?: number }) =>
    request.get<StockBriefingVO[]>({ url: '/finance/stock-briefing/list', params }),

  get: (id: number) =>
    request.get<StockBriefingVO>({ url: '/finance/stock-briefing/get', params: { id } }),

  generate: (type: StockBriefingType) =>
    request.post<StockBriefingVO>({ url: '/finance/stock-briefing/generate', params: { type } })
}
