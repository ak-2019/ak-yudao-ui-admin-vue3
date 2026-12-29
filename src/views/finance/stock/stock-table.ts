import dayjs from 'dayjs'
import type {
  FinanceMarket,
  MarketDataResult,
  MarketDataStatus,
  StockPriceChangeVO,
  StockQuoteVO,
  StockTrackVO
} from '@/api/finance/stock'

export type StockSearchSource = 'local' | 'market'
export type StockRowCommand = 'group' | 'tag' | 'tracking' | 'delete'
export type GroupViewMode = 'stocks' | 'information'
export type TagMatchMode = 'ALL' | 'ANY'
export type StockScopeFilter = 'ALL' | 'ACTIVE' | 'UNTRACKED' | 'QUOTE_ISSUE'
export type TableDensity = 'compact' | 'standard'
export type FilterChipKey = 'province' | 'city' | 'industry' | 'tags' | 'trackingDate'
export type DataSyncCommand = 'market' | 'profile' | 'information'

export interface StockSearchOption {
  key: string
  source: StockSearchSource
  stockId: number | null
  symbol: string
  market: FinanceMarket
  marketName: string
  code: string
  name: string
  provider: string | null
  local: boolean
  tracked: boolean
  disabled: boolean
}

export interface StockTrackRow extends StockTrackVO {
  quote?: MarketDataResult<StockQuoteVO>
  quoteLoading: boolean
  priceChange?: StockPriceChangeVO
}

export interface ActiveFilterChip {
  key: FilterChipKey
  label: string
}

export type SortOrder = 'ascending' | 'descending' | null
export type SortValue = number | string | null | undefined

export interface TableSortChange {
  prop: string | null
  order: SortOrder
}

export interface StockTableRef {
  $el: HTMLElement
  clearSelection: () => void
  sort: (prop: string, order: Exclude<SortOrder, null>) => void
  toggleRowSelection: (row: StockTrackRow, selected?: boolean) => void
}

export const marketLabels: Record<FinanceMarket, string> = {
  SSE: '沪市',
  SZSE: '深市',
  BSE: '北交所'
}

export const textCollator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })

export const tableDensityOptions = [
  { label: '紧凑', value: 'compact' },
  { label: '标准', value: 'standard' }
]

export const statusLabel = (status?: MarketDataStatus) =>
  ({
    REALTIME: '实时',
    DELAYED: '延迟',
    CACHED: '缓存',
    UNAVAILABLE: '不可用'
  })[status ?? 'UNAVAILABLE']

export const statusTagType = (
  status?: MarketDataStatus
): 'success' | 'warning' | 'danger' | 'info' =>
  ({
    REALTIME: 'success',
    DELAYED: 'info',
    CACHED: 'warning',
    UNAVAILABLE: 'danger'
  })[status ?? 'UNAVAILABLE'] as 'success' | 'warning' | 'danger' | 'info'

export const sortValueGetters = {
  name: (row: StockTrackRow) => row.name,
  symbol: (row: StockTrackRow) => row.symbol,
  province: (row: StockTrackRow) => row.province,
  city: (row: StockTrackRow) => row.city,
  industry: (row: StockTrackRow) => row.industry,
  tags: (row: StockTrackRow) => row.tags.map((tag) => tag.name).join('、'),
  market: (row: StockTrackRow) => marketLabels[row.market],
  trackingStartDate: (row: StockTrackRow) => row.trackingStartDate,
  trackingEndDate: (row: StockTrackRow) => row.trackingEndDate,
  openPrice: (row: StockTrackRow) => row.quote?.data?.openPrice,
  latestPrice: (row: StockTrackRow) => row.quote?.data?.latestPrice,
  highPrice: (row: StockTrackRow) => row.quote?.data?.highPrice,
  lowPrice: (row: StockTrackRow) => row.quote?.data?.lowPrice,
  changePercent: (row: StockTrackRow) => row.quote?.data?.changePercent,
  fiveDayChangePercent: (row: StockTrackRow) => row.priceChange?.fiveDayChangePercent,
  tenDayChangePercent: (row: StockTrackRow) => row.priceChange?.tenDayChangePercent,
  trackingCumulativeChangePercent: (row: StockTrackRow) =>
    row.priceChange?.trackingCumulativeChangePercent,
  quoteStatus: (row: StockTrackRow) => statusLabel(row.quote?.status),
  quoteTime: (row: StockTrackRow) =>
    row.quote?.sourceTime ? dayjs(row.quote.sourceTime).valueOf() : null
} satisfies Record<string, (row: StockTrackRow) => SortValue>

