<template>
  <div class="finance-stock-page invest-plan-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="定投计划"
      eyebrow="INVEST PLANS"
      icon="ep:calendar"
      subtitle="管理定期定额定投与分批建仓计划，到期自动发送提醒，执行后标记进度。"
    >
      <template #meta>
        <el-tag type="info" effect="plain">进行中 {{ activeCount }}</el-tag>
        <el-tag v-if="dueCount" type="danger" effect="plain">今日待执行 {{ dueCount }}</el-tag>
        <el-tag type="success" effect="plain">已完成 {{ completedCount }}</el-tag>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
        <el-button v-hasPermi="['finance:stock-invest-plan:update']" type="primary" @click="openCreate">
          <Icon icon="ep:plus" class="mr-5px" />新建计划
        </el-button>
      </template>
    </StockPageHeader>

    <div v-loading="loading" class="plan-grid">
      <article v-for="item in plans" :key="item.id" class="plan-card" :class="{ 'is-due': item.dueToday }">
        <header class="plan-card__head">
          <div>
            <div class="plan-name-line">
              <strong>{{ item.planName }}</strong>
              <el-tag size="small" effect="plain" :type="item.planType === 'DCA' ? 'primary' : 'success'">
                {{ item.planType === 'DCA' ? '定投' : '分批建仓' }}
              </el-tag>
            </div>
            <span class="muted-text">{{ item.name || '--' }} {{ item.code ? `(${item.code})` : '' }}</span>
          </div>
          <el-tag :type="statusTagType(item.status)" effect="plain">{{ statusLabel(item.status) }}</el-tag>
        </header>

        <div class="plan-amount">
          <span>{{ item.planType === 'DCA' ? '每期金额' : '每期数量' }}</span>
          <strong v-if="item.planType === 'DCA'">{{ formatAmount(item.amount) }}</strong>
          <strong v-else>{{ formatQuantity(item.quantity) }} 股</strong>
          <span class="plan-frequency">{{ frequencyLabel(item) }}</span>
        </div>

        <div class="plan-progress">
          <div class="plan-progress__label">
            <span>执行进度</span>
            <strong>
              {{ item.executedPeriods }}{{ item.totalPeriods ? ` / ${item.totalPeriods}` : '' }} 期
              <template v-if="item.progressRate != null">（{{ formatPercent(item.progressRate) }}）</template>
            </strong>
          </div>
          <el-progress
            :percentage="clampPercent(item.progressRate)"
            :status="item.status === 'COMPLETED' ? 'success' : undefined"
            :stroke-width="8"
            :show-text="false"
          />
          <div class="plan-progress__meta">
            <span>开始 {{ item.beginDate }}</span>
            <span v-if="item.endDate">结束 {{ item.endDate }}</span>
            <span v-if="item.lastExecutedDate">上次执行 {{ item.lastExecutedDate }}</span>
          </div>
        </div>

        <div class="plan-next">
          <template v-if="item.nextExecuteDate">
            <span>下次执行</span>
            <strong>{{ item.nextExecuteDate }}</strong>
            <el-tag v-if="item.dueToday" size="small" type="danger" effect="plain">今日待执行</el-tag>
            <span v-else-if="item.daysUntilNext != null" class="muted-text">还有 {{ item.daysUntilNext }} 天</span>
          </template>
          <span v-else class="muted-text">计划已结束，无下次执行</span>
        </div>

        <p v-if="item.note" class="plan-note">{{ item.note }}</p>

        <footer class="plan-card__actions">
          <el-button
            v-if="item.status === 'ACTIVE'"
            size="small"
            type="primary"
            v-hasPermi="['finance:stock-invest-plan:update']"
            @click="handleExecute(item)"
          >
            标记已执行
          </el-button>
          <el-button
            v-if="item.status !== 'COMPLETED'"
            size="small"
            v-hasPermi="['finance:stock-invest-plan:update']"
            @click="handleToggle(item)"
          >
            {{ item.status === 'PAUSED' ? '恢复' : '暂停' }}
          </el-button>
          <el-button size="small" v-hasPermi="['finance:stock-invest-plan:update']" @click="openEdit(item)">
            编辑
          </el-button>
          <el-button
            size="small"
            type="danger"
            plain
            v-hasPermi="['finance:stock-invest-plan:update']"
            @click="handleDelete(item)"
          >
            删除
          </el-button>
        </footer>
      </article>
      <div v-if="!plans.length && !loading" class="plan-empty">
        暂无定投或分批建仓计划，点击右上角新建
      </div>
    </div>

    <el-dialog
      v-model="formVisible"
      :title="form.id ? '编辑计划' : '新建计划'"
      width="min(600px, calc(100vw - 24px))"
      append-to-body
    >
      <el-form label-position="top">
        <div class="form-grid">
          <el-form-item label="跟踪股票（可选）">
            <el-select v-model="selectedTrackId" filterable clearable placeholder="选择后自动带入" class="!w-full" @change="applyTrack">
              <el-option
                v-for="track in tracks"
                :key="track.id"
                :label="`${track.name || '--'}（${track.code || '--'}）`"
                :value="track.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="计划名称" required>
            <el-input v-model="form.planName" maxlength="100" show-word-limit placeholder="例如：贵州茅台月定投" />
          </el-form-item>
          <el-form-item label="计划类型" required>
            <el-radio-group v-model="form.planType">
              <el-radio-button value="DCA">定期定额</el-radio-button>
              <el-radio-button value="BATCH">分批建仓</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="form.planType === 'DCA'" label="每期金额（元）" required>
            <el-input-number v-model="form.amount" :min="0" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
          <el-form-item v-else label="每期数量（股）" required>
            <el-input-number v-model="form.quantity" :min="0" :precision="0" :controls="false" class="!w-full" />
          </el-form-item>
          <el-form-item label="执行频率" required>
            <el-select v-model="form.frequency" class="!w-full">
              <el-option label="每周" value="WEEKLY" />
              <el-option label="每月" value="MONTHLY" />
              <el-option label="单次" value="ONCE" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="form.frequency === 'WEEKLY'" label="每周执行日">
            <el-select v-model="form.dayOfWeek" class="!w-full">
              <el-option v-for="item in weekOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="form.frequency === 'MONTHLY'" label="每月执行日（1-28）">
            <el-input-number v-model="form.dayOfMonth" :min="1" :max="28" :precision="0" :controls="false" class="!w-full" />
          </el-form-item>
          <el-form-item label="开始日期" required>
            <el-date-picker v-model="form.beginDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
          <el-form-item label="结束日期（可选）">
            <el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" clearable class="!w-full" />
          </el-form-item>
          <el-form-item label="总期数（可选）">
            <el-input-number v-model="form.totalPeriods" :min="1" :precision="0" :controls="false" class="!w-full" />
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.note" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import {
  InvestPlanStockApi,
  WorkspaceStockApi,
  type StockInvestPlanFrequency,
  type StockInvestPlanType,
  type StockInvestPlanVO,
  type StockTrackVO
} from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import { formatNumber, formatPercent as formatPercentText, formatQuantity as formatQuantityText } from '../utils/format'

