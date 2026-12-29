<template>
  <ContentWrap title="多维归因与周期对比">
    <div class="dimension-toolbar">
      <span class="dimension-meta">
        {{ data ? `${data.beginDate} 至 ${data.endDate} · 对比 ${data.previousBeginDate} 至 ${data.previousEndDate}` : '默认展示最近 90 天并对比上一等长周期' }}
      </span>
      <el-button text :loading="loading" @click="load">
        <Icon icon="ep:refresh" />刷新
      </el-button>
    </div>

    <div v-if="data" class="period-grid">
      <section class="period-card">
        <header>
          <span class="period-label">本期</span>
          <small>{{ data.beginDate }} ~ {{ data.endDate }}</small>
        </header>
        <div class="period-values">
          <div><span>清仓样本</span><strong>{{ data.currentPeriod.closedCount }}</strong></div>
          <div><span>已实现盈亏</span><strong :class="changeClass(data.currentPeriod.totalProfitLoss)">{{ formatSigned(data.currentPeriod.totalProfitLoss) }}</strong></div>
          <div><span>清仓胜率</span><strong>{{ formatPercent(data.currentPeriod.closedWinRate) }}</strong></div>
          <div><span>平均收益率</span><strong :class="changeClass(data.currentPeriod.averageProfitRate)">{{ formatPercent(data.currentPeriod.averageProfitRate) }}</strong></div>
          <div><span>平均超额</span><strong :class="changeClass(data.currentPeriod.averageExcessReturn)">{{ formatPercent(data.currentPeriod.averageExcessReturn) }}</strong></div>
          <div><span>成交笔数 / 费用</span><strong>{{ data.currentPeriod.tradeCount }} / {{ formatPrice(data.currentPeriod.totalFee) }}</strong></div>
        </div>
      </section>
      <section class="period-card period-card--previous">
        <header>
          <span class="period-label">上期</span>
          <small>{{ data.previousBeginDate }} ~ {{ data.previousEndDate }}</small>
        </header>
        <div class="period-values">
          <div><span>清仓样本</span><strong>{{ data.previousPeriod.closedCount }}</strong></div>
          <div><span>已实现盈亏</span><strong :class="changeClass(data.previousPeriod.totalProfitLoss)">{{ formatSigned(data.previousPeriod.totalProfitLoss) }}</strong></div>
          <div><span>清仓胜率</span><strong>{{ formatPercent(data.previousPeriod.closedWinRate) }}</strong></div>
          <div><span>平均收益率</span><strong :class="changeClass(data.previousPeriod.averageProfitRate)">{{ formatPercent(data.previousPeriod.averageProfitRate) }}</strong></div>
          <div><span>平均超额</span><strong :class="changeClass(data.previousPeriod.averageExcessReturn)">{{ formatPercent(data.previousPeriod.averageExcessReturn) }}</strong></div>
          <div><span>成交笔数 / 费用</span><strong>{{ data.previousPeriod.tradeCount }} / {{ formatPrice(data.previousPeriod.totalFee) }}</strong></div>
        </div>
      </section>
    </div>

    <ul v-if="data?.insights?.length" class="insight-list">
      <li v-for="(insight, index) in data.insights" :key="index">{{ insight }}</li>
    </ul>

    <el-tabs v-if="data" v-model="activeDimension">
      <el-tab-pane
        v-for="dimension in data.dimensions"
        :key="dimension.key"
        :label="dimension.label"
        :name="dimension.key"
      >
        <el-table :data="dimension.items" stripe empty-text="暂无样本">
          <el-table-column prop="label" :label="dimension.label.replace('按', '')" min-width="140" />
          <el-table-column prop="count" label="样本数" width="90" align="right" />
          <el-table-column label="胜率" width="100" align="right">
            <template #default="{ row }">{{ formatPercent(row.winRate) }}</template>
          </el-table-column>
          <el-table-column label="累计盈亏" width="130" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.totalProfitLoss)">{{ formatSigned(row.totalProfitLoss) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="平均收益率" width="120" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.averageProfitRate)">{{ formatPercent(row.averageProfitRate) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="平均超额" width="120" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.averageExcessReturn)">{{ formatPercent(row.averageExcessReturn) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
</template>

<script setup lang="ts">
import { DimensionStockApi, type StockDimensionAnalysisVO } from '@/api/finance/stock'
import {
  changeClass as changeClassValue,
  formatNumber,
  formatPercent as formatPercentValue
} from '@/views/finance/stock/utils/format'

defineOptions({ name: 'StockDimensionAnalysisPanel' })

const props = defineProps<{
  beginDate?: string
  endDate?: string
  refreshKey?: number
}>()

const loading = ref(false)
const data = ref<StockDimensionAnalysisVO>()
const activeDimension = ref('industry')

const formatPercent = (value?: number | null) => formatPercentValue(value)
const formatSigned = (value?: number | null) =>
  formatNumber(value, { digits: 2, minDigits: 2, sign: true, empty: '--' })
const formatPrice = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const changeClass = (value?: number | null) => changeClassValue(value, 'profit')

const load = async () => {
  loading.value = true
  try {
    data.value = await DimensionStockApi.getDimensionAnalysis({
      beginDate: props.beginDate,
      endDate: props.endDate
    })
    if (data.value?.dimensions?.length && !data.value.dimensions.some((item) => item.key === activeDimension.value)) {
      activeDimension.value = data.value.dimensions[0].key
    }
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.beginDate, props.endDate, props.refreshKey],
  () => load(),
  { immediate: true }
)
</script>

<style scoped>
.dimension-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.dimension-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.period-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.period-card {
  padding: 12px;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.period-card--previous {
  opacity: 0.92;
}

.period-card header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.period-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.period-card small {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.period-values {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 12px;
}

.period-values div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.period-values span {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.period-values strong {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.insight-list {
  padding-left: 18px;
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
}

@media (max-width: 760px) {
  .period-grid {
    grid-template-columns: 1fr;
  }

  .period-values {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
