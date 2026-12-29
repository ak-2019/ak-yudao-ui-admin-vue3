import { ref } from 'vue'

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

type FinanceChartPalette = {
  up: string
  upStrong: string
  down: string
  downStrong: string
  flat: string
  info: string
  infoStrong: string
  warning: string
  warningStrong: string
  warningGold: string
  accent: string
  accentStrong: string
  ai: string
  cyan: string
  indigo: string
  border: string
  textMuted: string
  textSecondary: string
  surface: string
}

export type { FinanceChartPalette }

/**
 * 监听 html.dark 切换：Element Plus 暗色模式通过 class 切换，图表配置在 computed 中读取色板时自动重新计算。
 */
const darkThemeVersion = ref(0)
let themeObserverAttached = false

const ensureThemeObserver = () => {
  if (themeObserverAttached || typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return
  }
  themeObserverAttached = true
  const observer = new MutationObserver(() => {
    darkThemeVersion.value++
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
}

/** 读取当前主题下的财务设计变量值，未初始化 DOM 时回退为亮色值；在 computed 中调用可响应明暗切换 */
export const financeColor = (token: FinanceToken): string => {
  ensureThemeObserver()
  // 建立响应式依赖
  void darkThemeVersion.value
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return TOKEN_FALLBACKS[token]
  }
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--finance-${token}`)
    .trim()
  return value || TOKEN_FALLBACKS[token]
}

let cachedPaletteVersion = -1
let cachedPalette: FinanceChartPalette | null = null

const buildPalette = (): FinanceChartPalette => ({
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

/**
 * 图表通用色板：返回响应式代理，在 computed 中访问属性会在明暗切换后自动重新计算图表配置。
 */
export const financeChartPalette = (): FinanceChartPalette => {
  ensureThemeObserver()
  return new Proxy({} as FinanceChartPalette, {
    get(_target, property: string) {
      void darkThemeVersion.value
      if (cachedPalette === null || cachedPaletteVersion !== darkThemeVersion.value) {
        cachedPalette = buildPalette()
        cachedPaletteVersion = darkThemeVersion.value
      }
      return cachedPalette[property as keyof FinanceChartPalette]
    }
  })
}

export const useFinanceChartPalette = financeChartPalette
