import dayjs from 'dayjs'
import { formatDateTime } from '@/views/finance/stock/utils/format'
import type { StockTradePlanRecommendationDraftVO } from '@/api/finance/stock/trade-plan'
import type {
  StockTradePlanSaveVO,
  StockTradePlanStatus,
  StockTradePlanVO
} from '@/api/finance/stock/trade-plan'

export interface TradePlanForm {
  id?: number
  stockId?: number
  episodeId: string
  status: StockTradePlanStatus
  tradeStyle: string
  strategyType: string
  entryLogic: string
  triggerCondition: string
  invalidationCondition: string
  plannedBuyPriceMin?: number
  plannedBuyPriceMax?: number
  stopLossPrice?: number
  targetPrice?: number
  maxPositionRate?: number
  maxLossAmount?: number
  plannedHoldingDays?: number
  exitReason: string
  changeReason: string
  emotionTag: string
  reviewRemark: string
}

export const emptyForm = (): TradePlanForm => ({
  episodeId: '',
  status: 'DRAFT',
  tradeStyle: '',
  strategyType: '',
  entryLogic: '',
  triggerCondition: '',
  invalidationCondition: '',
  exitReason: '',
  changeReason: '',
  emotionTag: '',
  reviewRemark: ''
})

export const statusOptions: Array<{ label: string; value: StockTradePlanStatus }> = [
  { label: '草稿', value: 'DRAFT' },
  { label: '执行中', value: 'ACTIVE' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已归档', value: 'ARCHIVED' }
]
export const statusLabels: Record<StockTradePlanStatus, string> = {
  DRAFT: '草稿',
  ACTIVE: '执行中',
  COMPLETED: '已完成',
  ARCHIVED: '已归档'
}
export const statusTypes: Record<StockTradePlanStatus, 'info' | 'primary' | 'success' | 'warning'> = {
  DRAFT: 'info',
  ACTIVE: 'primary',
  COMPLETED: 'success',
  ARCHIVED: 'warning'
}

export const draftFieldKeys: Array<keyof StockTradePlanRecommendationDraftVO> = [
  'tradeStyle',
  'strategyType',
  'entryLogic',
  'triggerCondition',
  'invalidationCondition',
  'plannedBuyPriceMin',
  'plannedBuyPriceMax',
  'stopLossPrice',
  'targetPrice',
  'maxPositionRate',
  'maxLossAmount',
  'plannedHoldingDays'
]

export const isEmptyValue = (value: unknown) =>
  value === undefined || value === null || value === ''

export const optionalText = (value: string) => value.trim() || undefined

export const buildTradePlanPayload = (form: TradePlanForm): StockTradePlanSaveVO => ({
  stockId: form.stockId!,
  status: form.status,
  episodeId: optionalText(form.episodeId),
  tradeStyle: optionalText(form.tradeStyle),
  strategyType: optionalText(form.strategyType),
  entryLogic: optionalText(form.entryLogic),
  triggerCondition: optionalText(form.triggerCondition),
  invalidationCondition: optionalText(form.invalidationCondition),
  plannedBuyPriceMin: form.plannedBuyPriceMin,
  plannedBuyPriceMax: form.plannedBuyPriceMax,
  stopLossPrice: form.stopLossPrice,
  targetPrice: form.targetPrice,
  maxPositionRate: form.maxPositionRate,
  maxLossAmount: form.maxLossAmount,
  plannedHoldingDays: form.plannedHoldingDays,
  exitReason: optionalText(form.exitReason),
  changeReason: optionalText(form.changeReason),
  emotionTag: optionalText(form.emotionTag),
  reviewRemark: optionalText(form.reviewRemark)
})

export const formatRecommendationNumber = (value?: number | null) =>
  value == null ? '数据不足' : value.toFixed(3)

export const formatRecommendationRange = (
  draft?: StockTradePlanRecommendationDraftVO
) => {
  if (!draft) return '数据不足'
  const min = formatRecommendationNumber(draft.plannedBuyPriceMin)
  const max = formatRecommendationNumber(draft.plannedBuyPriceMax)
  return min === '数据不足' && max === '数据不足' ? min : `${min} - ${max}`
}

export const isPlanModified = (plan: StockTradePlanVO) =>
  dayjs(plan.planModifiedTime).diff(dayjs(plan.establishedTime), 'second') > 0

export const formatTime = (value?: string | null) => formatDateTime(value, 'YYYY-MM-DD HH:mm')
