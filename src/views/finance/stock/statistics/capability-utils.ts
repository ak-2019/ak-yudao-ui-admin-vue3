import type { EChartsOption } from 'echarts'
import type {
  StockCapabilityAnalysisVO,
  StockCapabilityCohortVO,
  StockCapabilityFactVO,
  StockReliabilityLevel,
  StockStatisticsResult
} from '@/api/finance/stock'
import type { financeChartPalette } from '@/views/finance/stock/theme'

export type SortOrder = 'ascending' | 'descending' | null
export type DetailSort = { prop: string; order: SortOrder }
export type DetailResultFilter = 'ALL' | StockStatisticsResult | 'MISSING'
export type DetailStatusFilter = 'ALL' | 'ACTIVE' | 'ENDED'
export type DetailMode = 'CAPABILITY' | 'BENCHMARK'
export type BenchmarkOutcomeFilter = 'ALL' | 'OUTPERFORM' | 'LAG' | 'MISSING'

export const cohortHorizons = ['D0', 'D1', 'D3', 'D5', 'D10']

export interface QualityMetric {
  key: string
  label: string
  value: number
  trackIds: number[]
}

export function buildQualityMetrics(
  analysis: StockCapabilityAnalysisVO | undefined,
  startedFacts: StockCapabilityFactVO[]
): QualityMetric[] {
  if (!analysis) return []
  const facts = analysis.stocks
  return [
    {
      key: 'pool',
      label: '个股池',
      value: analysis.quality.poolStockCount,
      trackIds: facts.map((fact) => fact.trackId)
    },
    {
      key: 'started',
      label: '已开始',
      value: analysis.quality.startedCount,
      trackIds: startedFacts.map((fact) => fact.trackId)
    },
    {
      key: 'active',
      label: '当前有效',
      value: analysis.quality.currentActiveCount,
      trackIds: facts.filter((fact) => fact.activeAsOf).map((fact) => fact.trackId)
    },
    {
      key: 'ended',
      label: '已结束',
      value: analysis.quality.endedCount,
      trackIds: facts
        .filter((fact) => fact.trackingEndDate && fact.trackingEndDate < analysis.asOfDate)
        .map((fact) => fact.trackId)
    },
    {
      key: 'valid',
      label: '累计有效',
      value: analysis.quality.cumulativeValidCount,
      trackIds: facts
        .filter((fact) => fact.cumulativeChangePercent !== null)
        .map((fact) => fact.trackId)
    },
    {
      key: 'daily-missing',
      label: '当日缺失',
      value: analysis.quality.dailyMissingCount,
      trackIds: facts
        .filter((fact) => fact.activeAsOf && fact.currentDailyChangePercent === null)
        .map((fact) => fact.trackId)
    },
    {
      key: 'd0-missing',
      label: '跟踪日缺失',
      value: analysis.quality.d0MissingCount,
      trackIds: startedFacts.filter((fact) => !fact.d0Available).map((fact) => fact.trackId)
    },
    {
      key: 'under-5',
      label: '不足 5 日',
      value: analysis.quality.insufficient5Count,
      trackIds: startedFacts.filter((fact) => fact.validTradingDays < 5).map((fact) => fact.trackId)
    },
    {
      key: 'under-10',
      label: '不足 10 日',
      value: analysis.quality.insufficient10Count,
      trackIds: startedFacts.filter((fact) => fact.validTradingDays < 10).map((fact) => fact.trackId)
    }
  ]
}

type ChartPalette = ReturnType<typeof financeChartPalette>

export function buildDistributionChartOptions(
  analysis: StockCapabilityAnalysisVO | undefined,
  chartPalette: ChartPalette
): EChartsOption {
  return {
    grid: { left: 20, right: 18, top: 18, bottom: 20, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: {
      type: 'category',
      data: analysis?.distribution.buckets.map((bucket) => bucket.label) ?? [],
      axisLabel: { interval: 0 }
    },
    yAxis: {
      type: 'value',
      name: '股票数',
      minInterval: 1,
      splitLine: { lineStyle: { color: chartPalette.border } }
    },
    series: [
      {
        id: 'capability-distribution',
        type: 'bar',
        cursor: 'pointer',
        barMaxWidth: 48,
        data:
          analysis?.distribution.buckets.map((bucket, index) => ({
            value: bucket.count,
            itemStyle: {
              color: [
                chartPalette.upStrong,
                chartPalette.warning,
                chartPalette.accent,
                chartPalette.downStrong
              ][index]
            }
          })) ?? []
      }
    ]
  }
}

export const findCohortMetric = (cohort: StockCapabilityCohortVO, horizon: string) =>
  cohort.horizons.find((metric) => metric.horizon === horizon)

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

export const displayDailyChange = (fact: StockCapabilityFactVO) =>
  fact.currentDailyChangePercent ?? fact.latestDailyChangePercent

export const compareFactRows = (
  left: StockCapabilityFactVO,
  right: StockCapabilityFactVO,
  sort: DetailSort
) => {
  if (!sort.order) return 0
  if (sort.prop === 'currentDailyChangePercent') {
    return compareNumber(displayDailyChange(left), displayDailyChange(right), sort.order)
  }
  if (sort.prop === 'groupNames') {
    return compareText(left.groupNames.join('、'), right.groupNames.join('、'), sort.order)
  }
  const textProps = new Set([
    'name',
    'symbol',
    'trackingStartDate',
    'trackingEndDate',
    'cumulativeResult'
  ])
  if (textProps.has(sort.prop)) {
    const leftValue = Reflect.get(left, sort.prop)
    const rightValue = Reflect.get(right, sort.prop)
    return compareText(
      typeof leftValue === 'string' ? leftValue : null,
      typeof rightValue === 'string' ? rightValue : null,
      sort.order
    )
  }
  const numberProps = new Set([
    'currentDailyChangePercent',
    'tracking5ChangePercent',
    'tracking10ChangePercent',
    'cumulativeChangePercent',
    'previousCumulativeChangePercent',
    'validTradingDays'
  ])
  if (numberProps.has(sort.prop)) {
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

export const formatPoints = (value?: number | null) =>
  value === undefined || value === null
    ? '--'
    : `${value > 0 ? '+' : ''}${value.toFixed(2)} 个百分点`

export const changeClass = (value?: number | null) => {
  if (value === undefined || value === null || value === 0) return 'price-flat'
  return value > 0 ? 'price-up' : 'price-down'
}

export const resultLabel = (result: StockStatisticsResult) =>
  result === 'WIN' ? '上涨' : result === 'LOSS' ? '下跌' : '平盘'

export const resultTagType = (result: StockStatisticsResult) =>
  result === 'WIN' ? 'danger' : result === 'LOSS' ? 'success' : 'info'

export const reliabilityLabel = (level: StockReliabilityLevel) => {
  const labels: Record<StockReliabilityLevel, string> = {
    NONE: '暂无有效样本',
    LOW: '低可靠性',
    MEDIUM: '中可靠性',
    HIGH: '高可靠性'
  }
  return labels[level]
}

export const reliabilityTagType = (level: StockReliabilityLevel) => {
  if (level === 'HIGH') return 'success'
  if (level === 'MEDIUM') return 'warning'
  return 'info'
}
