import request from '@/config/axios'
import type { FinanceMarket, PagedResult } from './index'

export type StockTradeType =
  | 'BUY'
  | 'SELL'
  | 'BANK_DEPOSIT'
  | 'BANK_WITHDRAWAL'
  | 'EX_DIVIDEND'
  | 'DIVIDEND_TAX'
  | 'SECURITY_TRANSFER_IN'
  | 'SECURITY_TRANSFER_OUT'
  | 'NEW_SHARE_CREDIT'

export interface StockTradeRecordPageParams {
  pageNo: number
  pageSize: number
  keyword?: string
  tradeType?: StockTradeType
  beginDate?: string
  endDate?: string
  sortField?: string
  sortOrder?: 'ascending' | 'descending'
}

export interface StockTradeRecordVO {
  id: number
  stockId: number | null
  market: FinanceMarket | null
  code: string | null
  stockName: string | null
  tradeType: StockTradeType
  tradeDate: string
  tradeTime: string | null
  price: string
  quantity: string
  tradeAmount: string
  commission: string
  stampDuty: string
  otherFee: string
  totalFee: string
  settlementAmount: string
  occurredAmount: string | null
  netCashFlow: string
  remark: string | null
  createTime: string
  updateTime: string
}

export interface StockTradeRecordSaveVO {
  stockId: number
  tradeType: StockTradeType
  tradeDate: string
  tradeTime?: string
  price: string
  quantity: string
  commission?: string
  stampDuty?: string
  otherFee?: string
  remark?: string
}

export interface StockTradeRecordUpdateVO extends StockTradeRecordSaveVO {
  id: number
}

export interface StockTradeRecordSummaryVO {
  recordCount: number
  buyTradeAmount: string
  sellTradeAmount: string
  totalFee: string
  netCashFlow: string
}

export const StockTradeRecordApi = {
  getPage: (params: StockTradeRecordPageParams) =>
    request.get<PagedResult<StockTradeRecordVO>>({
      url: '/finance/stock-trade-record/page',
      params
    }),

  getSummary: (params: StockTradeRecordPageParams) =>
    request.get<StockTradeRecordSummaryVO>({
      url: '/finance/stock-trade-record/summary',
      params
    }),

  create: (data: StockTradeRecordSaveVO) =>
    request.post<number>({ url: '/finance/stock-trade-record/create', data }),

  update: (data: StockTradeRecordUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-trade-record/update', data }),

  delete: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-trade-record/delete', params: { id } }),

  reconcileBrokerCsv: (file: File) => {
    const data = new FormData()
    data.append('file', file)
    return request.post<StockTradeReconcileVO>({
      url: '/finance/stock-trade-reconcile/broker-csv',
      data,
      headersType: 'multipart/form-data',
      timeout: 120_000
    })
  }
}

export interface StockTradeReconcileItemVO {
  localTradeRecordId: number | null
  status: 'MATCHED' | 'AMOUNT_DIFF' | 'BROKER_ONLY' | 'LOCAL_ONLY' | 'DUPLICATE'
  code: string | null
  name: string | null
  tradeDate: string | null
  tradeType: string | null
  brokerPrice: number | null
  localPrice: number | null
  priceDiff: number | null
  brokerQuantity: number | null
  localQuantity: number | null
  brokerAmount: number | null
  localAmount: number | null
  amountDiff: number | null
  brokerFee: number | null
  localFee: number | null
  feeDiff: number | null
  message: string | null
}

export interface StockTradeReconcileVO {
  brokerCount: number
  localCount: number
  matchedCount: number
  amountDiffCount: number
  brokerOnlyCount: number
  localOnlyCount: number
  duplicateCount: number
  items: StockTradeReconcileItemVO[]
}
