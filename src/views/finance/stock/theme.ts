/**
 * 财务主题色解析：ECharts 等 Canvas 场景无法使用 CSS var()，这里按当前明暗主题解析设计变量。
 * 变量定义见 ./styles/tokens.css。
 */
const TOKEN_FALLBACKS = {
  up: '#cf2e2e',
  'up-strong': '#b42318',
  'up-soft': '#fee2e2',
  down: '#16845b',
  'down-strong': '#166534',
  'down-soft': '#dcfce7',
  flat: '#8b96a5',
  info: '#2563eb',
  'info-strong': '#1d4ed8',
  'info-soft': '#dbeafe',
  warning: '#d97706',
  'warning-strong': '#b45309',
  'warning-text': '#a65f00',
  'warning-soft': '#fff8ec',
  'warning-gold': '#b7791f',
  accent: '#0b8f87',
  'accent-strong': '#075f5a',
  'accent-text': '#047a74',
  'accent-soft': '#e8f7f5',
  'accent-softer': '#f0faf8',
  'accent-border': '#b8e4df',
  ai: '#7c3aed',
  'chart-cyan': '#0891b2',
  'chart-indigo': '#111827',
  border: '#e5e7eb',
  'text-muted': '#8b96a5',
  'text-secondary': '#64748b',
  surface: '#fff',
  'surface-muted': '#fafbfc'
} as const

export type FinanceToken = keyof typeof TOKEN_FALLBACKS

/** 读取当前主题下的财务设计变量值，未初始化 DOM 时回退为亮色值 */
export const financeColor = (token: FinanceToken): string => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return TOKEN_FALLBACKS[token]
  }
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--finance-${token}`)
    .trim()
  return value || TOKEN_FALLBACKS[token]
}

/** 图表通用色板 */
export const financeChartPalette = () => ({
  up: financeColor('up'),
  upStrong: financeColor('up-strong'),
  down: financeColor('down'),
  downStrong: financeColor('down-strong'),
  flat: financeColor('flat'),
  info: financeColor('info'),
  infoStrong: financeColor('info-strong'),
  warning: financeColor('warning'),
  warningStrong: financeColor('warning-strong'),
  warningGold: financeColor('warning-gold'),
  accent: financeColor('accent'),
  accentStrong: financeColor('accent-strong'),
  ai: financeColor('ai'),
  cyan: financeColor('chart-cyan'),
  indigo: financeColor('chart-indigo'),
  border: financeColor('border'),
  textMuted: financeColor('text-muted'),
  textSecondary: financeColor('text-secondary'),
  surface: financeColor('surface')
})

export type FinanceChartPalette = ReturnType<typeof financeChartPalette>
