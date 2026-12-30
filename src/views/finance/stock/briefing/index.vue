<template>
  <div class="finance-stock-page briefing-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="复盘简报"
      eyebrow="DAILY & WEEKLY BRIEFINGS"
      icon="ep:document"
      subtitle="每日/每周自动汇总账户、交易、归因、决策质量与数据完整性结论，并支持历史归档查看。"
    >
      <template #actions>
        <el-button
          v-hasPermi="['finance:stock-briefing:generate']"
          :loading="generating === 'DAILY'"
          @click="handleGenerate('DAILY')"
        >
          <Icon icon="ep:calendar" class="mr-5px" />生成今日简报
        </el-button>
        <el-button
          v-hasPermi="['finance:stock-briefing:generate']"
          type="primary"
          :loading="generating === 'WEEKLY'"
          @click="handleGenerate('WEEKLY')"
        >
          <Icon icon="ep:calendar" class="mr-5px" />生成本周简报
        </el-button>
      </template>
    </StockPageHeader>

    <el-card shadow="never">
      <div class="finance-toolbar">
        <span class="finance-section-title">历史简报</span>
        <el-select v-model="typeFilter" clearable placeholder="全部类型" class="type-filter">
          <el-option label="日报" value="DAILY" />
          <el-option label="周报" value="WEEKLY" />
        </el-select>
        <span class="finance-toolbar__spacer"></span>
        <el-button text :loading="loading" @click="loadList">
          <Icon icon="ep:refresh" />刷新
        </el-button>
      </div>
      <el-table v-loading="loading" :data="briefings" stripe empty-text="暂无复盘简报">
        <el-table-column label="类型" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.briefingType === 'WEEKLY' ? 'success' : 'info'">
              {{ row.briefingType === 'WEEKLY' ? '周报' : '日报' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="briefingDate" label="简报日期" width="130" />
        <el-table-column label="统计区间" min-width="200">
          <template #default="{ row }">{{ formatRange(row) }}</template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
        <el-table-column label="生成时间" min-width="160">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-drawer v-model="detailVisible" :title="activeBriefing?.title || '复盘简报'" size="620px">
      <template v-if="activeBriefing">
        <div class="briefing-meta">
          <el-tag effect="plain">{{ activeBriefing.briefingType === 'WEEKLY' ? '周报' : '日报' }}</el-tag>
          <span>{{ formatRange(activeBriefing) }}</span>
          <span>口径 {{ activeBriefing.calculationVersion }}</span>
          <div class="briefing-export-actions">
            <el-button size="small" @click="handleExportImage">
              <Icon icon="ep:picture" class="mr-4px" />导出图片
            </el-button>
            <el-button size="small" @click="handleExportPdf">
              <Icon icon="ep:printer" class="mr-4px" />导出 PDF
            </el-button>
          </div>
        </div>
        <div v-if="metricEntries.length" class="briefing-metrics">
          <div v-for="item in metricEntries" :key="item.key" class="briefing-metric">
            <span>{{ metricLabel(item.key) }}</span>
            <strong>{{ formatMetric(item.key, item.value) }}</strong>
          </div>
        </div>
        <pre class="briefing-text">{{ activeBriefing.summaryText }}</pre>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { BriefingStockApi, type StockBriefingType, type StockBriefingVO } from '@/api/finance/stock'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import StockPageHeader from '../components/StockPageHeader.vue'
import { formatDateTime, formatNumber, formatPercent } from '../utils/format'
import {
  exportBriefingImage,
  printBriefingPdf,
  type BriefingExportData
} from '../utils/briefing-export'

defineOptions({ name: 'FinanceStockBriefing' })

const message = useMessage()
const loading = ref(false)
const generating = ref<StockBriefingType>()
const typeFilter = ref<StockBriefingType>()
const briefings = ref<StockBriefingVO[]>([])
const detailVisible = ref(false)
const activeBriefing = ref<StockBriefingVO>()

const metricLabels: Record<string, string> = {
  positionCount: '持仓数',
  tradeCount: '成交笔数',
  stockCount: '涉及股票',
  marketBarCount: '行情日线',
  missingMarketDataCount: '行情缺失',
  totalAsset: '总资产',
  holdingMarketValue: '持仓市值',
  positionRatio: '仓位占比',
  holdingProfitLoss: '持有盈亏',
  buyCount: '买入笔数',
  sellCount: '卖出笔数',
  totalFee: '交易费用',
  closedPositionCount: '清仓笔数',
  closedWinRate: '清仓胜率',
  realizedProfitLoss: '已实现盈亏',
  accountNetValueReturn: '净值收益',
  accountMaxDrawdown: '最大回撤',
  excessReturn: '超额收益',
  dataQualityScore: '数据质量分',
  marketCoverageRate: '行情覆盖率'
}

const percentKeys = new Set([
  'positionRatio',
  'closedWinRate',
  'accountNetValueReturn',
  'accountMaxDrawdown',
  'excessReturn',
  'marketCoverageRate'
])

const activeMetrics = computed<Record<string, unknown>>(() => {
  if (!activeBriefing.value?.metricsJson) return {}
  try {
    const parsed = JSON.parse(activeBriefing.value.metricsJson) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
})

const metricEntries = computed(() =>
  Object.entries(activeMetrics.value)
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => ({ key, value }))
)

const metricLabel = (key: string) => metricLabels[key] || key

const formatMetric = (key: string, value: unknown) => {
  if (typeof value !== 'number') return String(value ?? '--')
  if (percentKeys.has(key)) return formatPercent(value, { digits: 2 })
  if (key === 'dataQualityScore') return formatNumber(value, { digits: 0, minDigits: 0 })
  if (key === 'totalAsset' || key === 'holdingMarketValue' || key === 'holdingProfitLoss' || key === 'realizedProfitLoss' || key === 'totalFee') {
    return formatNumber(value, { digits: 2, minDigits: 2 })
  }
  return formatNumber(value, { digits: 0, minDigits: 0 })
}

const formatRange = (row: StockBriefingVO) =>
  row.beginDate === row.endDate ? row.beginDate : `${row.beginDate} 至 ${row.endDate}`

const formatTime = (value?: string | null) => (value ? formatDateTime(value, 'YYYY-MM-DD HH:mm') : '--')

const buildExportData = (): BriefingExportData | null => {
  const briefing = activeBriefing.value
  if (!briefing) return null
  return {
    title: briefing.title || '复盘简报',
    typeLabel: briefing.briefingType === 'WEEKLY' ? '周报' : '日报',
    rangeText: formatRange(briefing),
    calculationVersion: briefing.calculationVersion,
    generatedAtText: formatTime(briefing.createTime),
    metrics: metricEntries.value.map((item) => ({
      label: metricLabel(item.key),
      value: formatMetric(item.key, item.value)
    })),
    summaryText: briefing.summaryText || ''
  }
}

const handleExportImage = () => {
  const data = buildExportData()
  if (!data) return
  if (!exportBriefingImage(data)) {
    message.error('当前浏览器不支持 Canvas 导出图片')
  }
}

const handleExportPdf = () => {
  const data = buildExportData()
  if (!data) return
  if (!printBriefingPdf(data)) {
    message.warning('打印窗口被浏览器拦截，请允许弹出窗口后重试')
  }
}

const loadList = async () => {
  loading.value = true
  try {
    briefings.value = await BriefingStockApi.getList({ type: typeFilter.value, limit: 50 })
  } finally {
    loading.value = false
  }
}

const handleGenerate = async (type: StockBriefingType) => {
  generating.value = type
  try {
    const result = await BriefingStockApi.generate(type)
    message.success(`${type === 'WEEKLY' ? '周报' : '日报'}已生成`)
    await loadList()
    activeBriefing.value = result
    detailVisible.value = true
  } finally {
    generating.value = undefined
  }
}

const openDetail = async (row: StockBriefingVO) => {
  activeBriefing.value = (await BriefingStockApi.get(row.id)) ?? row
  detailVisible.value = true
}

watch(typeFilter, loadList)
onMounted(loadList)
</script>

<style scoped>
.briefing-page {
  padding-bottom: 24px;
}

.type-filter {
  width: 120px;
}

.briefing-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.briefing-export-actions {
  display: inline-flex;
  margin-left: auto;
  align-items: center;
  gap: 6px;
}

.briefing-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.briefing-metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  background: var(--el-fill-color-lighter);
  border-radius: 6px;
}

.briefing-metric span {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.briefing-metric strong {
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.briefing-text {
  margin: 0;
  padding: 14px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
  white-space: pre-wrap;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

@media (max-width: 760px) {
  .briefing-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
