<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="min(960px, 100vw)"
    destroy-on-close
    append-to-body
  >
    <div v-loading="loading" class="rebalance-body">
      <div class="rebalance-toolbar">
        <el-radio-group v-model="viewMode" size="small">
          <el-radio-button value="advice">再平衡建议</el-radio-button>
          <el-radio-button value="target">目标配置</el-radio-button>
        </el-radio-group>
        <el-button size="small" :loading="loading" @click="loadAll">
          <Icon icon="ep:refresh" class="mr-4px" />刷新
        </el-button>
        <el-button size="small" @click="copyRebalanceList">
          <Icon icon="ep:copy-document" class="mr-4px" />复制调仓清单
        </el-button>
      </div>

      <template v-if="viewMode === 'advice' && advice">
        <div class="rebalance-metrics">
          <div class="metric">
            <span>总资产</span>
            <strong>{{ formatAmount(advice.totalAsset) }}</strong>
          </div>
          <div class="metric">
            <span>持仓市值</span>
            <strong>{{ formatAmount(advice.holdingAmount) }}</strong>
          </div>
          <div class="metric">
            <span>可用资金</span>
            <strong>{{ formatAmount(advice.availableCash) }}</strong>
          </div>
          <div class="metric" :class="positionMetricClass">
            <span>当前仓位 / 目标</span>
            <strong>{{ formatPercent(advice.positionRatio) }} / {{ formatPercent(advice.targetPositionRatio) }}</strong>
            <small v-if="advice.positionDeviation != null">
              偏离 {{ formatSigned(advice.positionDeviation) }} 个百分点
            </small>
          </div>
          <div class="metric">
            <span>单票上限</span>
            <strong>{{ formatPercent(advice.singleStockCap) }}</strong>
          </div>
          <div class="metric">
            <span>行业上限</span>
            <strong>{{ formatPercent(advice.maxIndustryRatio) }}</strong>
          </div>
        </div>

        <el-alert v-if="advice.riskTips?.length" type="info" :closable="false" class="rebalance-tips">
          <template #title>调仓提示</template>
          <ul class="tip-list">
            <li v-for="(tip, index) in advice.riskTips" :key="index">{{ tip }}</li>
          </ul>
        </el-alert>

        <div
          v-if="advice.positionAction && advice.positionAction !== 'HOLD'"
          class="position-banner"
          :class="advice.positionAction === 'REDUCE' ? 'is-reduce' : 'is-increase'"
        >
          <Icon :icon="advice.positionAction === 'REDUCE' ? 'ep:bottom' : 'ep:top'" />
          <span>
            总仓位{{ advice.positionAction === 'REDUCE' ? '高于目标，建议减仓' : '低于目标，建议加仓' }}约
            <strong>{{ formatAmount(advice.positionAdjustAmount) }}</strong> 元
          </span>
        </div>

        <div class="section-title">行业配置（{{ advice.industryAdvices.length }}）</div>
        <el-table :data="advice.industryAdvices" size="small" border empty-text="暂无行业数据" max-height="320">
          <el-table-column prop="industry" label="行业" min-width="100" fixed="left" />
          <el-table-column prop="stockCount" label="数量" width="64" align="right" />
          <el-table-column label="持仓市值" width="110" align="right">
            <template #default="{ row }">{{ formatAmount(row.holdingAmount) }}</template>
          </el-table-column>
          <el-table-column label="当前占比" width="90" align="right">
            <template #default="{ row }">{{ formatPercent(row.ratio) }}</template>
          </el-table-column>
          <el-table-column label="目标占比" width="90" align="right">
            <template #default="{ row }">{{ row.targetRatio == null ? '--' : formatPercent(row.targetRatio) }}</template>
          </el-table-column>
          <el-table-column label="上限" width="76" align="right">
            <template #default="{ row }">{{ formatPercent(row.maxRatio) }}</template>
          </el-table-column>
          <el-table-column label="动作" width="76" align="center">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="actionTagType(row.action)">
                {{ actionLabel(row.action) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="建议金额" width="110" align="right">
            <template #default="{ row }">
              {{ row.action === 'HOLD' ? '--' : formatAmount(row.suggestedAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="说明" min-width="220" show-overflow-tooltip />
        </el-table>

        <div class="section-title">个股调仓（{{ advice.items.length }}）</div>
        <el-table :data="advice.items" size="small" border empty-text="暂无持仓" max-height="360">
          <el-table-column label="股票" min-width="110" fixed="left">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="industry" label="行业" width="90" show-overflow-tooltip />
          <el-table-column label="持仓数量" width="90" align="right">
            <template #default="{ row }">{{ formatQuantity(row.quantity) }}</template>
          </el-table-column>
          <el-table-column label="现价" width="80" align="right">
            <template #default="{ row }">{{ formatPrice(row.price) }}</template>
          </el-table-column>
          <el-table-column label="市值" width="110" align="right">
            <template #default="{ row }">{{ formatAmount(row.marketValue) }}</template>
          </el-table-column>
          <el-table-column label="占比/上限" width="110" align="right">
            <template #default="{ row }">{{ formatPercent(row.ratio) }} / {{ formatPercent(row.maxRatio) }}</template>
          </el-table-column>
          <el-table-column label="动作" width="76" align="center">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="actionTagType(row.action)">
                {{ actionLabel(row.action) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="建议股数" width="90" align="right">
            <template #default="{ row }">
              {{ row.action === 'REDUCE' ? formatQuantity(row.suggestedQuantity) : '--' }}
            </template>
          </el-table-column>
          <el-table-column label="建议金额" width="110" align="right">
            <template #default="{ row }">
              {{ row.action === 'REDUCE' ? formatAmount(row.suggestedAmount) : '--' }}
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="说明" min-width="240" show-overflow-tooltip />
        </el-table>

        <div v-if="advice.generatedAt" class="generated-at">
          生成于 {{ formatTime(advice.generatedAt) }}，建议按当前资产测算，仅供参考
        </div>
      </template>

      <template v-else-if="viewMode === 'target'">
        <el-form label-position="top">
          <div class="target-grid">
            <el-form-item label="目标总仓位（%）" required>
              <el-input-number
                v-model="targetForm.targetPositionRatio"
                :min="0"
                :max="100"
                :precision="2"
                :controls="false"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="单票持仓上限（%）" required>
              <el-input-number
                v-model="targetForm.maxPositionRatio"
                :min="0.01"
                :max="100"
                :precision="2"
                :controls="false"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="单行业持仓上限（%）" required>
              <el-input-number
                v-model="targetForm.maxIndustryRatio"
                :min="0.01"
                :max="100"
                :precision="2"
                :controls="false"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="偏离容忍度（%）">
              <el-input-number
                v-model="targetForm.tolerancePercent"
                :min="0"
                :max="50"
                :precision="2"
                :controls="false"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="最小调仓金额（元）">
              <el-input-number
                v-model="targetForm.minTradeAmount"
                :min="0"
                :precision="2"
                :controls="false"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="启用再平衡">
              <el-switch v-model="targetForm.enabled" />
            </el-form-item>
          </div>

          <div class="section-title">
            <span>行业目标占比</span>
            <span class="target-sum" :class="{ 'is-over': industryTargetSum > 100 }">
              合计 {{ industryTargetSum.toFixed(2) }}% / 100%
            </span>
          </div>
          <div v-for="(item, index) in targetForm.industryTargets" :key="index" class="industry-row">
            <el-select
              v-model="item.industry"
              filterable
              allow-create
              default-first-option
              placeholder="选择或输入行业"
              class="industry-select"
            >
              <el-option v-for="option in industryOptions" :key="option" :label="option" :value="option" />
            </el-select>
            <el-input-number
              v-model="item.targetRatio"
              :min="0.01"
              :max="100"
              :precision="2"
              :controls="false"
              class="industry-ratio"
            />
            <span class="muted-text">%</span>
            <el-button link type="danger" @click="removeIndustryRow(index)">
              <Icon icon="ep:delete" />
            </el-button>
          </div>
          <el-button size="small" plain @click="addIndustryRow">
            <Icon icon="ep:plus" class="mr-4px" />添加行业目标
          </el-button>
          <div class="muted-text industry-hint">
            留空则不限制该行业目标，仅受单行业上限约束；目标占比合计不能超过 100%
          </div>

          <el-form-item label="备注" class="remark-item">
            <el-input v-model="targetForm.remark" type="textarea" :rows="2" maxlength="500" />
          </el-form-item>
        </el-form>

        <div class="target-actions">
          <el-button @click="viewMode = 'advice'">返回建议</el-button>
          <el-button
            v-hasPermi="['finance:stock-investment-account:create']"
            type="primary"
            :loading="saving"
            @click="saveTarget"
          >
            保存目标配置
          </el-button>
        </div>
      </template>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import {
  RebalanceStockApi,
  type StockInvestmentAccountVO,
  type StockRebalanceAdviceVO,
  type StockRebalanceIndustryTargetVO,
  type StockRebalanceTargetVO
} from '@/api/finance/stock'
import {
  formatDateTime,
  formatNumber,
  formatPercent as formatPercentText,
  formatPrice as formatPriceText,
  formatQuantity as formatQuantityText
} from '../../utils/format'

defineOptions({ name: 'StockRebalanceDrawer' })

const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const saving = ref(false)
const viewMode = ref<'advice' | 'target'>('advice')
const account = ref<StockInvestmentAccountVO>()
const advice = ref<StockRebalanceAdviceVO>()

const targetForm = reactive({
  targetPositionRatio: 80,
  maxPositionRatio: 25,
  maxIndustryRatio: 40,
  tolerancePercent: 5,
  minTradeAmount: 1000,
  enabled: true,
  remark: '',
  industryTargets: [] as StockRebalanceIndustryTargetVO[]
})

const drawerTitle = computed(() =>
  account.value ? `目标与再平衡 · ${account.value.name}` : '目标与再平衡'
)

const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPercent = (value?: number | null) => formatPercentText(value)
const formatPrice = (value?: number | null) => formatPriceText(value)
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatSigned = (value?: number | null) =>
  value == null ? '--' : `${value > 0 ? '+' : ''}${value.toFixed(2)}`
const formatTime = (value?: string | number | null) => formatDateTime(value)

const actionLabel = (action?: string) =>
  action === 'REDUCE' ? '减仓' : action === 'INCREASE' ? '加仓' : '保持'
const actionTagType = (action?: string) =>
  action === 'REDUCE' ? 'danger' : action === 'INCREASE' ? 'primary' : 'info'

const positionMetricClass = computed(() => {
  const action = advice.value?.positionAction
  return action === 'REDUCE' ? 'is-danger' : action === 'INCREASE' ? 'is-warning' : ''
})

const industryOptions = computed(() => {
  const names = new Set<string>()
  advice.value?.industryAdvices?.forEach((item) => item.industry && names.add(item.industry))
  targetForm.industryTargets.forEach((item) => item.industry && names.add(item.industry))
  return Array.from(names)
})

const industryTargetSum = computed(() =>
  targetForm.industryTargets.reduce((sum, item) => sum + (Number(item.targetRatio) || 0), 0)
)

const applyTarget = (target: StockRebalanceTargetVO) => {
  targetForm.targetPositionRatio = target.targetPositionRatio ?? 80
  targetForm.maxPositionRatio = target.maxPositionRatio ?? 25
  targetForm.maxIndustryRatio = target.maxIndustryRatio ?? 40
  targetForm.tolerancePercent = target.tolerancePercent ?? 5
  targetForm.minTradeAmount = target.minTradeAmount ?? 1000
  targetForm.enabled = target.enabled !== false
  targetForm.remark = target.remark || ''
  targetForm.industryTargets = (target.industryTargets || []).map((item) => ({
    industry: item.industry,
    targetRatio: item.targetRatio
  }))
}

const loadAll = async () => {
  if (!account.value) return
  loading.value = true
  try {
    const [adviceData, targetData] = await Promise.all([
      RebalanceStockApi.getAdvice(account.value.id),
      RebalanceStockApi.getTarget(account.value.id)
    ])
    advice.value = adviceData
    applyTarget(targetData)
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const copyRebalanceList = async () => {
  const data = advice.value
  if (!data) return
  const lines: string[] = []
  lines.push(`【${data.accountName || '投资账户'}】再平衡调仓清单`)
  if (data.positionAction && data.positionAction !== 'HOLD') {
    lines.push(
      `- 总仓位 ${formatPercent(data.positionRatio)}%（目标 ${formatPercent(data.targetPositionRatio)}），建议${data.positionAction === 'REDUCE' ? '减仓' : '加仓'}约 ${formatAmount(data.positionAdjustAmount)} 元`
    )
  }
  ;(data.industryAdvices || [])
    .filter((item) => item.action !== 'HOLD')
    .forEach((item) => {
      lines.push(
        `- 行业「${item.industry}」${item.action === 'REDUCE' ? '减仓' : '加仓'}约 ${formatAmount(item.suggestedAmount)} 元：${item.reason || ''}`
      )
    })
  ;(data.items || [])
    .filter((item) => item.action === 'REDUCE')
    .forEach((item) => {
      lines.push(
        `- 个股 ${item.name || '--'}（${item.code || '--'}）减仓 ${formatQuantity(item.suggestedQuantity)} 股（约 ${formatAmount(item.suggestedAmount)} 元）`
      )
    })
  if (!lines.length) return
  const text = lines.join('\n')
  try {
    await navigator.clipboard.writeText(text)
    message.success('调仓清单已复制')
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      message.success('调仓清单已复制')
    } catch {
      message.warning('复制失败，请手动复制')
    }
    document.body.removeChild(textarea)
  }
}

const open = (value: StockInvestmentAccountVO) => {
  account.value = value
  advice.value = undefined
  viewMode.value = 'advice'
  visible.value = true
  loadAll()
}

const addIndustryRow = () => {
  targetForm.industryTargets.push({ industry: '', targetRatio: 10 })
}

const removeIndustryRow = (index: number) => {
  targetForm.industryTargets.splice(index, 1)
}

const saveTarget = async () => {
  if (!account.value || saving.value) return
  if (!targetForm.targetPositionRatio && targetForm.targetPositionRatio !== 0) {
    message.warning('请输入目标总仓位')
    return
  }
  const rows = targetForm.industryTargets
  for (const row of rows) {
    if (!row.industry || !row.industry.trim()) {
      message.warning('请填写行业名称或删除空行')
      return
    }
    if (!row.targetRatio || row.targetRatio <= 0) {
      message.warning(`行业「${row.industry}」的目标占比需大于 0`)
      return
    }
  }
  const names = rows.map((row) => row.industry.trim())
  if (new Set(names).size !== names.length) {
    message.warning('行业目标存在重复，请合并后保存')
    return
  }
  if (industryTargetSum.value > 100) {
    message.warning('行业目标占比合计不能超过 100%')
    return
  }
  saving.value = true
  try {
    await RebalanceStockApi.saveTarget({
      accountId: account.value.id,
      targetPositionRatio: targetForm.targetPositionRatio,
      maxPositionRatio: targetForm.maxPositionRatio,
      maxIndustryRatio: targetForm.maxIndustryRatio,
      tolerancePercent: targetForm.tolerancePercent,
      minTradeAmount: targetForm.minTradeAmount,
      enabled: targetForm.enabled,
      remark: targetForm.remark.trim() || undefined,
      industryTargets: rows.map((row) => ({ industry: row.industry.trim(), targetRatio: row.targetRatio }))
    })
    message.success('目标配置已保存')
    await loadAll()
    viewMode.value = 'advice'
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.rebalance-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 200px;
}

.rebalance-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.rebalance-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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

.metric.is-danger strong {
  color: var(--el-color-danger);
}

.metric.is-warning strong {
  color: var(--el-color-warning);
}

.tip-list {
  padding-left: 16px;
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
}

.position-banner {
  display: flex;
  padding: 10px 12px;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  border-radius: 8px;
}

.position-banner.is-reduce {
  color: var(--el-color-danger);
  background: var(--el-color-danger-light-9);
  border: 1px solid var(--el-color-danger-light-7);
}

.position-banner.is-increase {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.target-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 14px;
}

.target-sum {
  font-size: 12px;
  font-weight: 400;
  color: var(--el-text-color-secondary);
}

.target-sum.is-over {
  color: var(--el-color-danger);
}

.industry-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
}

.industry-select {
  flex: 1 1 200px;
}

.industry-ratio {
  width: 120px;
}

.industry-hint {
  margin: 6px 0 12px;
}

.remark-item {
  margin-top: 4px;
}

.target-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.muted-text {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.generated-at {
  padding-bottom: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 720px) {
  .rebalance-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .target-grid {
    grid-template-columns: 1fr;
  }
}
</style>
