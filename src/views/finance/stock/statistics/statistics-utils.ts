import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'
import type {
  StockStatisticsResult,
  StockStatisticsSnapshotDetailVO,
  StockStatisticsSnapshotVO,
  StockStatisticsType
} from '@/api/finance/stock'
import type { financeChartPalette } from '@/views/finance/stock/theme'

export type DateRange = [string, string]
export type SortOrder = 'ascending' | 'descending' | null
export type DetailSort = { prop: string; order: SortOrder }
export type TrendSort = { prop: string; order: SortOrder }
export type SnapshotTableRef = { clearSelection: () => void }
export type QuickRange = '7d' | '30d' | 'all' | 'custom'
export type ResultFilter = 'ALL' | StockStatisticsResult
export interface RollingMetric {
  startDate: string | null
  endDate: string | null
  tradingDayCount: number
  sampleCount: number
  winCount: number
  lossCount: number
  flatCount: number
  winRate: number | null
}

export const seriesNames: Record<StockStatisticsType, string> = {
  DAILY: '每日成功率',
  CUMULATIVE: '累计成功率'
}
export const rollingSeriesNames = {
  5: '近 5 日加权成功率',
  20: '近 20 日加权成功率'
} as const
export const cumulativeSampleSeriesName = '累计有效股票'
export const compositionSeriesNames = {
  WIN: '每日上涨',
  LOSS: '每日下跌',
  FLAT: '每日平盘'
} as const
export const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']

export const formatSnapshotAxisDate = (date: string) => {
  const value = dayjs(date)
  return `${value.format('MM-DD')} 周${weekdayLabels[value.day()]}`
}

export const resultLabels: Record<StockStatisticsResult, string> = {
  WIN: '上涨',
  LOSS: '下跌',
  FLAT: '平盘'
}

export const emptyRollingMetric = (): RollingMetric => ({
  startDate: null,
  endDate: null,
  tradingDayCount: 0,
  sampleCount: 0,
  winCount: 0,
  lossCount: 0,
  flatCount: 0,
  winRate: null
})

export const getRollingWindowRows = (
  rows: StockStatisticsSnapshotVO[],
  endDate: string | undefined,
  windowSize: number
) => {
  if (!endDate) return []
  const endIndex = rows.findIndex((item) => item.snapshotDate === endDate)
  if (endIndex < 0) return []
  return rows.slice(Math.max(0, endIndex - windowSize + 1), endIndex + 1)
}

export const calculateRollingMetric = (
  rows: StockStatisticsSnapshotVO[],
  endDate: string | undefined,
  windowSize: number
): RollingMetric => {
  const windowRows = getRollingWindowRows(rows, endDate, windowSize)
  if (windowRows.length === 0) return emptyRollingMetric()
  const totals = windowRows.reduce(
    (result, item) => ({
      sampleCount: result.sampleCount + item.dailySampleCount,
      winCount: result.winCount + item.dailyWinCount,
      lossCount: result.lossCount + item.dailyLossCount,
      flatCount: result.flatCount + item.dailyFlatCount
    }),
    { sampleCount: 0, winCount: 0, lossCount: 0, flatCount: 0 }
  )
  return {
    startDate: windowRows[0]?.snapshotDate ?? null,
    endDate: windowRows[windowRows.length - 1]?.snapshotDate ?? null,
    tradingDayCount: windowRows.length,
    ...totals,
    winRate:
      totals.sampleCount > 0 ? Number(((totals.winCount / totals.sampleCount) * 100).toFixed(2)) : null
  }
}

const percentTooltipFormatter = (value: unknown) =>
  value === null || value === undefined ? '--' : `${value}%`

type ChartPalette = ReturnType<typeof financeChartPalette>

