import type {
  StockReviewRuleExecutionStatus,
  StockReviewRulePeriod,
  StockReviewRuleSaveVO,
  StockReviewRuleStatus,
  StockReviewRuleType,
  StockReviewRuleVO
} from '@/api/finance/stock/review-rule'

export type RuleFilter = 'ACTIVE' | 'ALL' | StockReviewRuleStatus
export type RuleForm = StockReviewRuleSaveVO & { id?: number; sourceReportId?: string }
export type RuleConditionKind = 'evaluation' | 'adherence'
export interface MetricOption {
  label: string
  value: string
  unit: string
  description: string
  suggestedValue: number
}
export interface StarterTemplate {
  id: string
  icon: string
  level: string
  description: string
  rule: RuleForm
}

export const ruleFilterOptions = [
  { label: '有效', value: 'ACTIVE' },
  { label: '启用', value: 'ENABLED' },
  { label: '草案', value: 'DRAFT' },
  { label: '全部', value: 'ALL' }
]
export const metricOptions: MetricOption[] = [
  {
    label: '追高买入次数',
    value: 'CHASE_BUY_COUNT',
    unit: '次',
    description: '分析区间内，买入日涨幅达到系统追高识别条件的成交次数。',
    suggestedValue: 0
  },
  {
    label: '恐慌卖出次数',
    value: 'PANIC_SELL_COUNT',
    unit: '次',
    description: '分析区间内，卖出日跌幅达到系统恐慌卖出识别条件的成交次数。',
    suggestedValue: 0
  },
  {
    label: '日内回转次数',
    value: 'SAME_DAY_ROUND_TRIP_COUNT',
    unit: '次',
    description: '同一股票在同一交易日同时出现买入和卖出的次数。',
    suggestedValue: 0
  },
  {
    label: '交易费用',
    value: 'TOTAL_FEE',
    unit: '元',
    description: '分析区间内证券交易产生的佣金、税费及其他费用合计。',
    suggestedValue: 100
  },
  {
    label: '证券交易次数',
    value: 'SECURITY_TRADE_COUNT',
    unit: '次',
    description: '分析区间内买入和卖出证券的成交记录总数。',
    suggestedValue: 10
  },
  {
    label: '清仓胜率',
    value: 'CLOSED_WIN_RATE',
    unit: '%',
    description: '分析区间内盈利清仓样本数占全部可判断清仓样本数的百分比。',
    suggestedValue: 50
  },
  {
    label: '超额收益',
    value: 'EXCESS_RETURN',
    unit: '%',
    description: '账户或样本收益减去同期市场基准收益后的百分比。',
    suggestedValue: 0
  },
  {
    label: '账户最大回撤',
    value: 'ACCOUNT_MAX_DRAWDOWN',
    unit: '%',
    description: '历史资产快照覆盖区间内，从净值高点到后续低点的最大跌幅。',
    suggestedValue: 10
  },
  {
    label: '总仓位比例',
    value: 'POSITION_RATIO',
    unit: '%',
    description: '全部持仓市值占账户总资产的百分比，阈值填写 80 表示 80%。',
    suggestedValue: 80
  },
  {
    label: '最大单票仓位',
    value: 'LARGEST_POSITION_RATIO',
    unit: '%',
    description: '最大单只股票市值占全部持仓市值的百分比，阈值填写 30 表示 30%。',
    suggestedValue: 30
  },
  {
    label: '计划违反次数',
    value: 'PLAN_VIOLATION_COUNT',
    unit: '次',
    description: '具备可信事前交易计划的样本中，被系统确定性判定违反计划的次数。',
    suggestedValue: 0
  },
  {
    label: '计划遵守率',
    value: 'PLAN_ADHERENCE_RATE',
    unit: '%',
    description: '可判断的事前交易计划检查项中，遵守项所占百分比。',
    suggestedValue: 80
  }
]
export const operatorOptions = [
  { label: '<', value: 'LT' },
  { label: '≤', value: 'LTE' },
  { label: '=', value: 'EQ' },
  { label: '≥', value: 'GTE' },
  { label: '>', value: 'GT' }
]
export const starterTemplates: StarterTemplate[] = [
  {
    id: 'avoid-chase-buy',
    icon: 'ep:top-right',
    level: '短线纪律',
    description: '只要本周出现一次系统可识别的追高买入，就记录为违反。',
    rule: {
      name: '禁止追高买入',
      ruleType: 'PROHIBIT',
      status: 'DRAFT',
      scope: '短线交易',
      triggerCondition: '本周存在系统可识别的追高买入行为。',
      expectedAction: '停止临时追单，等待回踩企稳或放量突破确认后再审阅交易计划。',
      invalidationCondition: '交易策略不再包含短线择时，或系统追高识别口径调整时重新评估。',
      checkPeriod: 'WEEKLY',
      evaluationMetric: 'CHASE_BUY_COUNT',
      evaluationOperator: 'GT',
      thresholdValue: 0,
      note: '新手模板：先观察两周，再结合证据调整规则。'
    }
  },
  {
    id: 'limit-largest-position',
    icon: 'ep:pie-chart',
    level: '仓位控制',
    description: '最大单只股票占全部持仓超过 30% 时记录为违反，降低单票集中风险。',
    rule: {
      name: '限制单票仓位',
      ruleType: 'PROHIBIT',
      status: 'DRAFT',
      scope: '全部持仓',
      triggerCondition: '任一股票占全部持仓的比例超过 30%。',
      expectedAction: '停止继续加仓，并根据流动性和交易计划将单票仓位降低到 30% 以内。',
      invalidationCondition: '账户仓位管理上限调整后重新评估阈值。',
      checkPeriod: 'DAILY',
      evaluationMetric: 'LARGEST_POSITION_RATIO',
      evaluationOperator: 'GT',
      thresholdValue: 30,
      note: '新手模板：30% 为参考上限，不代表适合所有风险承受能力。'
    }
  },
  {
    id: 'follow-trade-plan',
    icon: 'ep:list',
    level: '计划纪律',
    description: '存在可信事前计划且系统识别到违反行为时记录，避免用结果倒推过程。',
    rule: {
      name: '禁止违反事前交易计划',
      ruleType: 'PROHIBIT',
      status: 'DRAFT',
      scope: '计划交易',
      triggerCondition: '本周存在系统可确定性判断的事前交易计划违反行为。',
      expectedAction: '暂停新增计划外交易，先核对违反证据并完成本次复盘。',
      invalidationCondition: '交易计划缺失或只有事后补录时，本规则不可判断而不是自动违反。',
      checkPeriod: 'WEEKLY',
      evaluationMetric: 'PLAN_VIOLATION_COUNT',
      evaluationOperator: 'GT',
      thresholdValue: 0,
      note: '新手模板：只有成交前已保存的结构化计划才作为确定性纪律证据。'
    }
  }
]

