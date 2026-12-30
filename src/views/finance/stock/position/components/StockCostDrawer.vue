<template>
  <el-drawer v-model="visible" title="持仓成本与费用精算" size="min(920px, 100vw)" append-to-body>
    <div v-loading="loading" class="cost-body">
      <div class="cost-toolbar">
        <div class="cost-toolbar__left">
          <el-select v-model="year" size="small" class="year-select" @change="load">
            <el-option v-for="item in yearOptions" :key="item" :label="`${item} 年`" :value="item" />
          </el-select>
          <span class="muted-text">
            费率假设：佣金 {{ formatRate(overview?.commissionRate) }}（最低 {{ overview?.minCommission ?? 5 }} 元）、
            印花税 {{ formatRate(overview?.stampDutyRate) }}（仅卖出）、过户费 {{ formatRate(overview?.transferFeeRate) }}
          </span>
        </div>
        <el-button size="small" :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-4px" />刷新
        </el-button>
      </div>

      <template v-if="overview">
        <div class="cost-metrics">
          <div class="metric">
            <span>交易笔数</span>
            <strong>{{ overview.summary.tradeCount }}</strong>
            <small>清仓 {{ overview.summary.closedCount }} 笔</small>
          </div>
          <div class="metric">
            <span>交易费用合计</span>
            <strong>{{ formatAmount(overview.summary.totalFee) }}</strong>
            <small>费率 {{ formatPercent(overview.summary.feeRate) }}</small>
          </div>
          <div class="metric">
            <span>已实现盈亏</span>
            <strong :class="changeClass(overview.summary.realizedProfit, 'profit')">
              {{ formatAmount(overview.summary.realizedProfit) }}
            </strong>
            <small>按清仓日期统计</small>
          </div>
          <div class="metric">
            <span>扣除交易费用后</span>
            <strong :class="changeClass(overview.summary.netRealizedProfit, 'profit')">
              {{ formatAmount(overview.summary.netRealizedProfit) }}
            </strong>
            <small>费用占盈利 {{ formatPercent(overview.summary.feeToProfitRate) }}</small>
          </div>
        </div>

        <div class="section-title">持仓盈亏平衡价（{{ overview.positions.length }}）</div>
        <el-table :data="overview.positions" size="small" border empty-text="暂无持仓" max-height="300">
          <el-table-column label="股票" min-width="110" fixed="left">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="84" align="right">
            <template #default="{ row }">{{ formatQuantity(row.quantity) }}</template>
          </el-table-column>
          <el-table-column label="成本价" width="84" align="right">
            <template #default="{ row }">{{ formatPrice(row.avgCost) }}</template>
          </el-table-column>
          <el-table-column label="成本金额" width="100" align="right">
            <template #default="{ row }">{{ formatAmount(row.costAmount) }}</template>
          </el-table-column>
          <el-table-column label="最新价" width="84" align="right">
            <template #default="{ row }">{{ formatPrice(row.latestPrice) }}</template>
          </el-table-column>
          <el-table-column label="盈亏平衡价" width="100" align="right">
            <template #default="{ row }">
              <strong>{{ formatPrice(row.breakEvenPrice, 3) }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="现价距平衡" width="100" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.breakEvenChangeRate, 'profit')">
                {{ formatPercent(row.breakEvenChangeRate) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="预估卖出费用" width="106" align="right">
            <template #default="{ row }">{{ formatAmount(row.sellFeeEstimate) }}</template>
          </el-table-column>
          <el-table-column label="净盈亏" width="100" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.netProfit, 'profit')">{{ formatAmount(row.netProfit) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="净盈亏率" width="90" align="right">
            <template #default="{ row }">
              <span :class="changeClass(row.netProfitRate, 'profit')">{{ formatPercent(row.netProfitRate) }}</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="muted-text">
          盈亏平衡价已考虑卖出时的佣金（最低 5 元）、印花税与过户费；净盈亏按最新价卖出测算。
        </div>
      </template>

      <div class="simulator">
        <div class="section-title">补仓摊薄计算器</div>
        <el-form label-position="top">
          <div class="sim-grid">
            <el-form-item label="选择持仓（可选）">
              <el-select v-model="simForm.stockId" clearable filterable placeholder="选择后自动带入" class="!w-full" @change="applyPosition">
                <el-option
                  v-for="item in overview?.positions || []"
                  :key="item.stockId ?? item.code ?? ''"
                  :label="`${item.name || '--'}（${item.code || '--'}）`"
                  :value="item.stockId ?? 0"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="现有持仓数量">
              <el-input-number v-model="simForm.quantity" :min="0" :precision="0" :controls="false" class="!w-full" />
            </el-form-item>
            <el-form-item label="现有成本价">
              <el-input-number v-model="simForm.avgCost" :min="0" :precision="3" :controls="false" class="!w-full" />
            </el-form-item>
            <el-form-item label="补仓数量" required>
              <el-input-number v-model="simForm.addQuantity" :min="0" :precision="0" :controls="false" class="!w-full" />
            </el-form-item>
            <el-form-item label="补仓价格" required>
              <el-input-number v-model="simForm.addPrice" :min="0" :precision="3" :controls="false" class="!w-full" />
            </el-form-item>
          </div>
          <el-button type="primary" :loading="simulating" @click="simulate">计算摊薄效果</el-button>
        </el-form>

        <div v-if="simResult" class="sim-result">
          <div class="metric">
            <span>补仓金额</span>
            <strong>{{ formatAmount(simResult.addAmount) }}</strong>
            <small>买入费用 {{ formatAmount(simResult.addFee) }}</small>
          </div>
          <div class="metric">
            <span>补仓后均价</span>
            <strong>{{ formatPrice(simResult.newAvgCost, 4) }}</strong>
            <small :class="changeClass(simResult.avgCostChange, 'profit')">
              变化 {{ formatPrice(simResult.avgCostChange, 4) }}
            </small>
          </div>
          <div class="metric">
            <span>补仓后盈亏平衡价</span>
            <strong>{{ formatPrice(simResult.newBreakEvenPrice, 3) }}</strong>
            <small :class="changeClass(simResult.breakEvenChange, 'profit')">
              变化 {{ formatPrice(simResult.breakEvenChange, 3) }}
            </small>
          </div>
          <div class="metric">
            <span>补仓后数量 / 成本</span>
            <strong>{{ formatQuantity(simResult.newQuantity) }}</strong>
            <small>{{ formatAmount(simResult.newCostAmount) }}</small>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import {
  CostStockApi,
  type StockCostOverviewVO,
  type StockCostSimulateVO
} from '@/api/finance/stock'
import {
  changeClass as changeClassValue,
  formatNumber,
  formatPercent as formatPercentText,
  formatPrice as formatPriceText,
  formatQuantity as formatQuantityText
} from '../../utils/format'

defineOptions({ name: 'StockCostDrawer' })

const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const simulating = ref(false)
const overview = ref<StockCostOverviewVO>()
const currentYear = dayjs().year()
const year = ref(currentYear)
const yearOptions = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3]
const simResult = ref<StockCostSimulateVO>()
const simForm = reactive({
  stockId: undefined as number | undefined,
  quantity: 0,
  avgCost: 0,
  addQuantity: 0,
  addPrice: 0
})

