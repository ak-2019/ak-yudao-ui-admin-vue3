import request from '@/config/axios'
import type { StockBriefingVO } from './briefing'
import type { StockReviewRuleVO } from './review-rule'
import type { PagedResult } from './types'

export type StockShareType = 'PORTFOLIO' | 'BRIEFING'
export type StockSharingScope = 'PORTFOLIO' | 'RULES' | 'ALL'

export interface StockShareLinkVO {
  id: number
  shareType: StockShareType
  targetId: number | null
  title: string | null
  token: string
  passwordProtected?: boolean
  expireTime: string | null
  enabled: boolean
  viewCount: number
  lastViewTime: string | null
  remark: string | null
  createTime: string
  updateTime: string
}

export interface StockShareLinkCreateVO {
  shareType: StockShareType
  targetId?: number | null
  title?: string
  expireTime?: string | null
  password?: string
  remark?: string
}

export interface StockSharePortfolioPositionVO {
  market: string | null
  code: string | null
  name: string | null
  quantity: number | null
  averageCostPrice: number | null
  latestPrice: number | null
  holdingAmount: number | null
  holdingProfitLoss: number | null
  holdingProfitRate: number | null
  positionRatio: number | null
  openedDate: string | null
}

export interface StockSharePortfolioClosedVO {
  market: string | null
  code: string | null
  name: string | null
  closedDate: string | null
  totalProfitLoss: number | null
  profitRate: number | null
  holdingDays: number | null
}

export interface StockSharePortfolioVO {
  totalAsset: number | null
  holdingAmount: number | null
  positions: StockSharePortfolioPositionVO[]
  closedPositions: StockSharePortfolioClosedVO[]
}

export interface StockShareContentVO {
  shareType: StockShareType
  title: string | null
  ownerUserId: number
  expireTime: string | null
  viewCount: number | null
  portfolio: StockSharePortfolioVO | null
  briefing: StockBriefingVO | null
  rules: StockReviewRuleVO[] | null
}

export interface StockSharingMemberVO {
  id: number
  ownerUserId: number
  memberUserId: number
  scope: StockSharingScope
  permission: string
  enabled: boolean
  remark: string | null
  createTime: string
  updateTime: string
}

export interface StockSharingMemberSaveVO {
  memberUserId: number
  scope: StockSharingScope
  permission?: string
  enabled?: boolean
  remark?: string
}

export interface StockSharingMemberUpdateVO {
  id: number
  scope: StockSharingScope
  permission?: string
  enabled?: boolean
  remark?: string
}

export interface StockSharedOwnerVO {
  id: number
  ownerUserId: number
  scope: StockSharingScope
  permission: string
  remark: string | null
  updateTime: string
}

export interface StockShareAccessLogVO {
  id: number
  shareLinkId: number
  visitorUserId: number | null
  success: boolean
  passwordRequired: boolean
  passwordPassed: boolean
  ip: string | null
  userAgent: string | null
  reason: string | null
  createTime: string
}

export interface StockShareAccessLogPageParams {
  pageNo: number
  pageSize: number
  shareLinkId?: number
}

export interface StockAuditLogVO {
  id: number
  userId: number
  action: string
  targetType: string
  targetId: number | null
  summary: string
  detail: string | null
  createTime: string
}

export interface StockAuditLogPageParams {
  pageNo: number
  pageSize: number
  action?: string
  targetType?: string
  beginTime?: string
  endTime?: string
}

export const SharingStockApi = {
  createShareLink: (data: StockShareLinkCreateVO) =>
    request.post<StockShareLinkVO>({ url: '/finance/stock-share/link/create', data }),

  getShareLinkList: () =>
    request.get<StockShareLinkVO[]>({ url: '/finance/stock-share/link/list' }),

  revokeShareLink: (id: number) =>
    request.post<boolean>({ url: '/finance/stock-share/link/revoke', params: { id } }),

  getPublicShareContent: (token: string, password?: string) =>
    request.get<StockShareContentVO>({
      url: '/finance/stock-share/public',
      params: { token, password: password || undefined },
      silent: true
    }),

  getAccessLogPage: (params: StockShareAccessLogPageParams) =>
    request.get<PagedResult<StockShareAccessLogVO>>({
      url: '/finance/stock-share/access-log/page',
      params
    }),

  createMember: (data: StockSharingMemberSaveVO) =>
    request.post<number>({ url: '/finance/stock-sharing/member/create', data }),

  updateMember: (data: StockSharingMemberUpdateVO) =>
    request.put<boolean>({ url: '/finance/stock-sharing/member/update', data }),

  deleteMember: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-sharing/member/delete', params: { id } }),

  getMemberList: () =>
    request.get<StockSharingMemberVO[]>({ url: '/finance/stock-sharing/member/list' }),

  getSharedWithMe: () =>
    request.get<StockSharedOwnerVO[]>({ url: '/finance/stock-sharing/shared-with-me' }),

  getSharedPortfolio: (ownerUserId: number) =>
    request.get<StockSharePortfolioVO>({
      url: `/finance/stock-sharing/portfolio/${ownerUserId}`
    }),

  getSharedRules: (ownerUserId: number) =>
    request.get<StockReviewRuleVO[]>({ url: `/finance/stock-sharing/rules/${ownerUserId}` }),

  getAuditLogPage: (params: StockAuditLogPageParams) =>
    request.get<PagedResult<StockAuditLogVO>>({ url: '/finance/stock-audit-log/page', params }),

  exportAuditLogs: (params: StockAuditLogPageParams) =>
    request.get<StockAuditLogVO[]>({ url: '/finance/stock-audit-log/export', params })
}
