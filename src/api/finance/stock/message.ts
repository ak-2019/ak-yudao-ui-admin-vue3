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

export const MessageStockApi = {
  getPage: (params: StockMessagePageParams) =>
    request.get<PagedResult<StockMessageVO>>({ url: '/finance/stock-message/page', params }),

  getUnreadCount: () =>
    request.get<number>({ url: '/finance/stock-message/unread-count' }),

  markRead: (id: number) =>
    request.put<boolean>({ url: '/finance/stock-message/read', params: { id } }),

  markAllRead: () => request.put<boolean>({ url: '/finance/stock-message/read-all' })
}
