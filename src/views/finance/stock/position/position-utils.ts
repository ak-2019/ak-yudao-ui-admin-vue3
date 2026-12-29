import Decimal from 'decimal.js'
import dayjs from 'dayjs'
import type { MarketDataStatus, StockTrackVO } from '@/api/finance/stock'
import type { StockClosedPositionVO, StockPositionVO } from '@/api/finance/stock/position'
import type { StockTradeType } from '@/api/finance/stock/trade-record'
import {
  formatDateTime as formatDateTimeValue,
  formatNumber,
  formatPercent as formatPercentValue,
  formatPrice as formatPriceValue,
  formatQuantity as formatQuantityValue
} from '@/views/finance/stock/utils/format'

export type ActiveTab = 'positions' | 'closed' | 'trades'
export type PositionView = 'overview' | 'performance' | 'all'
export type SortOrder = 'ascending' | 'descending' | null
export type SortValue = number | string | null | undefined
export type QuoteState = MarketDataStatus | 'SNAPSHOT' | 'NOT_TRACKED' | 'NOT_LOADED'

export interface SortChange {
  prop: string | null
  order: SortOrder
}

export interface PositionFormData {
  id: number
  stockId: number | undefined
  quantity: number | undefined
  averageCostPrice: number | undefined
  openedDate: string
  remark: string
}

export interface AssetFormData {
  totalAsset: string
}

export interface PositionRow extends StockPositionVO {
  track?: StockTrackVO
  costAmount: number
  valuationAmount: number | null
  effectiveHoldingProfitLoss: number | null
  effectiveHoldingProfitRate: number | null
  effectivePositionRatio: number | null
  quoteStatus: QuoteState
}

export const MONEY_PRECISION = 3

export const tradeTypeLabels: Record<StockTradeType, string> = {
  BUY: '买入',
  SELL: '卖出',
  BANK_DEPOSIT: '银行转存',
  BANK_WITHDRAWAL: '银行转取',
  EX_DIVIDEND: '除权除息',
  DIVIDEND_TAX: '股息个税',
  SECURITY_TRANSFER_IN: '证券转入',
  SECURITY_TRANSFER_OUT: '证券转出',
  NEW_SHARE_CREDIT: '新股到账'
}

export const tradeTypeTagTypes: Record<
  StockTradeType,
  'primary' | 'danger' | 'success' | 'info' | 'warning'
> = {
  BUY: 'danger',
  SELL: 'success',
  BANK_DEPOSIT: 'info',
  BANK_WITHDRAWAL: 'warning',
  EX_DIVIDEND: 'primary',
  DIVIDEND_TAX: 'warning',
  SECURITY_TRANSFER_IN: 'success',
  SECURITY_TRANSFER_OUT: 'info',
  NEW_SHARE_CREDIT: 'primary'
}

export const positionViewOptions = [
  { label: '持仓概览', value: 'overview' },
  { label: '收益周期', value: 'performance' },
  { label: '全部字段', value: 'all' }
]

export const overviewColumns = new Set([
  'holdingAmount',
  'dailyProfitLoss',
  'dailyProfitRate',
  'holdingProfitLoss',
  'holdingProfitRate',
  'positionRatio',
  'quantity',
  'holdingDays',
  'latestChangeRate',
  'latestPrice',
  'averageCostPrice',
  'relatedSector',
  'openedDate',
  'importTime'
])

export const performanceColumns = new Set([
  'dailyProfitLoss',
  'dailyProfitRate',
  'portfolioProfitLoss',
  'portfolioChangeRate',
  'holdingProfitLoss',
  'holdingProfitRate',
  'cumulativeProfitLoss',
  'cumulativeProfitRate',
  'weeklyProfitLoss',
  'monthlyProfitLoss',
  'yearlyProfitLoss',
  'latestChangeRate',
  'breakEvenChangeRate',
  'oneMonthChangeRate',
  'threeMonthChangeRate',
  'sixMonthChangeRate',
  'oneYearChangeRate'
])

export const quoteStatusLabels: Record<QuoteState, string> = {
  REALTIME: '实时行情',
  DELAYED: '延时行情',
  CACHED: '缓存行情',
  UNAVAILABLE: '行情异常',
  SNAPSHOT: 'Excel 快照',
  NOT_TRACKED: '未在个股池',
  NOT_LOADED: '手工数据'
}