export const parseJsonList = (value: string) => {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}
export const formatJson = (value: string) => {
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value || '--'
  }
}
export const conditionConfigState = (
  metric?: string,
  operator?: string,
  threshold?: number
): 'EMPTY' | 'PARTIAL' | 'COMPLETE' => {
  const values = [Boolean(metric), Boolean(operator), threshold !== undefined && threshold !== null]
  if (values.every(Boolean)) return 'COMPLETE'
  if (values.some(Boolean)) return 'PARTIAL'
  return 'EMPTY'
}
export const defaultOperator = (metric?: string) =>
  metric === 'CLOSED_WIN_RATE' || metric === 'EXCESS_RETURN' || metric === 'PLAN_ADHERENCE_RATE'
    ? 'LT'
    : 'GT'
export const conditionText = (metric?: string, operator?: string, threshold?: number) => {
  const metricItem = metricOptions.find((item) => item.value === metric)
  const operatorLabel =
    operatorOptions.find((item) => item.value === operator)?.label || operator || ''
  return `${metricItem?.label || metric || '未选择指标'} ${operatorLabel} ${threshold ?? '--'}${metricItem?.unit || ''}`
}
export const structuredFormText = (rule: Partial<RuleForm>) =>
  conditionText(rule.evaluationMetric, rule.evaluationOperator, rule.thresholdValue)
export const periodLabel = (value?: string) =>
  ({ DAILY: '每日', WEEKLY: '每周', MONTHLY: '每月', CUSTOM: '自定义' })[value || 'CUSTOM'] ||
  '自定义'

export const cleanMarkdownText = (value: string) =>
  value
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^[\s>*#`_~-]+|[\s*_`]+$/g, '')
    .trim()

export const fieldValue = (block: string, labels: string[]) => {
  const escaped = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const match = block.match(
    new RegExp(
      `(?:^|\\n)\\s*(?:[-*+]\\s*)?(?:\\*\\*)?(?:${escaped})(?:\\*\\*)?\\s*[：:]\\s*(.+?)(?=\\n|$)`,
      'i'
    )
  )
  return match ? cleanMarkdownText(match[1]) : ''
}

export const inferRuleType = (block: string): StockReviewRuleType => {
  const explicit = fieldValue(block, ['规则类型', '类型'])
  if (/禁止/.test(explicit)) return 'PROHIBIT'
  if (/保持/.test(explicit)) return 'KEEP'
  if (/改进/.test(explicit)) return 'IMPROVE'
  if (/禁止|不得|严禁|避免/.test(block)) return 'PROHIBIT'
  if (/保持|继续|坚持/.test(block)) return 'KEEP'
  return 'IMPROVE'
}

export const inferPeriod = (block: string): StockReviewRulePeriod => {
  const explicit = fieldValue(block, ['检查周期', '验证周期']) || block
  if (/每日|每天|日报/.test(explicit)) return 'DAILY'
  if (/每月|月度|月报/.test(explicit)) return 'MONTHLY'
  if (/自定义/.test(explicit)) return 'CUSTOM'
  return 'WEEKLY'
}

export const normalizeCandidateName = (value: string, index: number) => {
  const cleaned = cleanMarkdownText(value)
    .replace(/^规则\s*[一二三四五六七八九十\d]+\s*[：:、.)-]?\s*/i, '')
    .replace(/^(名称|规则名称)\s*[：:]\s*/i, '')
  return cleaned.slice(0, 120) || `AI 规则候选 ${index + 1}`
}

