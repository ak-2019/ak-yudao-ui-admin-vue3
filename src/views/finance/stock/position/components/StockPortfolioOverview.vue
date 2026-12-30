<template>
  <div class="portfolio-header">
    <div class="portfolio-title">
      <span class="portfolio-title-icon"><Icon icon="ep:wallet-filled" /></span>
      <div>
        <h1>我的持仓</h1>
        <p>
          {{ summary.positionCount }} 只持仓
          <span v-if="summary.latestImportTime"
            >· 快照 {{ formatDateTime(summary.latestImportTime) }}</span
          >
        </p>
      </div>
      <FinanceStatusBadge v-if="summary.missingValuationCount" tone="warning" dot>
        {{ summary.missingValuationCount }} 只缺少估值
      </FinanceStatusBadge>
    </div>

    <div class="portfolio-actions">
      <el-button type="primary" v-hasPermi="['finance:stock-position:create']" @click="emit('create')">
        <Icon icon="ep:plus" class="mr-5px" />
        录入持仓
      </el-button>
      <el-button v-hasPermi="['finance:stock-position:create']" @click="emit('import')">
        <Icon icon="ep:upload" class="mr-5px" />
        导入 Excel
      </el-button>
      <div class="portfolio-actions__desktop">
        <el-button
          :loading="exporting"
          v-hasPermi="['finance:stock:query']"
          @click="handleExportBackup"
        >
          <Icon icon="ep:download" class="mr-5px" />
          导出备份
        </el-button>
        <el-button
          :loading="snapshotSaving"
          v-hasPermi="['finance:stock-position:update']"
          @click="emit('save-snapshot')"
        >
          <Icon icon="ep:camera" class="mr-5px" />
          保存今日快照
        </el-button>
        <el-button :loading="snapshotLoading" @click="emit('open-history')">
          <Icon icon="ep:trend-charts" class="mr-5px" />
          资产历史
        </el-button>
        <el-button @click="emit('open-cost')">
          <Icon icon="ep:money" class="mr-5px" />
          成本精算
        </el-button>
      </div>
      <el-button :loading="quoteLoading" @click="emit('refresh-quotes')">
        <Icon icon="ep:trend-charts" class="mr-5px" />
        刷新行情
      </el-button>
      <el-dropdown class="portfolio-actions__mobile" trigger="click" @command="handleMoreCommand">
        <el-button>
          <Icon icon="ep:more" class="mr-5px" />
          更多
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-hasPermi="['finance:stock:query']"
              command="export"
              :disabled="exporting"
            >
              导出备份
            </el-dropdown-item>
            <el-dropdown-item
              v-hasPermi="['finance:stock-position:update']"
              command="snapshot"
              :disabled="snapshotSaving"
            >
              保存今日快照
            </el-dropdown-item>
            <el-dropdown-item command="history" :disabled="snapshotLoading">
              资产历史
            </el-dropdown-item>
            <el-dropdown-item command="cost">成本精算</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-tooltip content="重新加载持仓、清仓和账户数据" placement="top">
        <el-button circle :loading="loading" aria-label="重新加载数据" @click="emit('refresh')">
          <Icon icon="ep:refresh" />
        </el-button>
      </el-tooltip>
    </div>
  </div>

  <div class="portfolio-summary">
    <section class="summary-metric summary-metric--asset">
      <div class="summary-metric__label">
        <span>总资产</span>
        <el-tooltip content="设置总资产" placement="top">
          <el-button
            link
            type="primary"
            aria-label="设置总资产"
            v-hasPermi="['finance:stock-position:update']"
            @click="emit('edit-asset')"
          >
            <Icon icon="ep:edit" />
          </el-button>
        </el-tooltip>
      </div>
      <strong>{{ formatAmount(summary.totalAsset) }}</strong>
    </section>
    <section class="summary-metric summary-metric--cash">
      <span>可用资产</span>
      <strong>{{ formatAmount(summary.availableAsset) }}</strong>
    </section>
    <section class="summary-metric">
      <span>持有金额</span>
      <strong>{{ formatAmount(summary.holdingAmount) }}</strong>
    </section>
    <section class="summary-metric" :class="changeClass(summary.holdingProfitLoss)">
      <span>持有盈亏</span>
      <strong>{{ formatSignedAmount(summary.holdingProfitLoss) }}</strong>
    </section>
    <section class="summary-metric" :class="changeClass(summary.dailyProfitLoss)">
      <span>当日盈亏</span>
      <strong>{{ formatSignedAmount(summary.dailyProfitLoss) }}</strong>
    </section>
    <section class="summary-metric">
      <span>仓位占比</span>
      <strong>{{ formatPercent(summary.positionRatio) }}</strong>
    </section>
    <section class="summary-metric">
      <span>上涨 / 下跌</span>
      <strong>{{ summary.risingCount }} / {{ summary.fallingCount }}</strong>
    </section>
    <section class="summary-metric">
      <span>持仓股票</span>
      <strong>{{ summary.positionCount }}</strong>
    </section>
  </div>
</template>