export function buildShortTermChartOptions(
  trend: StockStatisticsSnapshotVO[],
  allTrend: StockStatisticsSnapshotVO[],
  chartPalette: ChartPalette
): EChartsOption {
  return {
    legend: {
      top: 0,
      data: [seriesNames.DAILY, rollingSeriesNames[5], rollingSeriesNames[20]]
    },
    grid: {
      left: 24,
      right: 28,
      top: 54,
      bottom: 28,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      valueFormatter: percentTooltipFormatter
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.map((item) => formatSnapshotAxisDate(item.snapshotDate)),
      axisLabel: { hideOverlap: true }
    },
    yAxis: {
      type: 'value',
      name: '成功率（%）',
      min: 0,
      max: 100,
      axisLabel: { formatter: '{value}%' },
      splitLine: { lineStyle: { color: chartPalette.border } }
    },
    series: [
      {
        id: 'daily-success-rate',
        name: seriesNames.DAILY,
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbolSize: 7,
        cursor: 'pointer',
        connectNulls: false,
        lineStyle: { width: 2, color: chartPalette.info },
        itemStyle: { color: chartPalette.info },
        data: trend.map((item) => item.dailyWinRate)
      },
      {
        id: 'rolling-5-success-rate',
        name: rollingSeriesNames[5],
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbolSize: 6,
        cursor: 'pointer',
        connectNulls: false,
        lineStyle: { width: 2, color: chartPalette.warningGold },
        itemStyle: { color: chartPalette.warningGold },
        data: trend.map(
          (item) => calculateRollingMetric(allTrend, item.snapshotDate, 5).winRate
        )
      },
      {
        id: 'rolling-20-success-rate',
        name: rollingSeriesNames[20],
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbolSize: 6,
        cursor: 'pointer',
        connectNulls: false,
        lineStyle: { width: 2, color: chartPalette.down },
        itemStyle: { color: chartPalette.down },
        data: trend.map(
          (item) => calculateRollingMetric(allTrend, item.snapshotDate, 20).winRate
        )
      }
    ]
  }
}

export function buildLongTermChartOptions(
  trend: StockStatisticsSnapshotVO[],
  chartPalette: ChartPalette
): EChartsOption {
  return {
    legend: { top: 0, data: [seriesNames.CUMULATIVE, cumulativeSampleSeriesName] },
    grid: { left: 18, right: 18, top: 54, bottom: 28, containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: trend.map((item) => formatSnapshotAxisDate(item.snapshotDate)),
      axisLabel: { hideOverlap: true }
    },
    yAxis: [
      {
        type: 'value',
        name: '成功率',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { color: chartPalette.border } }
      },
      {
        type: 'value',
        name: '股票数',
        minInterval: 1,
        splitLine: { show: false }
      }
    ],
    series: [
      {
        id: 'cumulative-sample-count',
        name: cumulativeSampleSeriesName,
        type: 'bar',
        yAxisIndex: 1,
        barMaxWidth: 22,
        cursor: 'pointer',
        itemStyle: { color: chartPalette.flat, opacity: 0.55 },
        tooltip: { valueFormatter: (value) => `${value ?? '--'} 支` },
        data: trend.map((item) => item.sampleCount)
      },
      {
        id: 'cumulative-success-rate',
        name: seriesNames.CUMULATIVE,
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        showSymbol: true,
        symbolSize: 7,
        cursor: 'pointer',
        connectNulls: false,
        lineStyle: { width: 2, color: chartPalette.up },
        itemStyle: { color: chartPalette.up },
        tooltip: { valueFormatter: percentTooltipFormatter },
        data: trend.map((item) => item.winRate)
      }
    ]
  }
}

