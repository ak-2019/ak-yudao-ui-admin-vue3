<template>
  <div class="public-share-page">
    <header class="public-share-header">
      <div class="public-share-brand">
        <span class="brand-icon"><Icon icon="ep:share" /></span>
        <div>
          <strong>投资记录只读分享</strong>
          <p>该页面仅展示分享人主动公开的只读快照，数据不会写入或修改</p>
        </div>
      </div>
    </header>

    <main class="public-share-main">
      <section v-if="needPassword && !content" class="share-card password-card">
        <span class="eyebrow">只读分享 · 需要验证</span>
        <h2>该分享链接已设置访问密码</h2>
        <p>请输入分享人提供的访问密码后查看内容</p>
        <div class="password-row">
          <el-input
            v-model="passwordInput"
            type="password"
            show-password
            maxlength="32"
            placeholder="请输入访问密码"
            @keyup.enter="load"
          />
          <el-button type="primary" :loading="loading" @click="load">验证访问</el-button>
        </div>
        <span v-if="errorMessage" class="password-error">{{ errorMessage }}</span>
      </section>
      <div v-else-if="loading" class="share-state" role="status">
        <Icon icon="ep:loading" class="is-loading" />
        <span>正在加载分享内容…</span>
      </div>
      <div v-else-if="errorMessage" class="share-state share-state--error">
        <Icon icon="ep:warning-filled" />
        <strong>{{ errorMessage }}</strong>
        <span>链接可能已过期、已被撤销或不存在，请联系分享人重新生成</span>
      </div>
      <template v-else-if="content">
        <section class="share-title-card">
          <div>
            <span class="eyebrow">{{ content.shareType === 'BRIEFING' ? '复盘简报' : '持仓组合' }}</span>
            <h1>{{ content.title || defaultTitle }}</h1>
            <p>
              分享人用户编号 {{ content.ownerUserId }} · 过期时间
              {{ content.expireTime ? formatTime(content.expireTime) : '长期有效' }}
            </p>
          </div>
          <FinanceStatusBadge tone="info" dot>只读</FinanceStatusBadge>
        </section>

        <template v-if="content.briefing">
          <section class="share-card">
            <div class="share-card__head">
              <h2>{{ content.briefing.title }}</h2>
              <span>{{ content.briefing.beginDate }} 至 {{ content.briefing.endDate }}</span>
            </div>
            <div v-if="briefingMetrics.length" class="metric-grid">
              <div v-for="item in briefingMetrics" :key="item.key" class="metric-item">
                <span>{{ metricLabel(item.key) }}</span>
                <strong>{{ formatMetric(item.key, item.value) }}</strong>
              </div>
            </div>
            <pre class="briefing-text">{{ content.briefing.summaryText }}</pre>
          </section>
        </template>

        <template v-if="content.portfolio">
          <section class="summary-grid">
            <div class="summary-card">
              <span>总资产</span>
              <strong>{{ formatAmount(content.portfolio.totalAsset) }}</strong>
            </div>
            <div class="summary-card">
              <span>持仓市值</span>
              <strong>{{ formatAmount(content.portfolio.holdingAmount) }}</strong>
            </div>
            <div class="summary-card">
              <span>当前持仓</span>
              <strong>{{ content.portfolio.positions.length }}</strong>
            </div>
            <div class="summary-card">
              <span>清仓记录</span>
              <strong>{{ content.portfolio.closedPositions.length }}</strong>
            </div>
          </section>

          <section class="share-card">
            <div class="share-card__head">
              <h2>当前持仓</h2>
              <span>共 {{ content.portfolio.positions.length }} 只</span>
            </div>
            <el-table :data="content.portfolio.positions" border empty-text="暂无持仓">
              <el-table-column label="股票" min-width="140">
                <template #default="{ row }">
                  <strong>{{ row.name || '--' }}</strong>
                  <span class="muted-text">{{ row.code || '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="数量" width="100" align="right">
                <template #default="{ row }">{{ formatQuantity(row.quantity) }}</template>
              </el-table-column>
              <el-table-column label="成本" width="100" align="right">
                <template #default="{ row }">{{ formatPrice(row.averageCostPrice) }}</template>
              </el-table-column>
              <el-table-column label="现价" width="100" align="right">
                <template #default="{ row }">{{ formatPrice(row.latestPrice) }}</template>
              </el-table-column>
              <el-table-column label="市值" width="120" align="right">
                <template #default="{ row }">{{ formatAmount(row.holdingAmount) }}</template>
              </el-table-column>
              <el-table-column label="盈亏" width="120" align="right">
                <template #default="{ row }">{{ formatAmount(row.holdingProfitLoss) }}</template>
              </el-table-column>
              <el-table-column label="盈亏比例" width="100" align="right">
                <template #default="{ row }">{{ formatPercent(row.holdingProfitRate) }}</template>
              </el-table-column>
            </el-table>
          </section>

          <section class="share-card">
            <div class="share-card__head">
              <h2>已清仓记录</h2>
              <span>共 {{ content.portfolio.closedPositions.length }} 条</span>
            </div>
            <el-table :data="content.portfolio.closedPositions" border empty-text="暂无清仓记录">
              <el-table-column label="股票" min-width="140">
                <template #default="{ row }">
                  <strong>{{ row.name || '--' }}</strong>
                  <span class="muted-text">{{ row.code || '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="closedDate" label="清仓日期" width="110" />
              <el-table-column label="持有天数" width="100" align="right">
                <template #default="{ row }">{{ row.holdingDays ?? '--' }}</template>
              </el-table-column>
              <el-table-column label="收益" width="120" align="right">
                <template #default="{ row }">{{ formatAmount(row.totalProfitLoss) }}</template>
              </el-table-column>
              <el-table-column label="收益率" width="100" align="right">
                <template #default="{ row }">{{ formatPercent(row.profitRate) }}</template>
              </el-table-column>
            </el-table>
          </section>
        </template>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { SharingStockApi } from '@/api/finance/stock'
import type { StockShareContentVO } from '@/api/finance/stock'
import { FinanceStatusBadge } from '@/views/finance/stock/components/ui'
import {
  formatNumber,
  formatPercent as formatPercentText,
  formatPrice as formatPriceText,
  formatQuantity as formatQuantityText
} from '@/views/finance/stock/utils/format'

defineOptions({ name: 'FinanceStockShare' })

const route = useRoute()
const loading = ref(true)
const errorMessage = ref('')
const content = ref<StockShareContentVO>()
const needPassword = ref(false)
const passwordInput = ref('')

const defaultTitle = computed(() =>
  content.value?.shareType === 'BRIEFING' ? '复盘简报' : '持仓组合'
)

const metricLabels: Record<string, string> = {
  totalAsset: '总资产',
  holdingMarketValue: '持仓市值',
  holdingProfitLoss: '持仓盈亏',
  realizedProfitLoss: '已实现盈亏',
  totalFee: '交易费用',
  positionCount: '持仓数量',
  closedCount: '清仓数量',
  tradeCount: '成交笔数',
  winRate: '胜率',
  dataQualityScore: '数据质量分'
}
const percentKeys = new Set(['winRate', 'holdingProfitRate', 'totalReturnRate'])

const briefingMetrics = computed(() => {
  if (!content.value?.briefing?.metricsJson) return []
  try {
    const parsed = JSON.parse(content.value.briefing.metricsJson)
    if (!parsed || typeof parsed !== 'object') return []
    return Object.entries(parsed as Record<string, unknown>)
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([key, value]) => ({ key, value }))
  } catch {
    return []
  }
})

const metricLabel = (key: string) => metricLabels[key] || key
const formatMetric = (key: string, value: unknown) => {
  if (typeof value !== 'number') return String(value ?? '--')
  if (percentKeys.has(key)) return formatPercentText(value, { digits: 2 })
  return formatNumber(value, { digits: 2, minDigits: 0 })
}

const formatTime = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '') return '--'
  const date = typeof value === 'number' ? new Date(value) : new Date(String(value).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('zh-CN', { hour12: false })
}
const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPrice = (value?: number | null) => formatPriceText(value)
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatPercent = (value?: number | null) => formatPercentText(value, { sign: true })

const load = async () => {
  const token = String(route.params.token || '')
  loading.value = true
  errorMessage.value = ''
  try {
    content.value = await SharingStockApi.getPublicShareContent(
      token,
      passwordInput.value.trim() || undefined
    )
    needPassword.value = false
    errorMessage.value = ''
  } catch (error) {
    const message =
      typeof error === 'string'
        ? error
        : (error as { message?: string })?.message || '分享内容加载失败'
    if (message.includes('访问密码')) {
      needPassword.value = true
      errorMessage.value = message.includes('不正确') ? message : ''
    } else {
      errorMessage.value = message || '分享内容加载失败'
    }
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.public-share-page {
  min-height: 100vh;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
    env(safe-area-inset-left);
  color: var(--el-text-color-primary);
  background: var(--el-bg-color-page, #f5f7fa);
}

.public-share-header {
  padding: 16px;
  background: var(--el-bg-color, #fff);
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.public-share-brand {
  display: flex;
  max-width: 1100px;
  margin: 0 auto;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  display: grid;
  width: 40px;
  height: 40px;
  font-size: 20px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 10px;
  place-items: center;
}

.public-share-brand strong {
  display: block;
  font-size: 16px;
}

.public-share-brand p {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.public-share-main {
  max-width: 1100px;
  padding: 16px;
  margin: 0 auto;
}

.share-state {
  display: flex;
  padding: 60px 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--el-text-color-secondary);
}

.share-state--error {
  color: var(--el-color-danger);
}

.share-title-card,
.share-card,
.summary-card {
  background: var(--el-bg-color, #fff);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
}

.share-title-card {
  display: flex;
  padding: 18px;
  margin-bottom: 14px;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.share-title-card .eyebrow {
  font-size: 12px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.share-title-card h1 {
  margin: 6px 0;
  font-size: 20px;
}

.share-title-card p {
  margin: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.summary-card {
  padding: 14px 16px;
}

.summary-card span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.summary-card strong {
  font-size: 19px;
  font-variant-numeric: tabular-nums;
}

.share-card {
  padding: 16px;
  margin-bottom: 14px;
}

.share-card__head {
  display: flex;
  margin-bottom: 12px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.share-card__head h2 {
  margin: 0;
  font-size: 16px;
}

.share-card__head span {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.metric-item {
  padding: 10px 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.metric-item span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metric-item strong {
  font-variant-numeric: tabular-nums;
}

.briefing-text {
  margin: 0;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  word-break: break-word;
}

.password-card {
  max-width: 520px;
  margin: 40px auto;
  text-align: center;
}

.password-card .eyebrow {
  font-size: 12px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.password-card h2 {
  margin: 8px 0;
  font-size: 18px;
}

.password-card p {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.password-row {
  display: flex;
  gap: 8px;
}

.password-error {
  display: block;
  margin-top: 10px;
  font-size: 12px;
  color: var(--el-color-danger);
}

@media (width <= 720px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .share-title-card {
    flex-direction: column;
  }
}
</style>
