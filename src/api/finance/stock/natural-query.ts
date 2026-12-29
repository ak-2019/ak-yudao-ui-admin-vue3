import request from '@/config/axios'

export interface StockNaturalQueryItemVO {
  type: 'POSITION' | 'CLOSED_POSITION' | 'TRADE' | 'WATCHLIST'
  id: number
  stockId: number | null
  market: string | null
  code: string | null
  name: string | null
  metricLabel: string
  metricValue: string
  detail: string
  route: string
}

export interface StockNaturalQueryRespVO {
  intent: string
  intentLabel: string
  interpreted: string
  answer: string
  route: string
  total: number
  items: StockNaturalQueryItemVO[]
  suggestions: string[]
}

export const NaturalQueryStockApi = {
  query: (question: string) =>
    request.post<StockNaturalQueryRespVO>({
      url: '/finance/stock-natural-query/query',
      data: { question }
    })
}
