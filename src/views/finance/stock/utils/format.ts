import dayjs from 'dayjs'

/** 财务/股票模块通用的空值占位文本 */
export const EMPTY_TEXT = '--'

export type NumericInput = number | string | null | undefined

/** 转为有限数值，空值、非数字返回 null */
export const toFiniteNumber = (value: NumericInput): number | null => {
  if (value === null || value === undefined || value === '') return null
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

export interface FormatNumberOptions {
  /** 最多保留小数位，默认 2 */
  digits?: number
  /** 最少保留小数位，默认与 digits 相同 */
  minDigits?: number
  /** 正数是否带 + 号 */
  sign?: boolean
  empty?: string
}

/** 金额/数量等本地化数字格式化 */
export const formatNumber = (value: NumericInput, options: FormatNumberOptions = {}): string => {
  const numeric = toFiniteNumber(value)
  if (numeric === null) return options.empty ?? EMPTY_TEXT
  const { digits = 2, minDigits = digits, sign = false } = options
  const text = numeric.toLocaleString('zh-CN', {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: digits
  })
  return sign && numeric > 0 ? `+${text}` : text
}

/** 价格格式化（固定位数，无千分位） */
export const formatPrice = (value: NumericInput, digits = 2, empty = EMPTY_TEXT): string => {
  const numeric = toFiniteNumber(value)
  return numeric === null ? empty : numeric.toFixed(digits)
}

/** 带正负号固定位数格式化 */
export const formatSigned = (value: NumericInput, digits = 2, empty = EMPTY_TEXT): string => {
  const numeric = toFiniteNumber(value)
  if (numeric === null) return empty
  return `${numeric > 0 ? '+' : ''}${numeric.toFixed(digits)}`
}

export interface FormatPercentOptions {
  /** 小数位，默认 2 */
  digits?: number
  /** 正数是否带 + 号 */
  sign?: boolean
  /** 入参是否为 0~1 的比率（需要乘以 100） */
  ratio?: boolean
  empty?: string
}

/** 百分比格式化 */
export const formatPercent = (value: NumericInput, options: FormatPercentOptions = {}): string => {
  const numeric = toFiniteNumber(value)
  if (numeric === null) return options.empty ?? EMPTY_TEXT
  const { digits = 2, sign = false, ratio = false } = options
  const scaled = ratio ? numeric * 100 : numeric
  return `${sign && scaled > 0 ? '+' : ''}${scaled.toFixed(digits)}%`
}

/** 整数格式化（带千分位） */
export const formatInteger = (value: NumericInput, empty = EMPTY_TEXT): string => {
  const numeric = toFiniteNumber(value)
  return numeric === null ? empty : Math.round(numeric).toLocaleString('zh-CN')
}

/** 数量/成交量格式化（默认最多 4 位小数） */
export const formatQuantity = (value: NumericInput, digits = 4, empty = EMPTY_TEXT): string =>
  formatNumber(value, { digits, minDigits: 0, empty })

/** 日期时间格式化 */
export const formatDateTime = (
  value: string | number | Date | null | undefined,
  format = 'YYYY-MM-DD HH:mm:ss',
  empty = EMPTY_TEXT
): string => {
  if (value === null || value === undefined || value === '') return empty
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format(format) : empty
}

export type ChangeTone = 'up' | 'down' | 'flat'

/** 判断涨跌方向：正数为 up，负数为 down，0 或空为 flat */
export const changeTone = (value: NumericInput): ChangeTone => {
  const numeric = toFiniteNumber(value)
  if (numeric === null || numeric === 0) return 'flat'
  return numeric > 0 ? 'up' : 'down'
}

/** 生成涨跌样式类名，支持 price-up/down/flat 与 profit-up/down/flat */
export const changeClass = (value: NumericInput, prefix: 'price' | 'profit' = 'price'): string =>
  `${prefix}-${changeTone(value)}`