defineOptions({ name: 'FinanceStockInvestPlan' })

const message = useMessage()
const loading = ref(false)
const submitting = ref(false)
const plans = ref<StockInvestPlanVO[]>([])
const tracks = ref<StockTrackVO[]>([])

const weekOptions = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 7 }
]

const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatPercent = (value?: number | null) => formatPercentText(value)
const clampPercent = (value?: number | null) => Math.max(0, Math.min(100, Number(value ?? 0)))

const statusLabel = (status: string) =>
  status === 'COMPLETED' ? '已完成' : status === 'PAUSED' ? '已暂停' : '进行中'
const statusTagType = (status: string) =>
  status === 'COMPLETED' ? 'success' : status === 'PAUSED' ? 'warning' : 'primary'
const frequencyLabel = (item: StockInvestPlanVO) => {
  if (item.frequency === 'ONCE') return '单次执行'
  if (item.frequency === 'WEEKLY') {
    const day = weekOptions.find((option) => option.value === item.dayOfWeek)?.label || '周一'
    return `每周${day}`
  }
  return `每月 ${item.dayOfMonth ?? 1} 日`
}

const activeCount = computed(() => plans.value.filter((item) => item.status === 'ACTIVE').length)
const completedCount = computed(() => plans.value.filter((item) => item.status === 'COMPLETED').length)
const dueCount = computed(() => plans.value.filter((item) => item.dueToday).length)

const formVisible = ref(false)
const selectedTrackId = ref<number | undefined>()
const form = reactive({
  id: undefined as number | undefined,
  trackId: null as number | null,
  stockId: null as number | null,
  code: '',
  name: '',
  planName: '',
  planType: 'DCA' as StockInvestPlanType,
  amount: 2000 as number | null,
  quantity: 100 as number | null,
  frequency: 'MONTHLY' as StockInvestPlanFrequency,
  dayOfWeek: 1,
  dayOfMonth: 1,
  beginDate: dayjs().format('YYYY-MM-DD'),
  endDate: undefined as string | undefined,
  totalPeriods: undefined as number | undefined,
  note: ''
})

