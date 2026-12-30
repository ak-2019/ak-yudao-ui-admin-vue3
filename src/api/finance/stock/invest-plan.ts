import request from '@/config/axios'

export type StockInvestPlanType = 'DCA' | 'BATCH'
export type StockInvestPlanFrequency = 'WEEKLY' | 'MONTHLY' | 'ONCE'
export type StockInvestPlanStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED'

export interface StockInvestPlanVO {
  id: number
  trackId: number | null
  stockId: number | null
  code: string | null
  name: string | null
  planName: string
  planType: StockInvestPlanType
  amount: number | null
  quantity: number | null
  frequency: StockInvestPlanFrequency
  dayOfWeek: number | null
  dayOfMonth: number | null
  beginDate: string
  endDate: string | null
  totalPeriods: number | null
  executedPeriods: number
  nextExecuteDate: string | null
  lastExecutedDate: string | null
  status: StockInvestPlanStatus
  note: string | null
  elapsedPeriods: number | null
  progressRate: number | null
  daysUntilNext: number | null
  dueToday: boolean | null
  createTime: string | null
}

export interface StockInvestPlanSaveVO {
  id?: number
  trackId?: number | null
  stockId?: number | null
  code?: string
  name?: string
  planName: string
  planType: StockInvestPlanType
  amount?: number | null
  quantity?: number | null
  frequency: StockInvestPlanFrequency
  dayOfWeek?: number | null
  dayOfMonth?: number | null
  beginDate: string
  endDate?: string | null
  totalPeriods?: number | null
  note?: string
}

export const InvestPlanStockApi = {
  getList: () =>
    request.get<StockInvestPlanVO[]>({ url: '/finance/stock-invest-plan/list' }),

  create: (data: StockInvestPlanSaveVO) =>
    request.post<number>({ url: '/finance/stock-invest-plan/create', data }),

  update: (data: StockInvestPlanSaveVO) =>
    request.put<boolean>({ url: '/finance/stock-invest-plan/update', data }),

  delete: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-invest-plan/delete', params: { id } }),

  execute: (id: number) =>
    request.post<boolean>({ url: '/finance/stock-invest-plan/execute', params: { id } }),

  toggle: (id: number, enabled: boolean) =>
    request.put<boolean>({ url: '/finance/stock-invest-plan/toggle', params: { id, enabled } })
}
