import request from '@/config/axios'
import type { PagedResult } from './types'

export type StockMessageType =
  | 'MARKET_SYNC_FAILED'
  | 'ALERT_TRIGGERED'
  | 'BRIEFING_READY'
  | 'AI_REPORT_READY'
  | 'AI_REPORT_FAILED'
  | 'SHARE_ACCESS'
  | 'SYSTEM'

export interface StockMessageVO {
  id: number
  messageType: StockMessageType
  messageTypeLabel: string
  title: string
  content: string
  bizType: string | null
  bizId: number | null
  link: string | null
  severity: string
  readFlag: boolean
  readTime: string | null
  createTime: string
}

export interface StockMessagePageParams {
  pageNo: number
  pageSize: number
  messageType?: string
  readFlag?: boolean
}

export interface StockMessagePreferenceVO {
  emailEnabled: boolean
  wecomEnabled: boolean
  email: string | null
  wecomWebhook: string | null
  alertEnabled: boolean
  syncFailedEnabled: boolean
  briefingEnabled: boolean
  aiReportEnabled: boolean
  dailyDigestEnabled: boolean
  quietStart: string | null
  quietEnd: string | null
}

export interface StockMessageSendLogVO {
  id: number
  messageId: number
  channel: string
  target: string | null
  status: 'SUCCESS' | 'FAIL' | 'SKIPPED'
  errorMessage: string | null
  retryCount: number
  createTime: string
}

export interface StockMessageSendLogPageParams {
  pageNo: number
  pageSize: number
  channel?: string
  status?: string
}

export const MessageStockApi = {
  getPage: (params: StockMessagePageParams) =>
    request.get<PagedResult<StockMessageVO>>({ url: '/finance/stock-message/page', params }),

  getUnreadCount: () =>
    request.get<number>({ url: '/finance/stock-message/unread-count' }),

  markRead: (id: number) =>
    request.put<boolean>({ url: '/finance/stock-message/read', params: { id } }),

  markAllRead: () => request.put<boolean>({ url: '/finance/stock-message/read-all' }),

  getPreference: () =>
    request.get<StockMessagePreferenceVO>({ url: '/finance/stock-message/preference/get' }),

  updatePreference: (data: StockMessagePreferenceVO) =>
    request.put<boolean>({ url: '/finance/stock-message/preference/update', data }),

  getSendLogPage: (params: StockMessageSendLogPageParams) =>
    request.get<PagedResult<StockMessageSendLogVO>>({
      url: '/finance/stock-message/send-log/page',
      params
    }),

  retrySendLog: (id: number) =>
    request.post<boolean>({ url: '/finance/stock-message/send-log/retry', params: { id } })
}