export function buildCompositionChartOptions(
  trend: StockStatisticsSnapshotVO[],
  chartPalette: ChartPalette
): EChartsOption {
  return {
    legend: {
      top: 0,
      data: [compositionSeriesNames.WIN, compositionSeriesNames.LOSS, compositionSeriesNames.FLAT]
    },
    grid: { left: 18, right: 18, top: 54, bottom: 28, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: {
      type: 'category',
      data: trend.map((item) => formatSnapshotAxisDate(item.snapshotDate)),
      axisLabel: { hideOverlap: true }
    },
    yAxis: {
      type: 'value',
      name: '股票数',
      minInterval: 1,
      splitLine: { lineStyle: { color: chartPalette.border } }
    },
    series: [
      {
        id: 'daily-win-count',
        name: compositionSeriesNames.WIN,
        type: 'bar',
        stack: 'daily-result',
        cursor: 'pointer',
        itemStyle: { color: chartPalette.up },
        data: trend.map((item) => item.dailyWinCount)
      },
      {
        id: 'daily-loss-count',
        name: compositionSeriesNames.LOSS,
        type: 'bar',
        stack: 'daily-result',
        cursor: 'pointer',
        itemStyle: { color: chartPalette.down },
        data: trend.map((item) => item.dailyLossCount)
      },
      {
        id: 'daily-flat-count',
        name: compositionSeriesNames.FLAT,
        type: 'bar',
        stack: 'daily-result',
        cursor: 'pointer',
        itemStyle: { color: chartPalette.flat },
        data: trend.map((item) => item.dailyFlatCount)
      }
    ]
  }
}

function compareNullable<T>(
  left: T | null | undefined,
  right: T | null | undefined,
  order: Exclude<SortOrder, null>,
  compare: (leftValue: T, rightValue: T) => number
) {
  if (left === null || left === undefined) return right === null || right === undefined ? 0 : 1
  if (right === null || right === undefined) return -1
  const result = compare(left, right)
  return order === 'ascending' ? result : -result
}

const compareText = (
  left: string | null | undefined,
  right: string | null | undefined,
  order: Exclude<SortOrder, null>
) => compareNullable(left, right, order, (a, b) => a.localeCompare(b, 'zh-CN', { numeric: true }))

const compareNumber = (
  left: number | null | undefined,
  right: number | null | undefined,
  order: Exclude<SortOrder, null>
) => compareNullable(left, right, order, (a, b) => a - b)

export const compareDetailRows = (
  left: StockStatisticsSnapshotDetailVO,
  right: StockStatisticsSnapshotDetailVO,
  sort: DetailSort,
  detailType: StockStatisticsType
) => {
  if (!sort.order) return 0
  if (sort.prop === 'name') return compareText(left.name, right.name, sort.order)
  if (sort.prop === 'symbol') return compareText(left.symbol, right.symbol, sort.order)
  if (sort.prop === 'trackingRange') {
    return (
      compareText(left.trackingStartDate, right.trackingStartDate, sort.order) ||
      compareText(left.trackingEndDate, right.trackingEndDate, sort.order)
    )
  }
  if (sort.prop === 'statisticsRange') {
    const primary = detailType === 'DAILY' ? 'lastTradeDate' : 'firstTradeDate'
    return (
      compareText(left[primary], right[primary], sort.order) ||
      compareText(left.lastTradeDate, right.lastTradeDate, sort.order)
    )
  }
  if (sort.prop === 'firstClosePrice') {
    return compareNumber(left.firstClosePrice, right.firstClosePrice, sort.order)
  }
  if (sort.prop === 'lastClosePrice') {
    return compareNumber(left.lastClosePrice, right.lastClosePrice, sort.order)
  }
  if (sort.prop === 'changePercent') {
    return compareNumber(left.changePercent, right.changePercent, sort.order)
  }
  if (sort.prop === 'result') {
    const resultOrder: Record<StockStatisticsResult, number> = { LOSS: -1, FLAT: 0, WIN: 1 }
    return compareNumber(resultOrder[left.result], resultOrder[right.result], sort.order)
  }
  return 0
}

export const compareTrendRows = (
  left: StockStatisticsSnapshotVO,
  right: StockStatisticsSnapshotVO,
  sort: TrendSort
) => {
  if (!sort.order) return 0
  if (sort.prop === 'snapshotDate') {
    return compareText(left.snapshotDate, right.snapshotDate, sort.order)
  }
  if (sort.prop === 'trackingRange') {
    return (
      compareText(left.startDate, right.startDate, sort.order) ||
      compareText(left.endDate, right.endDate, sort.order)
    )
  }
  const numericProps = new Set([
    'dailyWinRate',
    'dailySampleCount',
    'dailyWinCount',
    'dailyLossCount',
    'dailyFlatCount',
    'winRate',
    'sampleCount',
    'winCount',
    'lossCount',
    'flatCount'
  ])
  if (numericProps.has(sort.prop)) {
    const leftValue = Reflect.get(left, sort.prop)
    const rightValue = Reflect.get(right, sort.prop)
    return compareNumber(
      typeof leftValue === 'number' ? leftValue : null,
      typeof rightValue === 'number' ? rightValue : null,
      sort.order
    )
  }
  return 0
}

export const formatPercent = (value?: number | null) =>
  value === undefined || value === null ? '--' : `${value.toFixed(2)}%`

export const formatPercentagePoint = (value?: number | null) =>
  value === undefined || value === null
    ? '--'
    : `${value > 0 ? '+' : ''}${value.toFixed(2)} 个百分点`

export const formatPrice = (value?: number | null) =>
  value === undefined || value === null ? '--' : value.toFixed(2)

export const formatDateRange = (snapshot?: StockStatisticsSnapshotVO) => {
  if (!snapshot?.startDate || !snapshot.endDate) return '--'
  return `${snapshot.startDate} 至 ${snapshot.endDate}`
}

export const formatRollingRange = (metric: RollingMetric) => {
  if (!metric.startDate || !metric.endDate) return '--'
  return `${metric.startDate} 至 ${metric.endDate}`
}

export const changeClass = (value?: number | null) => {
  if (value === undefined || value === null || value === 0) return 'price-flat'
  return value > 0 ? 'price-up' : 'price-down'
}

export const resultTagType = (result: StockStatisticsResult) => {
  if (result === 'WIN') return 'danger'
  if (result === 'LOSS') return 'success'
  return 'info'
}