export const quoteStatusTypes: Record<QuoteState, 'success' | 'warning' | 'info' | 'danger'> = {
  REALTIME: 'success',
  DELAYED: 'warning',
  CACHED: 'info',
  UNAVAILABLE: 'danger',
  SNAPSHOT: 'info',
  NOT_TRACKED: 'warning',
  NOT_LOADED: 'info'
}

export const positionSortGetters: Record<string, (row: PositionRow) => SortValue> = {
  name: (row) => `${row.name}${row.symbol}`,
  holdingAmount: (row) => row.valuationAmount,
  dailyProfitLoss: (row) => row.dailyProfitLoss,
  dailyProfitRate: (row) => row.dailyProfitRate,
  portfolioProfitLoss: (row) => row.portfolioProfitLoss,
  portfolioChangeRate: (row) => row.portfolioChangeRate,
  holdingProfitLoss: (row) => row.effectiveHoldingProfitLoss,
  holdingProfitRate: (row) => row.effectiveHoldingProfitRate,
  cumulativeProfitLoss: (row) => row.cumulativeProfitLoss,
  cumulativeProfitRate: (row) => row.cumulativeProfitRate,
  weeklyProfitLoss: (row) => row.weeklyProfitLoss,
  monthlyProfitLoss: (row) => row.monthlyProfitLoss,
  yearlyProfitLoss: (row) => row.yearlyProfitLoss,
  positionRatio: (row) => row.effectivePositionRatio,
  quantity: (row) => row.quantity,
  holdingDays: (row) => row.holdingDays,
  latestChangeRate: (row) => row.latestChangeRate,
  latestPrice: (row) => row.latestPrice,
  averageCostPrice: (row) => row.averageCostPrice,
  breakEvenChangeRate: (row) => row.breakEvenChangeRate,
  oneMonthChangeRate: (row) => row.oneMonthChangeRate,
  threeMonthChangeRate: (row) => row.threeMonthChangeRate,
  sixMonthChangeRate: (row) => row.sixMonthChangeRate,
  oneYearChangeRate: (row) => row.oneYearChangeRate,
  relatedSector: (row) => row.relatedSector,
  sectorChangeRate: (row) => row.sectorChangeRate,
  openedDate: (row) => row.openedDate,
  importTime: (row) => row.importTime
}

export const closedSortGetters: Record<string, (row: StockClosedPositionVO) => SortValue> = {
  name: (row) => `${row.name ?? ''}${row.code ?? ''}`,
  closedDate: (row) => row.closedDate,
  totalProfitLoss: (row) => row.totalProfitLoss,
  profitRate: (row) => row.profitRate,
  benchmarkChangeRate: (row) => row.benchmarkChangeRate,
  excessReturnRate: (row) => row.excessReturnRate,
  buyAveragePrice: (row) => row.buyAveragePrice,
  sellAveragePrice: (row) => row.sellAveragePrice,
  holdingDays: (row) => row.holdingDays,
  daysSinceClosed: (row) => row.daysSinceClosed,
  tradingFee: (row) => row.tradingFee,
  openedDate: (row) => row.openedDate,
  updateTime: (row) => row.updateTime
}

