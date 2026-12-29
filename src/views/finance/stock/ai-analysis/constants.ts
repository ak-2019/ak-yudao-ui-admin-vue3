import type { StockAiAnalysisPeriod, StockAiAnalysisScope } from '@/api/finance/stock/ai-analysis'
import type { ChatMessageVO } from '@/api/ai/chat/message'
import type {
  StockAiAnalysisSessionVO,
  StockSystemAnalysisVO
} from '@/api/finance/stock/ai-analysis'

export type DashboardView = 'overview' | 'episodes' | 'stocks' | 'attribution' | 'discipline'
export type AnalysisView = DashboardView | 'capability' | 'rules' | 'report' | 'context' | 'history'
export type AnalysisSource = 'system' | 'ai' | 'evidence' | 'history'
export type DatePreset = 'TODAY' | 'WEEK' | 'MONTH' | 'LAST_5' | 'LAST_20' | 'YEAR' | 'CUSTOM'
export type ReportRunStatus =
  | 'idle'
  | 'preparing'
  | 'connecting'
  | 'waiting'
  | 'generating'
  | 'completed'
  | 'stopped'
  | 'interrupted'
  | 'failed'
export type StreamPurpose = 'report' | 'question'
export type ReportStatusTone = 'neutral' | 'active' | 'success' | 'warning' | 'danger'
export type ReportStatusTagType = 'primary' | 'success' | 'info' | 'warning' | 'danger'

export interface ScopeWorkspaceState {
  period: StockAiAnalysisPeriod
  datePreset: DatePreset
  customDateRange: [string, string]
  activeView: AnalysisView
  systemAnalysis?: StockSystemAnalysisVO
  session?: StockAiAnalysisSessionVO
  aiInputContext: string
  messages: ChatMessageVO[]
  activeConversationId?: number
  activeTitle: string
  question: string
  reportStatus: ReportRunStatus
  reportStatusDetail: string
  streamPurpose: StreamPurpose
  reportStartedAt?: number
  reportFinishedAt?: number
  lastResponseAt?: number
}

export const runningReportStatuses: ReportRunStatus[] = [
  'preparing',
  'connecting',
  'waiting',
  'generating'
]
export const streamingReportStatuses: ReportRunStatus[] = ['connecting', 'waiting', 'generating']
export const dashboardViews: AnalysisView[] = [
  'overview',
  'episodes',
  'stocks',
  'attribution',
  'discipline'
]
export const analysisNavigationGroups: Array<{
  label: string
  items: Array<{
    label: string
    value: AnalysisView
    icon: string
    shortDescription: string
  }>
}> = [
  {
    label: '本期复盘',
    items: [
      {
        label: '决策总览',
        value: 'overview',
        icon: 'ep:data-analysis',
        shortDescription: '先看结果与关键决策'
      },
      {
        label: '交易回合',
        value: 'episodes',
        icon: 'ep:connection',
        shortDescription: '按建仓到退出复盘'
      },
      {
        label: '逐股表现',
        value: 'stocks',
        icon: 'ep:trend-charts',
        shortDescription: '比较个股贡献与表现'
      },
      {
        label: '收益归因',
        value: 'attribution',
        icon: 'ep:pie-chart',
        shortDescription: '拆解市场、行业与选股'
      },
      {
        label: '纪律审计',
        value: 'discipline',
        icon: 'ep:checked',
        shortDescription: '检查计划、风险与数据'
      }
    ]
  },
  {
    label: '能力建设',
    items: [
      {
        label: '长期能力',
        value: 'capability',
        icon: 'ep:histogram',
        shortDescription: '观察多周期能力趋势'
      },
      { label: '个人规则', value: 'rules', icon: 'ep:list', shortDescription: '沉淀并验证复盘规则' }
    ]
  },
  {
    label: 'AI 与证据',
    items: [
      {
        label: 'AI 深度报告',
        value: 'report',
        icon: 'ep:magic-stick',
        shortDescription: '生成报告并继续追问'
      },
      {
        label: '输入证据',
        value: 'context',
        icon: 'ep:collection',
        shortDescription: '核对发送给模型的数据'
      },
      {
        label: '历史分析',
        value: 'history',
        icon: 'ep:clock',
        shortDescription: '恢复过去报告与对话'
      }
    ]
  }
]
export const analysisViewMeta: Record<
  AnalysisView,
  {
    label: string
    icon: string
    source: AnalysisSource
    sourceIcon: string
    sourceLabel: string
    description: string
    guidance: string
  }
