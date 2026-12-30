<template>
  <div class="finance-stock-page risk-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="风险看板"
      eyebrow="PORTFOLIO RISK"
      icon="ep:warning"
      subtitle="从持仓集中度、行业暴露、历史回撤、计划执行与未读预警等角度检查组合风险。"
    >
      <template #meta>
        <el-tag v-if="overview" :type="riskTagType(overview.riskLevel)" effect="plain">
          风险等级：{{ riskLabel(overview.riskLevel) }}
        </el-tag>
        <span v-if="overview?.generatedAt" class="muted-text">生成于 {{ formatTime(overview.generatedAt) }}</span>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
      </template>
    </StockPageHeader>

    <template v-if="overview">
      <div class="risk-metrics">
        <div class="risk-metric">
          <span>总资产</span>
          <strong>{{ formatAmount(overview.totalAsset) }}</strong>
        </div>
        <div class="risk-metric">
          <span>持仓市值</span>
          <strong>{{ formatAmount(overview.holdingAmount) }}</strong>
        </div>
        <div class="risk-metric">
          <span>仓位占比</span>
          <strong>{{ formatPercent(overview.positionRatio) }}</strong>
        </div>
        <div class="risk-metric" :class="overview.maxDrawdownRate != null && overview.maxDrawdownRate < -10 ? 'is-danger' : ''">
          <span>最大回撤</span>
          <strong>{{ formatPercent(overview.maxDrawdownRate) }}</strong>
        </div>
        <div class="risk-metric">
          <span>最大单票占比</span>
          <strong>{{ formatPercent(overview.maxPositionRatio) }}</strong>
          <small v-if="overview.topPositionName">{{ overview.topPositionName }}</small>
        </div>
        <div class="risk-metric">
          <span>前三大集中度</span>
          <strong>{{ formatPercent(overview.topThreeConcentration) }}</strong>
        </div>
      </div>

      <el-card shadow="never">
        <template #header>
          <div class="metrics-header">
            <span>组合指标</span>
            <div class="metrics-actions">
              <el-select v-model="benchmarkCode" size="small" class="benchmark-select" @change="loadMetrics">
                <el-option label="沪深 300" value="000300" />
                <el-option label="上证指数" value="000001" />
                <el-option label="深证成指" value="399001" />
              </el-select>
              <el-button size="small" :loading="metricsLoading" @click="loadMetrics">刷新指标</el-button>
            </div>
          </div>
        </template>
        <template v-if="metrics">
          <el-alert
            v-if="metrics.message"
            type="info"
            :closable="false"
            show-icon
            :title="metrics.message"
            class="metrics-alert"
          />
          <div class="risk-metrics metrics-grid">
            <div class="risk-metric">
              <span>年化收益率</span>
              <strong :class="changeClass(metrics.annualizedReturn, 'profit')">
                {{ formatPercent(metrics.annualizedReturn, true) }}
              </strong>
              <small>样本 {{ metrics.sampleDays ?? 0 }} 个净值点</small>
            </div>
            <div class="risk-metric">
              <span>年化波动率</span>
              <strong>{{ formatPercent(metrics.annualizedVolatility) }}</strong>
              <small>按日收益年化（252 日）</small>
            </div>
            <div class="risk-metric">
              <span>夏普比率</span>
              <strong>{{ metrics.sharpeRatio == null ? '--' : metrics.sharpeRatio.toFixed(2) }}</strong>
              <small>无风险利率 {{ formatPercent(metrics.riskFreeRate) }}</small>
            </div>
            <div class="risk-metric">
              <span>Beta（{{ metrics.benchmarkName || '--' }}）</span>
              <strong>{{ metrics.beta == null ? '--' : metrics.beta.toFixed(2) }}</strong>
            </div>
            <div class="risk-metric">
              <span>与基准相关性</span>
              <strong>{{ metrics.correlation == null ? '--' : metrics.correlation.toFixed(2) }}</strong>
            </div>
            <div class="risk-metric">
              <span>最大回撤区间</span>
              <strong :class="metrics.maxDrawdownRate != null && metrics.maxDrawdownRate < -10 ? 'text-danger' : ''">
                {{ formatPercent(metrics.maxDrawdownRate) }}
              </strong>
              <small v-if="metrics.maxDrawdownPeakDate">
                {{ metrics.maxDrawdownPeakDate }} ~ {{ metrics.maxDrawdownTroughDate || '--' }}
              </small>
            </div>
          </div>

          <div class="correlation-block">
            <div class="correlation-title">持仓相关性矩阵（近 90 个交易日日收益）</div>
            <el-alert
              v-if="metrics.correlationMessage"
              type="info"
              :closable="false"
              show-icon
              :title="metrics.correlationMessage"
            />
            <div v-else class="correlation-table-wrap">
              <table class="correlation-table">
                <thead>
                  <tr>
                    <th>股票</th>
                    <th v-for="stock in metrics.correlationStocks" :key="stock.stockId ?? stock.code ?? ''">
                      {{ stock.name || stock.code || '--' }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rowIndex) in metrics.correlationMatrix" :key="rowIndex">
                    <th>{{ metrics.correlationStocks[rowIndex]?.name || metrics.correlationStocks[rowIndex]?.code || '--' }}</th>
                    <td
                      v-for="(value, colIndex) in row"
                      :key="colIndex"
                      :class="correlationClass(value)"
                    >
                      {{ value == null ? '--' : value.toFixed(2) }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="muted-text correlation-hint">
                相关系数接近 1 表示走势高度同步（分散效果弱），接近 -1 表示反向波动；色块越深表示正相关越强
              </div>
            </div>
          </div>
        </template>
        <div v-else-if="metricsLoading" class="muted-text">正在计算组合指标…</div>
      </el-card>

      <el-card shadow="never">
        <template #header>风险提示</template>
        <ul class="risk-tip-list">
          <li v-for="(tip, index) in overview.riskTips" :key="index">{{ tip }}</li>
        </ul>
      </el-card>

      <div class="risk-grid">
        <el-card shadow="never">
          <template #header>持仓集中度 Top {{ overview.positionRisks.length }}</template>
          <el-table :data="overview.positionRisks" size="small" stripe class="desktop-table" empty-text="暂无持仓">
            <el-table-column label="股票" min-width="130">
              <template #default="{ row }">
                <el-link
                  v-if="row.code"
                  type="primary"
                  :underline="false"
                  @click="goPosition(row.code)"
                >
                  <strong>{{ row.name || row.code }}</strong>
                </el-link>
                <strong v-else>{{ row.name || '--' }}</strong>
                <span class="muted-text">{{ row.code || '--' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="市值" width="120" align="right">
              <template #default="{ row }">{{ formatAmount(row.holdingAmount) }}</template>
            </el-table-column>
            <el-table-column label="占比" width="100" align="right">
              <template #default="{ row }">{{ formatPercent(row.ratio) }}</template>
            </el-table-column>
            <el-table-column label="盈亏率" width="100" align="right">
              <template #default="{ row }">{{ formatPercent(row.profitRate, true) }}</template>
            </el-table-column>
          </el-table>
          <div class="mobile-card-list">
            <div v-for="row in overview.positionRisks" :key="row.code || row.name || ''" class="risk-card">
              <div class="risk-card__head">
                <el-link
                  v-if="row.code"
                  type="primary"
                  :underline="false"
                  @click="goPosition(row.code)"
                >
                  <strong>{{ row.name || row.code }}</strong>
                </el-link>
                <strong v-else>{{ row.name || '--' }}</strong>
                <span class="muted-text">{{ row.code || '--' }}</span>
                <span class="risk-card__ratio">{{ formatPercent(row.ratio) }}</span>
              </div>
              <div class="risk-card__grid">
                <div><span>市值</span><strong>{{ formatAmount(row.holdingAmount) }}</strong></div>
                <div><span>盈亏率</span><strong>{{ formatPercent(row.profitRate, true) }}</strong></div>
              </div>
            </div>
            <el-empty v-if="!overview.positionRisks.length" description="暂无持仓" :image-size="60" />
          </div>
        </el-card>

        <el-card shadow="never">
          <template #header>行业暴露</template>
          <el-table :data="overview.industryRisks" size="small" stripe class="desktop-table" empty-text="暂无行业数据">
            <el-table-column prop="industry" label="行业" min-width="130" />
            <el-table-column prop="stockCount" label="数量" width="80" align="right" />
            <el-table-column label="持仓市值" width="120" align="right">
              <template #default="{ row }">{{ formatAmount(row.holdingAmount) }}</template>
            </el-table-column>
            <el-table-column label="占比" width="100" align="right">
              <template #default="{ row }">{{ formatPercent(row.ratio) }}</template>
            </el-table-column>
          </el-table>
          <div class="mobile-card-list">
            <div v-for="row in overview.industryRisks" :key="row.industry" class="risk-card">
              <div class="risk-card__head">
                <strong>{{ row.industry || '未分类' }}</strong>
                <span class="risk-card__ratio">{{ formatPercent(row.ratio) }}</span>
              </div>
              <div class="risk-card__grid">
                <div><span>数量</span><strong>{{ row.stockCount }}</strong></div>
                <div><span>持仓市值</span><strong>{{ formatAmount(row.holdingAmount) }}</strong></div>
              </div>
            </div>
            <el-empty v-if="!overview.industryRisks.length" description="暂无行业数据" :image-size="60" />
          </div>
        </el-card>
      </div>

      <el-card shadow="never">
        <template #header>执行纪律</template>
        <div class="discipline-grid">
          <div><span>交易计划</span><strong>{{ overview.planCount ?? '--' }}</strong></div>
          <div><span>已关联计划</span><strong>{{ overview.linkedPlanCount ?? '--' }}</strong></div>
          <div><span>遵守率</span><strong>{{ formatPercent(overview.adherenceRate) }}</strong></div>
          <div><span>执行率</span><strong>{{ formatPercent(overview.executionRate) }}</strong></div>
          <div><span>未读预警</span><strong>{{ overview.unreadAlertCount }}</strong></div>
        </div>
      </el-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { RiskStockApi, type StockRiskMetricsVO, type StockRiskOverviewVO } from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import {
  changeClass as changeClassValue,
  formatDateTime,
  formatNumber,
  formatPercent as formatPercentText
} from '../utils/format'

defineOptions({ name: 'FinanceStockRisk' })

const loading = ref(false)
const metricsLoading = ref(false)
const overview = ref<StockRiskOverviewVO>()
const metrics = ref<StockRiskMetricsVO>()
const benchmarkCode = ref('000300')
const router = useRouter()

const goPosition = (code?: string) => {
  if (!code) return
  router.push({ path: '/finance/stock-position', query: { code } })
}

const formatTime = (value?: string | number | null) => formatDateTime(value)
const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPercent = (value?: number | null, sign = false) => formatPercentText(value, { sign })
const changeClass = (value?: number | null, prefix: 'price' | 'profit' = 'price') =>
  changeClassValue(value, prefix)
const correlationClass = (value?: number | null) => {
  if (value == null) return ''
  if (value >= 0.7) return 'is-strong'
  if (value >= 0.4) return 'is-medium'
  if (value <= -0.3) return 'is-negative'
  return ''
}
const riskLabel = (level?: string) =>
  level === 'HIGH' ? '高' : level === 'MEDIUM' ? '中' : '低'
const riskTagType = (level?: string) =>
  level === 'HIGH' ? 'danger' : level === 'MEDIUM' ? 'warning' : 'success'

const loadMetrics = async () => {
  metricsLoading.value = true
  try {
    metrics.value = await RiskStockApi.getRiskMetrics(benchmarkCode.value)
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    metricsLoading.value = false
  }
}

const load = async () => {
  loading.value = true
  loadMetrics()
  try {
    overview.value = await RiskStockApi.getRiskOverview()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.risk-metrics {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}

.risk-metric {
  padding: 12px 14px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.risk-metric span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.risk-metric strong {
  display: block;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.risk-metric small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.risk-metric.is-danger strong {
  color: var(--el-color-danger);
}

.risk-tip-list {
  padding-left: 18px;
  margin: 0;
  font-size: 13px;
  line-height: 1.9;
}

.risk-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.discipline-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.discipline-grid span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.discipline-grid strong {
  font-size: 17px;
  font-variant-numeric: tabular-nums;
}

.metrics-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.metrics-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.benchmark-select {
  width: 120px;
}

.metrics-alert {
  margin-bottom: 10px;
}

.metrics-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.text-danger {
  color: var(--el-color-danger);
}

.correlation-block {
  margin-top: 12px;
}

.correlation-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
}

.correlation-table-wrap {
  overflow-x: auto;
}

.correlation-table {
  width: 100%;
  min-width: 420px;
  font-size: 12px;
  border-collapse: collapse;
}

.correlation-table th,
.correlation-table td {
  padding: 8px 10px;
  text-align: center;
  border: 1px solid var(--el-border-color-lighter);
  font-variant-numeric: tabular-nums;
}

.correlation-table th {
  font-weight: 600;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
  white-space: nowrap;
}

.correlation-table td.is-strong {
  font-weight: 600;
  color: var(--el-color-danger);
  background: color-mix(in srgb, var(--el-color-danger) 18%, transparent);
}

.correlation-table td.is-medium {
  color: var(--el-color-warning-dark-2);
  background: color-mix(in srgb, var(--el-color-warning) 14%, transparent);
}

.correlation-table td.is-negative {
  color: var(--el-color-success-dark-2);
  background: color-mix(in srgb, var(--el-color-success) 12%, transparent);
}

.correlation-hint {
  margin-top: 6px;
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 1100px) {
  .risk-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .discipline-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.mobile-card-list {
  display: none;
}

.risk-card {
  padding: 10px 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.risk-card + .risk-card {
  margin-top: 8px;
}

.risk-card__head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.risk-card__ratio {
  margin-left: auto;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.risk-card__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.risk-card__grid span {
  display: block;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.risk-card__grid strong {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 720px) {
  .desktop-table {
    display: none;
  }

  .mobile-card-list {
    display: block;
  }

  .risk-grid {
    grid-template-columns: 1fr;
  }

  .risk-metrics,
  .discipline-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