const load = async () => {
  loading.value = true
  try {
    const [planList, trackList] = await Promise.all([
      InvestPlanStockApi.getList(),
      WorkspaceStockApi.getTrackList().catch(() => [] as StockTrackVO[])
    ])
    plans.value = planList
    tracks.value = trackList
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const openCreate = () => {
  selectedTrackId.value = undefined
  Object.assign(form, {
    id: undefined,
    trackId: null,
    stockId: null,
    code: '',
    name: '',
    planName: '',
    planType: 'DCA',
    amount: 2000,
    quantity: 100,
    frequency: 'MONTHLY',
    dayOfWeek: 1,
    dayOfMonth: 1,
    beginDate: dayjs().format('YYYY-MM-DD'),
    endDate: undefined,
    totalPeriods: undefined,
    note: ''
  })
  formVisible.value = true
}

const openEdit = (item: StockInvestPlanVO) => {
  selectedTrackId.value = item.trackId ?? undefined
  Object.assign(form, {
    id: item.id,
    trackId: item.trackId,
    stockId: item.stockId,
    code: item.code || '',
    name: item.name || '',
    planName: item.planName,
    planType: item.planType,
    amount: item.amount ?? 0,
    quantity: item.quantity ?? 0,
    frequency: item.frequency,
    dayOfWeek: item.dayOfWeek ?? 1,
    dayOfMonth: item.dayOfMonth ?? 1,
    beginDate: item.beginDate,
    endDate: item.endDate || undefined,
    totalPeriods: item.totalPeriods ?? undefined,
    note: item.note || ''
  })
  formVisible.value = true
}

const applyTrack = (trackId?: number) => {
  const track = tracks.value.find((item) => item.id === trackId)
  if (!track) {
    form.trackId = null
    form.stockId = null
    form.code = ''
    form.name = ''
    return
  }
  form.trackId = track.id
  form.stockId = track.stockId
  form.code = track.code || ''
  form.name = track.name || ''
  if (!form.planName) {
    form.planName = `${track.name || track.code || ''}定投计划`
  }
}

const submit = async () => {
  if (submitting.value) return
  if (!form.planName.trim()) {
    message.warning('请输入计划名称')
    return
  }
  if (form.planType === 'DCA' && (!form.amount || form.amount <= 0)) {
    message.warning('请输入大于 0 的每期金额')
    return
  }
  if (form.planType === 'BATCH' && (!form.quantity || form.quantity <= 0)) {
    message.warning('请输入大于 0 的每期数量')
    return
  }
  if (!form.beginDate) {
    message.warning('请选择开始日期')
    return
  }
  submitting.value = true
  try {
    const payload = {
      id: form.id,
      trackId: form.trackId,
      stockId: form.stockId,
      code: form.code || undefined,
      name: form.name || undefined,
      planName: form.planName.trim(),
      planType: form.planType,
      amount: form.planType === 'DCA' ? form.amount : undefined,
      quantity: form.planType === 'BATCH' ? form.quantity : undefined,
      frequency: form.frequency,
      dayOfWeek: form.frequency === 'WEEKLY' ? form.dayOfWeek : undefined,
      dayOfMonth: form.frequency === 'MONTHLY' ? form.dayOfMonth : undefined,
      beginDate: form.beginDate,
      endDate: form.endDate || undefined,
      totalPeriods: form.totalPeriods || undefined,
      note: form.note.trim() || undefined
    }
    if (form.id) {
      await InvestPlanStockApi.update(payload)
      message.success('计划已更新')
    } else {
      await InvestPlanStockApi.create(payload)
      message.success('计划已创建')
    }
    formVisible.value = false
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const handleExecute = async (item: StockInvestPlanVO) => {
  try {
    await message.confirm(`确认「${item.planName}」本期已执行吗？将记录本期进度并推进到下次执行日。`)
  } catch {
    return
  }
  try {
    await InvestPlanStockApi.execute(item.id)
    message.success('已标记本期执行')
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const handleToggle = async (item: StockInvestPlanVO) => {
  try {
    await InvestPlanStockApi.toggle(item.id, item.status !== 'ACTIVE')
    message.success(item.status === 'ACTIVE' ? '计划已暂停' : '计划已恢复')
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const handleDelete = async (item: StockInvestPlanVO) => {
  try {
    await message.confirm(`确定删除计划「${item.planName}」吗？`)
  } catch {
    return
  }
  try {
    await InvestPlanStockApi.delete(item.id)
    message.success('计划已删除')
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

onMounted(load)
</script>

<style scoped>
.plan-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.plan-card {
  display: flex;
  padding: 16px;
  flex-direction: column;
  gap: 12px;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--finance-border, var(--el-border-color-lighter));
  border-radius: 12px;
}

.plan-card.is-due {
  border-color: var(--el-color-danger-light-5);
  box-shadow: 0 0 0 1px var(--el-color-danger-light-7);
}

.plan-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.plan-name-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.plan-name-line strong {
  font-size: 16px;
}

.muted-text {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.plan-amount {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.plan-amount span {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.plan-amount strong {
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.plan-frequency {
  margin-left: auto;
}

.plan-progress__label {
  display: flex;
  margin-bottom: 6px;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.plan-progress__label strong {
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.plan-progress__meta {
  display: flex;
  flex-wrap: wrap;
  margin-top: 6px;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.plan-next {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.plan-next strong {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.plan-next .muted-text {
  display: inline;
  margin-top: 0;
}

.plan-note {
  margin: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  word-break: break-word;
}

.plan-card__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.plan-empty {
  grid-column: 1 / -1;
  padding: 40px 0;
  font-size: 13px;
  color: var(--el-text-color-placeholder);
  text-align: center;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 14px;
}

@media (max-width: 900px) {
  .plan-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
