<template>
  <div class="finance-stock-page behavior-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="交易行为体检"
      eyebrow="BEHAVIOR CHECKUP"
      icon="ep:opportunity"
      subtitle="从追涨杀跌、处置效应、交易频率、费用占比与持仓周期等角度诊断交易习惯，并给出改进建议。"
    >
      <template #meta>
        <span v-if="report?.generatedAt" class="muted-text">生成于 {{ formatTime(report.generatedAt) }}</span>
      </template>
      <template #actions>
        <el-date-picker
          v-model="range"
          type="daterange"
          value-format="YYYY-MM-DD"
          size="small"
          class="range-picker"
          :clearable="false"
          @change="load"
        />
        <el-button-group>
          <el-button size="small" @click="applyRange(30)">近30天</el-button>
          <el-button size="small" @click="applyRange(90)">近90天</el-button>
          <el-button size="small" @click="applyRange(180)">近180天</el-button>
        </el-button-group>
        <el-button size="small" @click="copyAiPrompt">
          <Icon icon="ep:copy-document" class="mr-5px" />复制 AI 复盘提示
        </el-button>
        <el-button size="small" type="primary" plain @click="goAiAnalysis">
          <Icon icon="ep:magic-stick" class="mr-5px" />前往 AI 复盘
        </el-button>
        <el-button size="small" :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
      </template>
    </StockPageHeader>

    <template v-if="report">
      <div class="behavior-hero">
        <div class="score-card" :class="scoreClass">
          <span class="score-label">行为评分</span>
          <strong class="score-value">{{ report.score }}</strong>
          <el-tag :type="ratingTagType(report.rating)" effect="plain">{{ report.ratingLabel }}</el-tag>
        </div>
        <div class="hero-metrics">
          <div class="metric">
            <span>交易笔数</span>
            <strong>{{ report.tradeCount }}</strong>
            <small>买入 {{ report.buyCount }} / 卖出 {{ report.sellCount }}</small>
          </div>
          <div class="metric">
            <span>月均交易</span>
            <strong>{{ formatDecimal(report.monthlyAvgTrades) }}</strong>
            <small>涉及 {{ report.tradingDays }} 个交易日</small>
          </div>
          <div class="metric">
            <span>年化换手率</span>
            <strong>{{ formatPercent(report.annualTurnoverRate) }}</strong>
            <small>区间成交额 {{ formatAmount(report.totalTradeAmount) }}</small>
          </div>
          <div class="metric">
            <span>交易费用</span>
            <strong>{{ formatAmount(report.totalFee) }}</strong>
            <small>
              费率 {{ formatPercent(report.feeRate) }}
              <template v-if="report.feeToProfitRate != null">· 占盈利 {{ formatPercent(report.feeToProfitRate) }}</template>
            </small>
          </div>
          <div class="metric">
            <span>已实现盈亏</span>
            <strong :class="changeClass(report.realizedProfit, 'profit')">
              {{ formatAmount(report.realizedProfit) }}
            </strong>
            <small>按清仓记录统计</small>
          </div>
          <div class="metric" :class="report.chaseRate != null && report.chaseRate >= 25 ? 'is-danger' : ''">
            <span>追涨杀跌率</span>
            <strong>{{ formatPercent(report.chaseRate) }}</strong>
            <small>
              买入后被套 {{ report.chaseBuyCount }} 笔 · 卖出后卖飞 {{ report.prematureSellCount }} 笔
            </small>
          </div>
        </div>
      </div>

      <el-card shadow="never">
        <template #header>诊断结论</template>
        <div class="diagnosis-list">
          <div v-for="item in report.diagnoses" :key="item.code" class="diagnosis-item" :class="`is-${item.severity.toLowerCase()}`">
            <div class="diagnosis-head">
              <el-tag size="small" effect="plain" :type="severityTagType(item.severity)">
                {{ severityLabel(item.severity) }}
              </el-tag>
              <strong>{{ item.label }}</strong>
              <span v-if="item.value" class="diagnosis-value">{{ item.value }}</span>
            </div>
            <p class="diagnosis-desc">{{ item.description }}</p>
          </div>
        </div>
        <div class="suggestions">
          <div class="suggestions-title">改进建议</div>
          <ul class="suggestion-list">
            <li v-for="(tip, index) in report.suggestions" :key="index">{{ tip }}</li>
          </ul>
        </div>
      </el-card>

      <el-card shadow="never">
        <template #header>个股行为统计（{{ report.stockStats?.length || 0 }}）</template>
        <el-table :data="report.stockStats || []" size="small" stripe class="desktop-table" empty-text="区间内暂无成交或清仓股票">
          <el-table-column label="股票" min-width="130">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="tradeCount" label="成交笔数" width="90" align="right" />
          <el-table-column label="买入金额" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.buyAmount) }}</template>
          </el-table-column>
          <el-table-column label="卖出金额" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.sellAmount) }}</template>
          </el-table-column>
          <el-table-column prop="closedCount" label="清仓笔数" width="90" align="right" />
          <el-table-column label="已实现盈亏" width="120" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.realizedProfit, 'profit')">{{ formatAmount(row.realizedProfit) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="胜率" width="90" align="right">
            <template #default="{ row }">{{ formatPercent(row.winRate) }}</template>
          </el-table-column>
        </el-table>
        <div class="mobile-card-list">
          <div v-for="row in report.stockStats || []" :key="row.stockId ?? row.code ?? ''" class="month-card">
            <div class="month-card__head">
              <strong>{{ row.name || row.code || '--' }}</strong>
              <span class="muted-text">{{ row.tradeCount }} 笔成交</span>
            </div>
            <div class="month-card__grid">
              <div><span>买入</span><strong>{{ formatAmount(row.buyAmount) }}</strong></div>
              <div><span>卖出</span><strong>{{ formatAmount(row.sellAmount) }}</strong></div>
              <div>
                <span>已实现盈亏 / 胜率</span>
                <strong :class="changeClass(row.realizedProfit, 'profit')">
                  {{ formatAmount(row.realizedProfit) }} · {{ formatPercent(row.winRate) }}
                </strong>
              </div>
            </div>
          </div>
          <el-empty v-if="!report.stockStats?.length" description="区间内暂无成交或清仓股票" :image-size="60" />
        </div>
      </el-card>

      <div class="behavior-grid">
        <el-card shadow="never">
          <template #header>持仓周期分布（已清仓）</template>
          <div class="bucket-list">
            <div v-for="bucket in report.holdingPeriodBuckets" :key="bucket.label" class="bucket-row">
              <span class="bucket-label">{{ bucket.label }}</span>
              <div class="bucket-bar">
                <div class="bucket-bar__fill" :style="{ width: `${Math.max(Number(bucket.ratio || 0), bucket.count > 0 ? 4 : 0)}%` }" />
              </div>
              <span class="bucket-value">{{ bucket.count }} 笔（{{ formatPercent(bucket.ratio) }}）</span>
            </div>
          </div>
          <div class="disposition-line">
            <span>盈利持仓平均持有</span>
            <strong>{{ formatDays(report.avgWinHoldingDays) }}</strong>
            <span>亏损持仓平均持有</span>
            <strong :class="report.dispositionFlag ? 'text-danger' : ''">{{ formatDays(report.avgLossHoldingDays) }}</strong>
            <el-tag v-if="report.dispositionFlag" size="small" type="danger" effect="plain">处置效应</el-tag>
          </div>
        </el-card>

        <el-card shadow="never">
          <template #header>月度交易与盈亏</template>
          <el-table :data="report.monthlyStats" size="small" stripe class="desktop-table" empty-text="暂无月度交易">
            <el-table-column prop="month" label="月份" width="90" />
            <el-table-column prop="tradeCount" label="笔数" width="64" align="right" />
            <el-table-column label="买入金额" width="110" align="right">
              <template #default="{ row }">{{ formatAmount(row.buyAmount) }}</template>
            </el-table-column>
            <el-table-column label="卖出金额" width="110" align="right">
              <template #default="{ row }">{{ formatAmount(row.sellAmount) }}</template>
            </el-table-column>
            <el-table-column label="已实现盈亏" min-width="110" align="right">
              <template #default="{ row }">
                <span :class="changeClass(row.realizedProfit, 'profit')">{{ formatAmount(row.realizedProfit) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="mobile-card-list">
            <div v-for="row in report.monthlyStats" :key="row.month" class="month-card">
              <div class="month-card__head">
                <strong>{{ row.month }}</strong>
                <span class="muted-text">{{ row.tradeCount }} 笔</span>
              </div>
              <div class="month-card__grid">
                <div><span>买入</span><strong>{{ formatAmount(row.buyAmount) }}</strong></div>
                <div><span>卖出</span><strong>{{ formatAmount(row.sellAmount) }}</strong></div>
                <div>
                  <span>已实现盈亏</span>
                  <strong :class="changeClass(row.realizedProfit, 'profit')">{{ formatAmount(row.realizedProfit) }}</strong>
                </div>
              </div>
            </div>
            <el-empty v-if="!report.monthlyStats.length" description="暂无月度交易" :image-size="60" />
          </div>
        </el-card>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { BehaviorStockApi, type StockBehaviorReportVO } from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import {
  changeClass as changeClassValue,
  formatDateTime,
  formatNumber,
  formatPercent as formatPercentText
} from '../utils/format'

defineOptions({ name: 'FinanceStockBehavior' })

const message = useMessage()

const loading = ref(false)
const report = ref<StockBehaviorReportVO>()
const range = ref<[string, string] | null>([
  dayjs().subtract(180, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD')
])

const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPercent = (value?: number | null) => formatPercentText(value)
const formatDecimal = (value?: number | null) => (value == null ? '--' : Number(value).toFixed(2))
const formatDays = (value?: number | null) => (value == null ? '--' : `${value} 天`)
const formatTime = (value?: string | number | null) => formatDateTime(value)
const changeClass = (value?: number | null, prefix: 'price' | 'profit' = 'price') =>
  changeClassValue(value, prefix)

const ratingTagType = (rating: string) =>
  rating === 'EXCELLENT' ? 'success' : rating === 'GOOD' ? 'primary' : rating === 'FAIR' ? 'warning' : 'danger'
const severityTagType = (severity: string) =>
  severity === 'RISK' ? 'danger' : severity === 'WARN' ? 'warning' : 'info'
const severityLabel = (severity: string) =>
  severity === 'RISK' ? '风险' : severity === 'WARN' ? '注意' : '正常'

const scoreClass = computed(() => {
  const score = report.value?.score ?? 100
  return score >= 85 ? 'is-good' : score >= 70 ? 'is-fair' : 'is-poor'
})

const load = async () => {
  loading.value = true
  try {
    report.value = await BehaviorStockApi.getReport({
      beginDate: range.value?.[0],
      endDate: range.value?.[1]
    })
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const router = useRouter()
const buildAiPrompt = () => {
  const data = report.value
  if (!data) return ''
  const lines = [
    `请根据以下交易行为体检结果，帮我分析交易问题并给出可执行的改进计划（区间 ${data.beginDate} ~ ${data.endDate}）：`,
    `- 行为评分：${data.score}（${data.ratingLabel}）`,
    `- 交易 ${data.tradeCount} 笔（买 ${data.buyCount} / 卖 ${data.sellCount}），月均 ${formatDecimal(data.monthlyAvgTrades)} 笔，年化换手 ${formatPercent(data.annualTurnoverRate)}`,
    `- 交易费用 ${formatAmount(data.totalFee)}（费率 ${formatPercent(data.feeRate)}），已实现盈亏 ${formatAmount(data.realizedProfit)}`,
    `- 追涨杀跌率 ${formatPercent(data.chaseRate)}（买入后被套 ${data.chaseBuyCount} 笔、卖出后卖飞 ${data.prematureSellCount} 笔）`,
    `- 盈利持仓平均 ${formatDays(data.avgWinHoldingDays)}，亏损持仓平均 ${formatDays(data.avgLossHoldingDays)}`,
    `- 诊断：${(data.diagnoses || []).map((item) => `${item.label}（${item.value || ''}）`).join('；')}`,
    `- 建议：${(data.suggestions || []).join('；')}`
  ]
  return lines.join('\n')
}

const copyAiPrompt = async () => {
  const text = buildAiPrompt()
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    message.success('已复制 AI 复盘提示，可粘贴到 AI 交易复盘中')
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      message.success('已复制 AI 复盘提示')
    } catch {
      message.warning('复制失败，请手动复制')
    }
    document.body.removeChild(textarea)
  }
}

const goAiAnalysis = () => {
  router.push('/finance/stock-ai-analysis')
}

const applyRange = (days: number) => {
  range.value = [
    dayjs().subtract(days, 'day').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ]
  load()
}

onMounted(load)
</script>

<style scoped>
.range-picker {
  width: 240px;
}

.behavior-hero {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 12px;
}

.score-card {
  display: flex;
  padding: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--finance-border, var(--el-border-color-lighter));
  border-radius: 12px;
}

.score-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.score-value {
  font-size: 40px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.score-card.is-good .score-value {
  color: var(--el-color-success);
}

.score-card.is-fair .score-value {
  color: var(--el-color-warning);
}

.score-card.is-poor .score-value {
  color: var(--el-color-danger);
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.metric {
  padding: 12px 14px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.metric span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metric strong {
  display: block;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.metric small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.metric.is-danger strong {
  color: var(--el-color-danger);
}

.diagnosis-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diagnosis-item {
  padding: 10px 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border-left: 3px solid var(--el-color-info);
  border-radius: 8px;
}

.diagnosis-item.is-risk {
  border-left-color: var(--el-color-danger);
}

.diagnosis-item.is-warn {
  border-left-color: var(--el-color-warning);
}

.diagnosis-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.diagnosis-value {
  margin-left: auto;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.diagnosis-desc {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--el-text-color-regular);
}

.suggestions {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed var(--el-border-color);
}

.suggestions-title {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
}

.suggestion-list {
  padding-left: 18px;
  margin: 0;
  font-size: 12px;
  line-height: 1.9;
}

.behavior-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.bucket-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bucket-row {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) 110px;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.bucket-label {
  color: var(--el-text-color-secondary);
}

.bucket-bar {
  height: 8px;
  overflow: hidden;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.bucket-bar__fill {
  height: 100%;
  background: var(--el-color-primary);
  border-radius: 4px;
}

.bucket-value {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.disposition-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 12px;
  gap: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  border-top: 1px dashed var(--el-border-color);
}

.disposition-line strong {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.text-danger {
  color: var(--el-color-danger) !important;
}

.mobile-card-list {
  display: none;
}

.month-card {
  padding: 10px 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.month-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.month-card__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.month-card__grid span {
  display: block;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.month-card__grid strong {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 1100px) {
  .behavior-hero {
    grid-template-columns: 1fr;
  }

  .hero-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .behavior-grid {
    grid-template-columns: 1fr;
  }

  .desktop-table {
    display: none;
  }

  .mobile-card-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .range-picker {
    width: 100%;
  }
}
</style>
