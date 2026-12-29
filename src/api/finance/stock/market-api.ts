import request from '@/config/axios'
import type {
  MarketDataResult,
  StockQuoteVO,
  StockQuoteBatchParams,
  StockQuoteBatchVO,
  TradingCalendarVO
} from './types'

export const MarketStockApi = {
  getQuote: (trackId: number) =>
    request.get<MarketDataResult<StockQuoteVO>>({
      url: '/finance/stock-market/quote',
      params: { trackId }
    }),

  getQuotes: (data: StockQuoteBatchParams) =>
    request.post<StockQuoteBatchVO[]>({
      url: '/finance/stock-market/quote-batch',
      data
    }),

  getTradingDay: (trackId: number, tradeDate: string) =>
    request.get<MarketDataResult<TradingCalendarVO>>({
      url: '/finance/stock-market/trading-day',
      params: { trackId, tradeDate }
    })
}