<script setup lang="ts">
import { StockApi } from '@/api/finance/stock'
import dayjs from 'dayjs'
import download from '@/utils/download'
import { FinanceStatusBadge } from '@/views/finance/stock/components/ui'
import {
  changeClass as changeClassValue,
  formatDateTime as formatDateTimeValue,
  formatNumber,
  formatPercent as formatPercentValue
} from '@/views/finance/stock/utils/format'

interface PortfolioSummary {
  totalAsset: number | null
  availableAsset: number | null
  holdingAmount: number
  holdingProfitLoss: number
  dailyProfitLoss: number
  positionRatio: number | null
  positionCount: number
  risingCount: number
  fallingCount: number
  missingValuationCount: number
  latestImportTime: string | null
}

defineProps<{
  summary: PortfolioSummary
  loading: boolean
  quoteLoading: boolean
  snapshotSaving: boolean
  snapshotLoading: boolean
}>()

const emit = defineEmits<{
  (e: 'create'): void
  (e: 'import'): void
  (e: 'refresh-quotes'): void
  (e: 'save-snapshot'): void
  (e: 'open-history'): void
  (e: 'open-cost'): void
  (e: 'refresh'): void
  (e: 'edit-asset'): void
}>()

const formatAmount = (value?: number | null) =>
  formatNumber(value, { digits: 3, minDigits: 3 })

const exporting = ref(false)

const handleMoreCommand = (command: string) => {
  if (command === 'export') handleExportBackup()
  else if (command === 'snapshot') emit('save-snapshot')
  else if (command === 'history') emit('open-history')
  else if (command === 'cost') emit('open-cost')
}

const handleExportBackup = async () => {
  if (exporting.value) return
  exporting.value = true
  try {
    const data = await StockApi.exportBackup()
    const fileName = `投资组合备份-${dayjs().format('YYYYMMDD-HHmmss')}.json`
    download.json(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      fileName
    )
  } catch {
    // 请求错误由 Axios 全局拦截器提示；此处捕获以避免未处理 Promise。
  } finally {
    exporting.value = false
  }
}

const formatSignedAmount = (value?: number | null) =>
  formatNumber(value, { digits: 3, minDigits: 3, sign: true })

const formatPercent = (value?: number | null) => formatPercentValue(value, { sign: true })

const formatDateTime = (value?: string | null) => formatDateTimeValue(value)

const changeClass = (value?: number | null) => changeClassValue(value, 'profit')
</script>

<style scoped>
.portfolio-header,
.portfolio-title,
.portfolio-actions,
.summary-metric__label {
  display: flex;
  align-items: center;
}

.portfolio-header {
  justify-content: space-between;
  gap: 16px;
}

.portfolio-title {
  min-width: 0;
  gap: 10px;
}

.portfolio-title-icon {
  display: grid;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  font-size: 20px;
  color: var(--finance-accent);
  background: var(--finance-accent-soft);
  border: 1px solid var(--finance-accent-border);
  border-radius: 10px;
  place-items: center;
}

.portfolio-title h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0;
}

.portfolio-title p {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.portfolio-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.portfolio-actions .el-button {
  margin-left: 0;
}

.portfolio-actions__desktop {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.portfolio-actions__mobile {
  display: none;
}

.portfolio-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 16px;
  overflow: hidden;
  background: var(--finance-surface-muted);
  border: 1px solid var(--finance-border);
  border-radius: 10px;
}

.summary-metric {
  display: flex;
  min-width: 0;
  min-height: 74px;
  padding: 12px 16px;
  flex-direction: column;
  justify-content: center;
  border-top: 1px solid var(--el-border-color-lighter);
  border-left: 1px solid var(--el-border-color-lighter);
}

.summary-metric:nth-child(-n + 4) {
  border-top: 0;
}

.summary-metric:nth-child(4n + 1) {
  border-left: 0;
}

.summary-metric--asset {
  box-shadow: inset 0 3px var(--el-color-primary);
}

.summary-metric--cash {
  box-shadow: inset 0 3px var(--finance-down);
}

.summary-metric > span,
.summary-metric__label {
  margin-bottom: 5px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.summary-metric__label {
  justify-content: space-between;
}

.summary-metric__label .el-button {
  width: 24px;
  height: 24px;
  padding: 0;
}

.summary-metric strong {
  overflow: hidden;
  font-size: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.profit-up {
  color: var(--finance-up);
}

.profit-down {
  color: var(--finance-down);
}

.profit-flat {
  color: var(--el-text-color-regular);
}

@media (width <= 900px) {
  .portfolio-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .summary-metric:nth-child(n) {
    border-top: 1px solid var(--el-border-color-lighter);
    border-left: 1px solid var(--el-border-color-lighter);
  }

  .summary-metric:nth-child(-n + 2) {
    border-top: 0;
  }

  .summary-metric:nth-child(2n + 1) {
    border-left: 0;
  }
}

@media (width <= 720px) {
  .portfolio-header {
    align-items: stretch;
    flex-direction: column;
  }

  .portfolio-actions {
    justify-content: flex-start;
  }

  .portfolio-actions__desktop {
    display: none;
  }

  .portfolio-actions__mobile {
    display: inline-flex;
  }

  .portfolio-actions .el-button:not(.is-circle) {
    flex: 1 1 auto;
  }
}
</style>