export type SortKey = keyof typeof sortValueGetters

export interface StockTableColumn {
  key: SortKey
  label: string
  width?: number
  minWidth?: number
  align?: 'left' | 'center' | 'right'
  showOverflowTooltip?: boolean
}

export const STOCK_COLUMN_ORDER_KEY = 'finance-stock-analysis:column-order'
export const STOCK_VISIBLE_COLUMNS_KEY = 'finance-stock-analysis:visible-columns'
export const STOCK_TABLE_DENSITY_KEY = 'finance-stock-analysis:table-density'

export const defaultTableColumns: StockTableColumn[] = [
  { key: 'name', label: '股票名称', minWidth: 116 },
  { key: 'tags', label: '标签', minWidth: 180 },
  { key: 'trackingStartDate', label: '开始跟踪', width: 120, align: 'center' },
  { key: 'trackingEndDate', label: '结束跟踪', width: 120, align: 'center' },
  { key: 'fiveDayChangePercent', label: '跟踪 5 日涨幅', width: 140, align: 'right' },
  { key: 'tenDayChangePercent', label: '跟踪 10 日涨幅', width: 148, align: 'right' },
  {
    key: 'trackingCumulativeChangePercent',
    label: '跟踪累计涨幅',
    width: 148,
    align: 'right'
  },
  { key: 'changePercent', label: '涨幅', width: 104, align: 'right' },
  { key: 'industry', label: '行业', minWidth: 136, showOverflowTooltip: true },
  { key: 'openPrice', label: '开盘', width: 104, align: 'right' },
  { key: 'latestPrice', label: '最新', width: 104, align: 'right' },
  { key: 'highPrice', label: '最高', width: 104, align: 'right' },
  { key: 'lowPrice', label: '最低', width: 104, align: 'right' },
  { key: 'province', label: '省份', width: 104, showOverflowTooltip: true },
  { key: 'city', label: '城市', width: 112, showOverflowTooltip: true },
  { key: 'symbol', label: '股票代码', width: 128 },
  { key: 'market', label: '市场', width: 90, align: 'center' },
  { key: 'quoteStatus', label: '行情状态', width: 120, align: 'center' },
  { key: 'quoteTime', label: '行情时间', minWidth: 176 }
]

export const columnPresets: Record<'core' | 'tracking', SortKey[]> = {
  core: [
    'name',
    'tags',
    'trackingStartDate',
    'fiveDayChangePercent',
    'tenDayChangePercent',
    'trackingCumulativeChangePercent',
    'changePercent',
    'latestPrice',
    'industry',
    'quoteStatus'
  ],
  tracking: [
    'name',
    'tags',
    'trackingStartDate',
    'trackingEndDate',
    'fiveDayChangePercent',
    'tenDayChangePercent',
    'trackingCumulativeChangePercent',
    'changePercent',
    'latestPrice',
    'industry',
    'province',
    'city'
  ]
}

export const isSortKey = (value: unknown): value is SortKey =>
  typeof value === 'string' && value in sortValueGetters

export const loadTableColumns = (): StockTableColumn[] => {
  try {
    const stored = localStorage.getItem(STOCK_COLUMN_ORDER_KEY)
    if (!stored) return defaultTableColumns.map((column) => ({ ...column }))
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return defaultTableColumns.map((column) => ({ ...column }))
    const storedKeys = Array.from(new Set(parsed.filter(isSortKey)))
    const orderedKeys = [
      ...storedKeys,
      ...defaultTableColumns.map((column) => column.key).filter((key) => !storedKeys.includes(key))
    ]
    return orderedKeys
      .map((key) => defaultTableColumns.find((column) => column.key === key))
      .filter((column): column is StockTableColumn => Boolean(column))
      .map((column) => ({ ...column }))
  } catch {
    return defaultTableColumns.map((column) => ({ ...column }))
  }
}

export const loadVisibleColumnKeys = (): SortKey[] => {
  try {
    const stored = localStorage.getItem(STOCK_VISIBLE_COLUMNS_KEY)
    if (!stored) return defaultTableColumns.map((column) => column.key)
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return defaultTableColumns.map((column) => column.key)
    const keys = Array.from(new Set(parsed.filter(isSortKey)))
    return keys.length > 0 ? keys : defaultTableColumns.map((column) => column.key)
  } catch {
    return defaultTableColumns.map((column) => column.key)
  }
}

export const loadTableDensity = (): TableDensity =>
  localStorage.getItem(STOCK_TABLE_DENSITY_KEY) === 'standard' ? 'standard' : 'compact'
