import request from '@/config/axios'
import type { FinanceMarket } from './index'

export type StockAlertRuleType =
  | 'PRICE_ABOVE'
  | 'PRICE_BELOW'
  | 'CHANGE_ABOVE'
  | 'CHANGE_BELOW'
  | 'PLAN_BUY_RANGE'
  | 'PLAN_STOP_LOSS'
  | 'PLAN_TARGET'
  | 'TRACKING_EXPIRY'

export interface StockAlertRuleVO {
  id: number
  trackId: number
  stockId: number
  market: FinanceMarket | null
  code: string | null
  name: string | null
  ruleType: StockAlertRuleType
  ruleTypeLabel: string
  thresholdValue: number | null
  enabled: boolean
  note: string | null
  lastTriggeredTime: string | null
  createTime: string
  updateTime: string
}

export interface StockAlertRuleSaveVO {
  trackId: number
  ruleType: StockAlertRuleType
  thresholdValue?: number | null
  enabled?: boolean
  note?: string
}

export interface StockAlertRuleUpdateVO extends StockAlertRuleSaveVO {
  id: number
}

export interface StockAlertEventVO {
  id: number
  ruleId: number
  trackId: number
  stockId: number
  market: FinanceMarket | null
  code: string | null
  name: string | null
  ruleType: StockAlertRuleType
  ruleTypeLabel: string
  title: string
  message: string
  triggerDate: string
  triggerValue: number | null
  thresholdValue: number | null
  status: 'UNREAD' | 'READ' | 'CLOSED'
  readTime: string | null
  createTime: string
}

export const AlertStockApi = {
  getRuleList: () => request.get<StockAlertRuleVO[]>({ url: '/finance/stock-alert/rule/list' }),

  createRule: (data: StockAlertRuleSaveVO) =>
    request.post<number>({ url: '/finance/stock-alert/rule/create', data }),

  updateRule: (data: StockAlertRuleUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-alert/rule/update', data }),

  toggleRule: (id: number, enabled: boolean) =>
    request.put<boolean>({ url: '/finance/stock-alert/rule/toggle', params: { id, enabled } }),

  deleteRule: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-alert/rule/delete', params: { id } }),

  getEventList: (params?: { status?: string; limit?: number }) =>
    request.get<StockAlertEventVO[]>({ url: '/finance/stock-alert/event/list', params }),

  getUnreadCount: () =>
    request.get<number>({ url: '/finance/stock-alert/event/unread-count' }),

  markEventRead: (id: number) =>
    request.put<boolean>({ url: '/finance/stock-alert/event/read', params: { id } }),

  markAllEventsRead: () =>
    request.put<boolean>({ url: '/finance/stock-alert/event/read-all' }),

  closeEvent: (id: number) =>
    request.put<boolean>({ url: '/finance/stock-alert/event/close', params: { id } }),

  evaluate: () => request.post<number>({ url: '/finance/stock-alert/evaluate' })
}