export const buildPositionRow = (
  position: StockPositionVO,
  trackMap: Map<number, StockTrackVO>,
  totalAsset: number | null
): PositionRow => {
  const costAmount = new Decimal(position.quantity)
    .times(position.averageCostPrice)
    .toDecimalPlaces(MONEY_PRECISION)
  const valuationAmount =
    position.holdingAmount ??
    (position.latestPrice === null
      ? null
      : new Decimal(position.quantity)
          .times(position.latestPrice)
          .toDecimalPlaces(MONEY_PRECISION)
          .toNumber())
  const holdingProfitLoss =
    position.holdingProfitLoss ??
    (valuationAmount === null
      ? null
      : new Decimal(valuationAmount).minus(costAmount).toDecimalPlaces(MONEY_PRECISION).toNumber())
  const holdingProfitRate =
    position.holdingProfitRate ??
    (holdingProfitLoss === null || costAmount.isZero()
      ? null
      : new Decimal(holdingProfitLoss)
          .dividedBy(costAmount)
          .times(100)
          .toDecimalPlaces(2)
          .toNumber())
  const positionRatio =
    position.positionRatio ??
    (valuationAmount === null || totalAsset === null || new Decimal(totalAsset).isZero()
      ? null
      : new Decimal(valuationAmount).dividedBy(totalAsset).times(100).toDecimalPlaces(2).toNumber())
  const track = trackMap.get(position.stockId)
  return {
    ...position,
    track,
    costAmount: costAmount.toNumber(),
    valuationAmount,
    effectiveHoldingProfitLoss: holdingProfitLoss,
    effectiveHoldingProfitRate: holdingProfitRate,
    effectivePositionRatio: positionRatio,
    quoteStatus: position.importTime ? 'SNAPSHOT' : track ? 'NOT_LOADED' : 'NOT_TRACKED'
  }
}

export const sortRows = <T,>(
  source: T[],
  state: { prop: string; order: SortOrder },
  getters: Record<string, (row: T) => SortValue>
) => {
  if (!state.prop || !state.order || !getters[state.prop]) return source
  const getter = getters[state.prop]
  const direction = state.order === 'ascending' ? 1 : -1
  return source
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      const leftValue = getter(left.row)
      const rightValue = getter(right.row)
      const leftEmpty = leftValue === null || leftValue === undefined || leftValue === ''
      const rightEmpty = rightValue === null || rightValue === undefined || rightValue === ''
      if (leftEmpty && rightEmpty) return left.index - right.index
      if (leftEmpty) return 1
      if (rightEmpty) return -1
      const comparison =
        typeof leftValue === 'number' && typeof rightValue === 'number'
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue), 'zh-CN', { numeric: true })
      return comparison === 0 ? left.index - right.index : comparison * direction
    })
    .map((item) => item.row)
}

export const sumOptional = (values: Array<number | null | undefined>) => {
  const usable = values.filter((value): value is number => value !== null && value !== undefined)
  return usable.length ? usable.reduce((sum, value) => sum.plus(value), new Decimal(0)).toNumber() : null
}

export const averageOptional = (values: Array<number | null | undefined>) => {
  const usable = values.filter((value): value is number => value !== null && value !== undefined)
  return usable.length
    ? new Decimal(sumOptional(usable) ?? 0).dividedBy(usable.length).toDecimalPlaces(2).toNumber()
    : null
}

export const buildPositionSummary = (rows: PositionRow[], totalAssetInput: number | null) => {
  let holdingAmount = new Decimal(0)
  let holdingProfitLoss = new Decimal(0)
  let dailyProfitLoss = new Decimal(0)
  let missingValuationCount = 0
  let risingCount = 0
  let fallingCount = 0
  rows.forEach((row) => {
    if (row.valuationAmount === null) missingValuationCount++
    else holdingAmount = holdingAmount.plus(row.valuationAmount)
    if (row.effectiveHoldingProfitLoss !== null)
      holdingProfitLoss = holdingProfitLoss.plus(row.effectiveHoldingProfitLoss)
    if (row.dailyProfitLoss !== null) dailyProfitLoss = dailyProfitLoss.plus(row.dailyProfitLoss)
    if ((row.dailyProfitRate ?? 0) > 0) risingCount++
    if ((row.dailyProfitRate ?? 0) < 0) fallingCount++
  })
  const totalAsset = totalAssetInput
  const availableAsset =
    totalAsset === null || missingValuationCount > 0
      ? null
      : new Decimal(totalAsset).minus(holdingAmount).toDecimalPlaces(MONEY_PRECISION).toNumber()
  const positionRatio =
    totalAsset && !new Decimal(totalAsset).isZero()
      ? holdingAmount.dividedBy(totalAsset).times(100).toDecimalPlaces(2).toNumber()
      : sumOptional(rows.map((row) => row.effectivePositionRatio))
  const importTimes = rows
    .map((row) => row.importTime)
    .filter((value): value is string => Boolean(value))
  return {
    totalAsset,
    availableAsset,
    holdingAmount: holdingAmount.toDecimalPlaces(MONEY_PRECISION).toNumber(),
    holdingProfitLoss: holdingProfitLoss.toDecimalPlaces(MONEY_PRECISION).toNumber(),
    dailyProfitLoss: dailyProfitLoss.toDecimalPlaces(MONEY_PRECISION).toNumber(),
    positionRatio,
    positionCount: rows.length,
    risingCount,
    fallingCount,
    missingValuationCount,
    latestImportTime: importTimes.sort().at(-1) ?? null
  }
}

