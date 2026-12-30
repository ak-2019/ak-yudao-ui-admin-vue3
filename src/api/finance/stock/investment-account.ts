import request from '@/config/axios'

export interface StockInvestmentAccountVO {
  id: number
  name: string
  accountType: 'REAL' | 'SIMULATED'
  initialAsset: number
  currentAsset: number
  targetReturnRate: number
  targetAsset: number
  targetDate: string | null
  riskPreference: string | null
  benchmark: string | null
  remark: string | null
  defaultFlag: boolean
  enabled: boolean
  currentReturnRate: number | null
  progressRate: number | null
  daysRemaining: number | null
  goalStatus: 'ON_TRACK' | 'AT_RISK' | 'ACHIEVED' | 'EXPIRED'
  updateTime: string | null
}

export interface StockInvestmentAccountSaveVO {
  id?: number
  name: string
  accountType: 'REAL' | 'SIMULATED'
  initialAsset: number
  targetReturnRate: number
  targetDate?: string | null
  riskPreference?: string
  benchmark?: string
  remark?: string
}

export interface StockInvestmentAccountValueVO {
  id: number
  accountId: number
  valueDate: string
  totalAsset: number
  note: string | null
  createTime: string | null
}

export interface StockInvestmentAccountValueSaveVO {
  accountId: number
  valueDate: string
  totalAsset: number
  note?: string
}

export const InvestmentAccountStockApi = {
  getList: () =>
    request.get<StockInvestmentAccountVO[]>({ url: '/finance/stock-investment-account/list' }),

  create: (data: StockInvestmentAccountSaveVO) =>
    request.post<number>({ url: '/finance/stock-investment-account/create', data }),

  update: (data: StockInvestmentAccountSaveVO) =>
    request.put<boolean>({ url: '/finance/stock-investment-account/update', data }),

  delete: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-investment-account/delete', params: { id } }),

  saveValue: (data: StockInvestmentAccountValueSaveVO) =>
    request.post<boolean>({ url: '/finance/stock-investment-account/value/save', data }),

  getValueList: (accountId: number) =>
    request.get<StockInvestmentAccountValueVO[]>({
      url: '/finance/stock-investment-account/value/list',
      params: { accountId }
    }),

  importFromSnapshot: (accountId: number) =>
    request.post<number>({
      url: '/finance/stock-investment-account/value/import-snapshot',
      params: { accountId }
    })
}