export const splitRuleBlocks = (section: string, ruleHeadingLevel: number) => {
  const lines = section.split(/\r?\n/)
  const blocks: string[] = []
  let current: string[] = []
  const startPattern = new RegExp(
    `^\\s*(?:#{${ruleHeadingLevel}}\\s+\\S+|(?:[-*+]\\s+)?(?:\\d+[.、)]|规则\\s*[一二三四五六七八九十\\d]+[：:、.)-]))`,
    'i'
  )
  lines.forEach((line) => {
    if (startPattern.test(line) && current.some((item) => item.trim())) {
      blocks.push(current.join('\n'))
      current = []
    }
    current.push(line)
  })
  if (current.some((item) => item.trim())) blocks.push(current.join('\n'))
  return blocks
    .map((item) => item.trim())
    .filter((item) => item.length >= 12)
    .slice(0, 3)
}

export const extractReportRuleCandidates = (report: string, currentConversationId?: number): RuleForm[] => {
  if (!report.trim()) return []
  const headingPattern =
    /^#{1,6}\s*(?:\d+[.、]?\s*)?(?:下一周期(?:三条)?规则|下一周期规则草案|规则草案)\s*$/gim
  const headings = [...report.matchAll(headingPattern)]
  if (!headings.length) return []
  const sectionHeadingLevel = headings[0][0].match(/^#+/)?.[0].length || 1
  const start = (headings[0].index || 0) + headings[0][0].length
  const rest = report.slice(start)
  const nextHeading = rest.search(new RegExp(`^#{1,${sectionHeadingLevel}}\\s+`, 'm'))
  const section = nextHeading >= 0 ? rest.slice(0, nextHeading) : rest
  return splitRuleBlocks(section, Math.min(sectionHeadingLevel + 1, 6)).map((block, index) => {
    const titleLine = block
      .split(/\r?\n/)
      .map((item) => item.trim())
      .find(Boolean)
    const trigger = fieldValue(block, ['触发条件', '触发'])
    const expectedAction = fieldValue(block, [
      '禁止或执行动作',
      '禁止动作',
      '执行动作',
      '期望动作',
      '纠正动作',
      '行动'
    ])
    const invalidation = fieldValue(block, ['失效条件', '无效条件'])
    const scope = fieldValue(block, ['适用场景', '适用范围'])
    const sampleText = fieldValue(block, ['样本数', '样本量'])
    const sampleMatch = sampleText.match(/\d+/)
    return {
      name: normalizeCandidateName(
        fieldValue(block, ['规则名称', '名称']) || titleLine || '',
        index
      ),
      ruleType: inferRuleType(`${titleLine || ''}\n${expectedAction}\n${trigger}`),
      status: 'DRAFT',
      scope: scope || '综合复盘',
      triggerCondition: trigger,
      expectedAction,
      invalidationCondition: invalidation,
      checkPeriod: inferPeriod(block),
      sourceReportId: currentConversationId ? String(currentConversationId) : undefined,
      sampleCount: sampleMatch ? Number(sampleMatch[0]) : undefined,
      note: `来自 AI 报告的未回测候选，请核对后保存。\n\n原始候选：\n${block.slice(0, 1500)}`
    }
  })
}
export const ruleTypeLabel = (value: StockReviewRuleType) =>
  ({ KEEP: '保持', IMPROVE: '改进', PROHIBIT: '禁止' })[value]
export const ruleStatusLabel = (value: StockReviewRuleStatus) =>
  ({ DRAFT: '草案', ENABLED: '启用', DISABLED: '停用', ARCHIVED: '归档' })[value]
export const statusTagType = (value: StockReviewRuleStatus) =>
  value === 'ENABLED'
    ? 'success'
    : value === 'DRAFT'
      ? 'info'
      : value === 'ARCHIVED'
        ? 'warning'
        : 'info'
export const executionStatusLabel = (value?: StockReviewRuleExecutionStatus | null) =>
  value
    ? {
        NOT_TRIGGERED: '未触发',
        NOT_JUDGABLE: '无法判断',
        ADHERED: '遵守',
        VIOLATED: '违反'
      }[value]
    : '--'
export const statusClass = (value: StockReviewRuleExecutionStatus) =>
  `execution-status--${value.toLowerCase()}`
export const statusIcon = (value: StockReviewRuleExecutionStatus) =>
  value === 'ADHERED'
    ? 'ep:circle-check-filled'
    : value === 'VIOLATED'
      ? 'ep:warning-filled'
      : value === 'NOT_TRIGGERED'
        ? 'ep:remove-filled'
        : 'ep:question-filled'
export const structuredRuleText = (rule: StockReviewRuleVO) =>
  rule.evaluationMetric
    ? conditionText(
        rule.evaluationMetric,
        rule.evaluationOperator || undefined,
        rule.thresholdValue ?? undefined
      )
    : ''