export const buildClosedSummary = (values: StockClosedPositionVO[]) => {
  const profitRows = values.filter((row) => row.totalProfitLoss !== null)
  const wins = profitRows.filter((row) => (row.totalProfitLoss ?? 0) > 0).length
  return {
    count: values.length,
    winRate: profitRows.length
      ? new Decimal(wins).dividedBy(profitRows.length).times(100).toNumber()
      : null,
    totalProfitLoss: sumOptional(values.map((row) => row.totalProfitLoss)) ?? 0,
    averageExcessReturn: averageOptional(values.map((row) => row.excessReturnRate)),
    averageHoldingDays: averageOptional(values.map((row) => row.holdingDays))
  }
}

export const disableFutureDate = (date: Date) => dayjs(date).isAfter(dayjs(), 'day')
export const toNumber = (value?: string | number | null) =>
  value === null || value === undefined || value === '' ? null : Number(value)
export const formatPrice = (value?: number | null) => formatPriceValue(value, MONEY_PRECISION)
export const formatAmount = (value?: number | null) =>
  formatNumber(value, { digits: MONEY_PRECISION, minDigits: MONEY_PRECISION })
export const formatSignedAmount = (value?: number | null) =>
  formatNumber(value, { digits: MONEY_PRECISION, minDigits: MONEY_PRECISION, sign: true })
export const formatPercent = (value?: number | null) => formatPercentValue(value, { sign: true })
export const formatQuantity = (value?: number | null) => formatQuantityValue(value)
export const formatDateTime = (value?: string | null) => formatDateTimeValue(value)
export const formatShortDateTime = (value: string) => formatDateTimeValue(value, 'MM-DD HH:mm')
export const formatTradeTime = (value?: string | null) => (value ? value.slice(0, 8) : '--')
export const formatDays = (value?: number | null) =>
  value === undefined || value === null ? '--' : `${Number(value).toFixed(1)} 天`
export const formatMoneyText = (value?: string | number | null) =>
  value === null || value === undefined ? '--' : formatAmount(Number(value))
export const formatSignedMoneyText = (value?: string | number | null) =>
  value === null || value === undefined ? '--' : formatSignedAmount(Number(value))

export const getPositionSummaries = ({
  columns,
  data
}: {
  columns: Array<{ property?: string }>
  data: PositionRow[]
}) => {
  const positionRows = data
  const summaryGetters: Record<string, () => string> = {
    holdingAmount: () => formatAmount(sumOptional(positionRows.map((row) => row.valuationAmount))),
    dailyProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.dailyProfitLoss))),
    portfolioProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.portfolioProfitLoss))),
    holdingProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.effectiveHoldingProfitLoss))),
    cumulativeProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.cumulativeProfitLoss))),
    weeklyProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.weeklyProfitLoss))),
    monthlyProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.monthlyProfitLoss))),
    yearlyProfitLoss: () =>
      formatSignedAmount(sumOptional(positionRows.map((row) => row.yearlyProfitLoss))),
    positionRatio: () =>
      formatPercent(sumOptional(positionRows.map((row) => row.effectivePositionRatio))),
    quantity: () => formatQuantity(sumOptional(positionRows.map((row) => row.quantity)))
  }
  return columns.map((column, index) => {
    if (index === 0) return '当前结果合计'
    return summaryGetters[column.property ?? '']?.() ?? ''
  })
}

export const stockSymbol = (market?: string | null, code?: string | null) =>
  market && code ? `${market}:${code}` : code || '--'

export const changeClass = (value?: number | null) =>
  value === undefined || value === null || Number(value) === 0
    ? 'profit-flat'
    : Number(value) > 0
      ? 'profit-up'
      : 'profit-down'