> = {
  overview: {
    label: '决策总览',
    icon: 'ep:data-analysis',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统确定性结果',
    description: '用规则与公式先确认本期收益、风险、关键决策和数据覆盖。',
    guidance: '先定位影响最大的正负决策，再进入交易回合核对过程证据。'
  },
  episodes: {
    label: '交易回合',
    icon: 'ep:connection',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统确定性结果',
    description: '按一轮建仓、持有和退出重组流水，检查每个回合的真实结果。',
    guidance: '优先查看亏损、数据不完整或明显跑输基准的交易回合。'
  },
  stocks: {
    label: '逐股表现',
    icon: 'ep:trend-charts',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统确定性结果',
    description: '横向比较各股票的收益贡献、持有表现和相对基准结果。',
    guidance: '识别主要盈利来源和拖累项，再结合收益归因判断是否属于选股能力。'
  },
  attribution: {
    label: '收益归因',
    icon: 'ep:pie-chart',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统确定性结果',
    description: '拆分市场、行业、个股、择时、仓位与费用对结果的影响。',
    guidance: '先判断收益来自市场环境还是独立决策，再决定哪些经验值得复用。'
  },
  discipline: {
    label: '纪律审计',
    icon: 'ep:checked',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统确定性结果',
    description: '核对交易计划、纪律执行、风险项和数据完整性。',
    guidance: '把明确违反计划的行为转为下一周期可检查的个人规则。'
  },
  capability: {
    label: '长期能力',
    icon: 'ep:histogram',
    source: 'system',
    sourceIcon: 'ep:cpu',
    sourceLabel: '系统历史统计',
    description: '跨周期观察选股、买入、卖出、仓位和纪律能力是否改善。',
    guidance: '不要只看单次分数，结合样本数、数据完整度和历史证据判断趋势。'
  },
  rules: {
    label: '个人规则',
    icon: 'ep:list',
    source: 'system',
    sourceIcon: 'ep:user',
    sourceLabel: '用户确认规则',
    description: '将复盘结论沉淀为下一周期可执行、可验证的个人交易规则。',
    guidance: '从少量高频错误开始，每条规则都要有明确指标、阈值和适用范围。'
  },
  report: {
    label: 'AI 深度报告',
    icon: 'ep:magic-stick',
    source: 'ai',
    sourceIcon: 'ep:magic-stick',
    sourceLabel: 'AI 模型推断',
    description: '基于系统事实数据生成结构化复盘，并支持围绕报告继续追问。',
    guidance: '先确认报告状态和输入数据，再把 AI 观点与系统确定性结果交叉核对。'
  },
  context: {
    label: '输入证据',
    icon: 'ep:collection',
    source: 'evidence',
    sourceIcon: 'ep:document',
    sourceLabel: '当次模型输入',
    description: '完整查看发送给 AI 的持仓、交易、行情与规则上下文。',
    guidance: '若报告结论异常，先检查日期、样本覆盖、行情缺失和具体输入事实。'
  },
  history: {
    label: '历史分析',
    icon: 'ep:clock',
    source: 'history',
    sourceIcon: 'ep:clock',
    sourceLabel: '历史会话快照',
    description: '按当前分析对象恢复过去生成的报告、输入数据和追问记录。',
    guidance: '选择历史会话后会进入 AI 深度报告，可继续追问、复制或下载。'
  }
}
export const analysisScopeOptions = [
  { label: '综合复盘', value: 'COMPREHENSIVE' },
  { label: '当前持仓', value: 'POSITION' },
  { label: '已清仓', value: 'CLOSED_POSITION' },
  { label: '交易流水', value: 'TRADE_RECORD' }
]
export const datePresetOptions: Array<{ label: string; value: DatePreset }> = [
  { label: '今日', value: 'TODAY' },
  { label: '本周', value: 'WEEK' },
  { label: '本月', value: 'MONTH' },
  { label: '近 5 交易日', value: 'LAST_5' },
  { label: '近 20 交易日', value: 'LAST_20' },
  { label: '今年', value: 'YEAR' },
  { label: '自定义', value: 'CUSTOM' }
]
export const analysisScopeDescriptionMap: Record<StockAiAnalysisScope, string> = {
  COMPREHENSIVE: '持仓、成交、清仓与行情的联合复盘',
  POSITION: '当前持仓快照与所选区间行情表现',
  CLOSED_POSITION: '按清仓日期复盘已实现盈亏与退出质量',
  TRADE_RECORD: '按成交日期检查交易行为、费用与纪律'
}
export const analysisScopeEmptyDescriptionMap: Record<StockAiAnalysisScope, string> = {
  COMPREHENSIVE: '汇总持仓、成交、清仓和行情数据，生成综合账户复盘',
  POSITION: '分析当前持仓集中度、相对基准表现、技术状态与条件化计划',
  CLOSED_POSITION: '分析区间清仓胜率、盈亏因子、超额收益与重复行为模式',
  TRADE_RECORD: '区分证券买卖、资金划转和公司行为，检查频次、费用与纪律'
}
export const quickPromptMap: Record<StockAiAnalysisScope, string[]> = {
  COMPREHENSIVE: [
    '为什么跑输基准？',
    '哪三笔交易最需要复盘？',
    '当前最大风险是什么？',
    '给出下一周期检查清单'
  ],
  POSITION: [
    '哪只持仓风险贡献最大？',
    '哪些持仓跑输基准？',
    '给出逐股触发与失效条件',
    '仓位集中度如何调整？'
  ],
  CLOSED_POSITION: [
    '最常见的亏损模式是什么？',
    '哪些清仓时机质量最差？',
    '盈利与亏损样本有何差异？',
    '给出未回测规则草案'
  ],
  TRADE_RECORD: [
    '是否存在追涨杀跌？',
    '交易费用侵蚀有多大？',
    '哪些交易频率异常？',
    '给出纪律检查清单'
  ]
}