const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPercent = (value?: number | null) => formatPercentText(value, { sign: true })
const formatPrice = (value?: number | null, digits = 2) => formatPriceText(value, digits)
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatRate = (value?: number | null) =>
  value == null ? '--' : `${(value * 100).toFixed(3)}%`
const changeClass = (value?: number | null, prefix: 'price' | 'profit' = 'price') =>
  changeClassValue(value, prefix)

const load = async () => {
  loading.value = true
  try {
    overview.value = await CostStockApi.getOverview(year.value)
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const open = () => {
  visible.value = true
  simResult.value = undefined
  load()
}

const applyPosition = (stockId?: number) => {
  const target = overview.value?.positions.find((item) => item.stockId === stockId)
  if (!target) return
  simForm.quantity = Number(target.quantity || 0)
  simForm.avgCost = Number(target.avgCost || 0)
  simForm.addPrice = Number(target.latestPrice || 0)
}

const simulate = async () => {
  if (simulating.value) return
  if (!simForm.addQuantity || simForm.addQuantity <= 0) {
    message.warning('请输入补仓数量')
    return
  }
  if (!simForm.addPrice || simForm.addPrice <= 0) {
    message.warning('请输入补仓价格')
    return
  }
  simulating.value = true
  try {
    simResult.value = await CostStockApi.simulate({
      quantity: simForm.quantity || 0,
      avgCost: simForm.avgCost || 0,
      addQuantity: simForm.addQuantity,
      addPrice: simForm.addPrice
    })
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    simulating.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.cost-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 200px;
}

.cost-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.cost-toolbar__left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.year-select {
  width: 100px;
}

.cost-metrics,
.sim-result {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.metric {
  padding: 10px 12px;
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
  font-size: 16px;
  font-variant-numeric: tabular-nums;
}

.metric small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.simulator {
  display: flex;
  padding-top: 10px;
  flex-direction: column;
  gap: 10px;
  border-top: 1px dashed var(--el-border-color);
}

.sim-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0 10px;
}

.muted-text {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 900px) {
  .cost-metrics,
  .sim-result {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sim-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
