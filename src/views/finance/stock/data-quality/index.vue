<template>
  <div class="finance-stock-page quality-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="行情数据质量"
      eyebrow="DATA QUALITY"
      subtitle="检查本地日线覆盖缺口、OHLC 异常、周末/未来日期、成交量缺失、复权口径连续性及外部最新价偏差。"
      icon="ep:data-board"
    >
      <template #meta>
        <el-tag v-if="overview" :type="overview.score >= 85 ? 'success' : overview.score >= 60 ? 'warning' : 'danger'" effect="plain">
          综合得分 {{ overview.score }}
        </el-tag>
        <span v-if="overview?.generatedAt" class="muted-text">生成于 {{ formatTime(overview.generatedAt) }}</span>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />重新检查
        </el-button>
      </template>
    </StockPageHeader>

    <template v-if="overview">
      <div class="quality-metrics">
        <div class="quality-metric">
          <span>跟踪股票</span>
          <strong>{{ overview.trackCount }}</strong>
        </div>
        <div class="quality-metric is-ok"><span>正常</span><strong>{{ overview.okCount }}</strong></div>
        <div class="quality-metric is-warn"><span>警告</span><strong>{{ overview.warnCount }}</strong></div>
        <div class="quality-metric is-error"><span>异常</span><strong>{{ overview.errorCount }}</strong></div>
        <div class="quality-metric"><span>行情条数</span><strong>{{ overview.totalPriceCount }}</strong></div>
        <div class="quality-metric"><span>OHLC 异常</span><strong>{{ overview.invalidOhlcCount }}</strong></div>
        <div class="quality-metric"><span>周末/未来</span><strong>{{ overview.weekendPriceCount }}</strong></div>
        <div class="quality-metric"><span>缺成交量</span><strong>{{ overview.missingVolumeCount }}</strong></div>
        <div class="quality-metric"><span>数据滞后</span><strong>{{ overview.staleTrackCount }}</strong></div>
        <div class="quality-metric"><span>价格偏差</span><strong>{{ overview.mismatchCount }}</strong></div>
      </div>

      <el-card shadow="never">
        <el-table v-loading="loading" :data="overview.items" stripe empty-text="暂无跟踪股票，请先在选股工作台建立股票池">
          <el-table-column label="股票" min-width="140">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="得分" width="80" align="right">
            <template #default="{ row }"><strong>{{ row.score }}</strong></template>
          </el-table-column>
          <el-table-column prop="priceCount" label="行情条数" width="90" align="right" />
          <el-table-column label="最新日期" width="110">
            <template #default="{ row }">{{ row.latestTradeDate || '--' }}</template>
          </el-table-column>
          <el-table-column label="滞后天数" width="90" align="right">
            <template #default="{ row }">{{ row.staleDays }}</template>
          </el-table-column>
          <el-table-column label="本地/外部价" width="150" align="right">
            <template #default="{ row }">
              {{ formatPrice(row.localClose) }} / {{ formatPrice(row.externalPrice) }}
            </template>
          </el-table-column>
          <el-table-column label="偏差" width="90" align="right">
            <template #default="{ row }">{{ formatPercent(row.priceDeviationPercent) }}</template>
          </el-table-column>
          <el-table-column label="问题明细" min-width="300">
            <template #default="{ row }">
              <ul v-if="row.issues?.length" class="issue-list">
                <li v-for="(issue, index) in row.issues" :key="index">{{ issue }}</li>
              </ul>
              <span v-else class="muted-text">无异常</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card v-if="opsMetrics" shadow="never">
        <template #header>
          <div class="ops-header">
            <span>同步与分发运行指标</span>
            <span class="muted-text">生成于 {{ formatTime(opsMetrics.generatedAt) }}</span>
          </div>
        </template>
        <div class="ops-counters">
          <div v-for="(value, key) in opsMetrics.counters" :key="key" class="ops-counter">
            <span>{{ metricLabel(String(key)) }}</span>
            <strong>{{ value }}</strong>
          </div>
          <div v-if="!Object.keys(opsMetrics.counters).length" class="muted-text">暂无运行指标，执行同步或消息发送后生成</div>
        </div>
        <h4 class="ops-title">最近失败记录</h4>
        <el-table :data="opsMetrics.failures" size="small" border empty-text="暂无失败记录" max-height="260">
          <el-table-column label="时间" width="160">
            <template #default="{ row }">{{ formatTime(row.time) }}</template>
          </el-table-column>
          <el-table-column prop="category" label="类别" width="100" />
          <el-table-column prop="source" label="来源" width="180" show-overflow-tooltip />
          <el-table-column prop="message" label="错误信息" min-width="260" show-overflow-tooltip />
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { DataQualityStockApi, type StockDataQualityVO, type StockOpsMetricsVO } from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import { formatDateTime, formatPercent as formatPercentText, formatPrice as formatPriceText } from '../utils/format'

defineOptions({ name: 'FinanceStockDataQuality' })

const loading = ref(false)
const overview = ref<StockDataQualityVO>()
const opsMetrics = ref<StockOpsMetricsVO>()

const metricLabels: Record<string, string> = {
  'sync.runs': '同步次数',
  'sync.requested': '请求股票数',
  'sync.succeeded': '同步成功',
  'sync.failed': '同步失败',
  'sync.track.failed': '单股失败',
  'sync.costMs': '累计耗时(ms)',
  'market.history.primary.success': '主源成功',
  'market.history.primary.failure': '主源失败',
  'market.history.fallback.success': '备源成功',
  'market.history.failed': '行情全失败',
  'message.email.success': '邮件成功',
  'message.email.fail': '邮件失败',
  'message.wecom.success': '企微成功',
  'message.wecom.fail': '企微失败'
}
const metricLabel = (key: string) => metricLabels[key] || key

const formatTime = (value?: string | number | null) => formatDateTime(value)
const formatPrice = (value?: number | null) => formatPriceText(value)
const formatPercent = (value?: number | null) => formatPercentText(value, { sign: true })
const statusLabel = (status: string) => (status === 'ERROR' ? '异常' : status === 'WARN' ? '警告' : '正常')
const statusType = (status: string) => (status === 'ERROR' ? 'danger' : status === 'WARN' ? 'warning' : 'success')

const load = async () => {
  loading.value = true
  try {
    const [quality, metrics] = await Promise.all([
      DataQualityStockApi.getOverview(),
      DataQualityStockApi.getOpsMetrics()
    ])
    overview.value = quality
    opsMetrics.value = metrics
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.quality-metrics {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.quality-metric {
  padding: 12px 14px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.quality-metric span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.quality-metric strong {
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.quality-metric.is-ok strong {
  color: var(--el-color-success);
}

.quality-metric.is-warn strong {
  color: var(--el-color-warning);
}

.quality-metric.is-error strong {
  color: var(--el-color-danger);
}

.ops-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ops-counters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
  margin-bottom: 14px;
}

.ops-counter {
  padding: 8px 10px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.ops-counter span {
  display: block;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.ops-counter strong {
  font-size: 16px;
  font-variant-numeric: tabular-nums;
}

.ops-title {
  margin: 0 0 8px;
  font-size: 13px;
}

.issue-list {
  padding-left: 16px;
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--el-color-warning-dark-2);
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 900px) {
  .quality-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .quality-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
