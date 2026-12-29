import type {
  StockAttributionCategory,
  StockAttributionStatus,
  StockDecisionDimension,
  StockDecisionScoreStatus,
  StockDecisionType,
  StockTradeEpisodeStatus,
  StockTradePlanAuditVO,
  StockTradePlanCheckStatus
} from '@/api/finance/stock/ai-analysis'
import {
  formatDateTime as formatDateTimeValue,
  formatNumber as formatNumberValue,
  formatPercent as formatPercentValue,
  formatPrice as formatPriceValue,
  formatQuantity as formatQuantityValue
} from '@/views/finance/stock/utils/format'

export const formatPercent = (value: number | null | undefined) => formatPercentValue(value)
export const formatNumber = (value: number | null | undefined) => formatPriceValue(value, 2)
export const formatAmount = (value: number | null | undefined) =>
  formatNumberValue(value, { digits: 2, minDigits: 2 })
export const formatPrice = (value: number | null | undefined) => formatPriceValue(value, 3)
export const formatQuantity = (value: number | null | undefined) => formatQuantityValue(value, 3)
export const formatDateTime = (value: string | null | undefined) => formatDateTimeValue(value)
export const changeClass = (value: number | null | undefined) =>
  value == null ? '' : Number(value) >= 0 ? 'positive-number' : 'negative-number'
export const percentage = (value: number | null | undefined) =>
  value == null ? 0 : Math.max(0, Math.min(100, Number(value)))

const dimensionLabels: Record<StockDecisionDimension, string> = {
  STOCK_SELECTION: '选股',
  ENTRY: '买入',
  EXIT: '卖出',
  POSITION: '仓位',
  DISCIPLINE: '纪律'
}
export const dimensionLabel = (value: StockDecisionDimension) => dimensionLabels[value] || value
export const dimensionStatusLabel = (value: StockDecisionScoreStatus) =>
  ({ SCOREABLE: '可评分', LOW_SAMPLE: '少样本', NOT_SCORABLE: '不可评分' })[value] || value
export const dimensionStatusTag = (value: StockDecisionScoreStatus) =>
  value === 'SCOREABLE' ? 'success' : value === 'LOW_SAMPLE' ? 'warning' : 'info'
export const decisionTypeLabel = (value: StockDecisionType) =>
  ({ POSITIVE: '正贡献', NEGATIVE: '负贡献', NEUTRAL: '中性' })[value] || value
export const decisionTagType = (value: StockDecisionType) =>
  value === 'POSITIVE' ? 'success' : value === 'NEGATIVE' ? 'danger' : 'info'
export const episodeStatusLabel = (value: StockTradeEpisodeStatus) =>
  ({ OPEN: '持有中', CLOSED: '已闭合', INCOMPLETE: '不完整', INVALID: '异常' })[value] || value
export const episodeStatusTag = (value: StockTradeEpisodeStatus) =>
  value === 'CLOSED'
    ? 'success'
    : value === 'OPEN'
      ? 'primary'
      : value === 'INCOMPLETE'
        ? 'warning'
        : 'danger'
export const attributionCategoryLabel = (value: StockAttributionCategory) =>
  ({
    MARKET: '市场',
    INDUSTRY_STYLE: '行业/风格',
    STOCK_EXCESS: '个股超额',
    TIMING: '择时',
    POSITION: '仓位',
    FEES: '费用',
    CASH_FLOW: '现金流',
    UNATTRIBUTED: '未归因'
  })[value] || value
export const attributionStatusLabel = (value: StockAttributionStatus) =>
  ({ EXACT: '精确', DERIVED: '推导', FALLBACK: '退化', UNAVAILABLE: '不可用' })[value] || value
export const attributionStatusTag = (value: StockAttributionStatus) =>
  value === 'EXACT'
    ? 'success'
    : value === 'DERIVED'
      ? 'primary'
      : value === 'FALLBACK'
        ? 'warning'
        : 'info'
export const riskLevelLabel = (value: string) =>
  ({ HIGH: '高', MEDIUM: '中', INFO: '提示' })[value] || value
export const riskTagType = (value: string) =>
  value === 'HIGH' ? 'danger' : value === 'MEDIUM' ? 'warning' : 'info'

const planCheckLabels: Record<string, string> = {
  ENTRY_PRICE_RANGE: '买入价格区间',
  STOP_LOSS: '止损参考',
  TARGET_PRICE: '目标参考',
  MAX_POSITION_RATE: '计划仓位上限',
  MAX_LOSS_AMOUNT: '最大可承受亏损',
  HOLDING_PERIOD: '计划持有周期',
  INVALIDATION_CONDITION: '逻辑失效条件',
  TRADE_STYLE: '交易风格',
  STRATEGY_TYPE: '策略类型',
  ENTRY_LOGIC: '买入逻辑',
  TRIGGER_CONDITION: '触发条件',
  EXIT_REASON: '实际退出原因',
  CHANGE_REASON: '计划变更原因',
  EMOTION_TAG: '情绪标签',
  REVIEW_REMARK: '复盘备注'
}
export const planCheckLabel = (value: string) => planCheckLabels[value] || value
export const planCheckStatusLabel = (value: StockTradePlanCheckStatus) =>
  ({ ADHERED: '遵守', VIOLATED: '违反', NOT_JUDGABLE: '不可判断' })[value] || value
export const planCheckTag = (value: StockTradePlanCheckStatus) =>
  value === 'ADHERED' ? 'success' : value === 'VIOLATED' ? 'danger' : 'info'
export const planTrustLabel = (audit: StockTradePlanAuditVO) =>
  !audit.preTradePlan ? '非事前计划' : audit.structuredPlanTrusted ? '事前可信' : '事后已改写'
export const planTrustTag = (audit: StockTradePlanAuditVO) =>
  !audit.preTradePlan ? 'info' : audit.structuredPlanTrusted ? 'success' : 'warning'
