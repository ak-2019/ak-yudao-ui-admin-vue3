<template>
  <div class="finance-stock-page account-goal-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="投资账户"
      eyebrow="INVESTMENT ACCOUNTS"
      subtitle="管理真实与模拟投资账户档案，记录账户资产快照并跟踪目标收益率完成进度。"
      icon="ep:wallet"
    >
      <template #meta>
        <el-tag type="info" effect="plain">账户 {{ accounts.length }} 个</el-tag>
        <el-tag v-if="achievedCount" type="success" effect="plain">已达成 {{ achievedCount }} 个</el-tag>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
        <el-button v-hasPermi="['finance:stock-investment-account:create']" type="primary" @click="openCreate">
          <Icon icon="ep:plus" class="mr-5px" />新建账户
        </el-button>
      </template>
    </StockPageHeader>

    <div v-loading="loading" class="account-grid">
      <article v-for="item in accounts" :key="item.id" class="account-card">
        <header class="account-card__head">
          <div>
            <div class="account-name-line">
              <strong>{{ item.name }}</strong>
              <el-tag v-if="item.defaultFlag" size="small" effect="plain" type="primary">默认</el-tag>
              <el-tag size="small" effect="plain" :type="item.accountType === 'SIMULATED' ? 'info' : 'success'">
                {{ item.accountType === 'SIMULATED' ? '模拟' : '真实' }}
              </el-tag>
            </div>
            <span class="muted-text">
              {{ item.riskPreference || '未设置风险偏好' }} · 基准 {{ item.benchmark || '--' }}
            </span>
          </div>
          <el-tag :type="goalTagType(item.goalStatus)" effect="plain">{{ goalLabel(item.goalStatus) }}</el-tag>
        </header>

        <div class="account-progress">
          <div class="account-progress__label">
            <span>目标进度</span>
            <strong>{{ item.progressRate == null ? '--' : `${item.progressRate}%` }}</strong>
          </div>
          <el-progress
            :percentage="clampPercent(item.progressRate)"
            :status="item.goalStatus === 'ACHIEVED' ? 'success' : item.goalStatus === 'EXPIRED' ? 'exception' : undefined"
            :stroke-width="10"
            :show-text="false"
          />
          <div class="account-progress__meta">
            <span>初始 {{ formatAmount(item.initialAsset) }}</span>
            <span>目标 {{ formatAmount(item.targetAsset) }}（{{ formatPercent(item.targetReturnRate) }}）</span>
          </div>
        </div>

        <div class="account-metrics">
          <div>
            <span>当前资产</span>
            <strong>{{ formatAmount(item.currentAsset) }}</strong>
          </div>
          <div>
            <span>当前收益率</span>
            <strong :class="changeClass(item.currentReturnRate)">{{ formatPercent(item.currentReturnRate, true) }}</strong>
          </div>
          <div>
            <span>目标日期</span>
            <strong>{{ item.targetDate || '--' }}</strong>
            <small v-if="item.daysRemaining != null">
              {{ item.daysRemaining >= 0 ? `剩余 ${item.daysRemaining} 天` : `已超期 ${-item.daysRemaining} 天` }}
            </small>
          </div>
        </div>

        <p v-if="item.remark" class="account-remark">{{ item.remark }}</p>

        <footer class="account-card__actions">
          <el-button size="small" v-hasPermi="['finance:stock-investment-account:create']" type="primary" plain @click="openValue(item)">
            记录资产
          </el-button>
          <el-button size="small" @click="openHistory(item)">资产记录</el-button>
          <el-button size="small" type="primary" plain @click="openRebalance(item)">目标与再平衡</el-button>
          <el-button
            size="small"
            :loading="importingId === item.id"
            v-hasPermi="['finance:stock-investment-account:create']"
            @click="handleImportSnapshot(item)"
          >
            导入持仓快照
          </el-button>
          <el-button size="small" v-hasPermi="['finance:stock-investment-account:create']" @click="openEdit(item)">编辑</el-button>
          <el-button
            v-if="!item.defaultFlag"
            size="small"
            type="danger"
            plain
            v-hasPermi="['finance:stock-investment-account:create']"
            @click="handleDelete(item)"
          >
            删除
          </el-button>
        </footer>
      </article>
      <div v-if="!accounts.length && !loading" class="account-empty">暂无投资账户，点击右上角新建</div>
    </div>

    <el-dialog v-model="formVisible" :title="form.id ? '编辑投资账户' : '新建投资账户'" width="min(560px, calc(100vw - 24px))">
      <el-form label-position="top">
        <el-form-item label="账户名称" required>
          <el-input v-model="form.name" maxlength="60" show-word-limit placeholder="例如：主账户 / 模拟打新账户" />
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="账户类型">
            <el-select v-model="form.accountType" class="!w-full">
              <el-option label="真实账户" value="REAL" />
              <el-option label="模拟账户" value="SIMULATED" />
            </el-select>
          </el-form-item>
          <el-form-item label="初始资产">
            <el-input-number v-model="form.initialAsset" :min="0" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
          <el-form-item label="目标收益率（%）">
            <el-input-number v-model="form.targetReturnRate" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
          <el-form-item label="目标日期">
            <el-date-picker v-model="form.targetDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
          <el-form-item label="风险偏好">
            <el-select v-model="form.riskPreference" clearable class="!w-full" placeholder="选择或输入">
              <el-option label="保守" value="保守" />
              <el-option label="稳健" value="稳健" />
              <el-option label="进取" value="进取" />
            </el-select>
          </el-form-item>
          <el-form-item label="业绩基准">
            <el-input v-model="form.benchmark" maxlength="64" placeholder="例如：沪深300" />
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitAccount">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="valueVisible" :title="`记录账户资产 · ${valueTarget?.name || ''}`" width="min(440px, calc(100vw - 24px))">
      <el-form label-position="top">
        <el-form-item label="记录日期" required>
          <el-date-picker v-model="valueForm.valueDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
        </el-form-item>
        <el-form-item label="账户资产" required>
          <el-input-number v-model="valueForm.totalAsset" :min="0" :precision="2" :controls="false" class="!w-full" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="valueForm.note" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="valueVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitValue">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="historyVisible" :title="`资产记录 · ${historyTarget?.name || ''}`" size="min(520px, 100vw)">
      <el-table :data="historyValues" border size="small" empty-text="暂无资产记录">
        <el-table-column prop="valueDate" label="日期" width="110" />
        <el-table-column label="账户资产" width="130" align="right">
          <template #default="{ row }">{{ formatAmount(row.totalAsset) }}</template>
        </el-table-column>
        <el-table-column prop="note" label="备注" min-width="160" show-overflow-tooltip />
      </el-table>
    </el-drawer>

    <StockRebalanceDrawer ref="rebalanceDrawerRef" />
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import {
  InvestmentAccountStockApi,
  type StockInvestmentAccountSaveVO,
  type StockInvestmentAccountVO,
  type StockInvestmentAccountValueVO
} from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import StockRebalanceDrawer from './components/StockRebalanceDrawer.vue'
import {
  changeClass as changeClassValue,
  formatNumber,
  formatPercent as formatPercentText
} from '../utils/format'

defineOptions({ name: 'FinanceStockInvestmentAccount' })

const message = useMessage()
const loading = ref(false)
const submitting = ref(false)
const importingId = ref<number | null>(null)
const accounts = ref<StockInvestmentAccountVO[]>([])

const formVisible = ref(false)
const form = reactive<StockInvestmentAccountSaveVO>({
  name: '',
  accountType: 'REAL',
  initialAsset: 0,
  targetReturnRate: 15,
  targetDate: undefined,
  riskPreference: '',
  benchmark: '',
  remark: ''
})

const valueVisible = ref(false)
const valueTarget = ref<StockInvestmentAccountVO>()
const valueForm = reactive({ valueDate: dayjs().format('YYYY-MM-DD'), totalAsset: 0, note: '' })

const historyVisible = ref(false)
const historyTarget = ref<StockInvestmentAccountVO>()
const historyValues = ref<StockInvestmentAccountValueVO[]>([])
const rebalanceDrawerRef = ref<InstanceType<typeof StockRebalanceDrawer>>()

const openRebalance = (item: StockInvestmentAccountVO) => {
  rebalanceDrawerRef.value?.open(item)
}

const achievedCount = computed(() => accounts.value.filter((item) => item.goalStatus === 'ACHIEVED').length)

const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPercent = (value?: number | null, sign = false) => formatPercentText(value, { sign })
const changeClass = (value?: number | null) => changeClassValue(value, 'profit')
const clampPercent = (value?: number | null) =>
  Math.max(0, Math.min(100, Number(value ?? 0)))
const goalLabel = (status: string) =>
  status === 'ACHIEVED' ? '已达成' : status === 'AT_RISK' ? '需关注' : status === 'EXPIRED' ? '已超期' : '进行中'
const goalTagType = (status: string) =>
  status === 'ACHIEVED' ? 'success' : status === 'AT_RISK' ? 'warning' : status === 'EXPIRED' ? 'danger' : 'info'

const load = async () => {
  loading.value = true
  try {
    accounts.value = await InvestmentAccountStockApi.getList()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const openCreate = () => {
  Object.assign(form, {
    id: undefined,
    name: '',
    accountType: 'REAL',
    initialAsset: 0,
    targetReturnRate: 15,
    targetDate: dayjs().endOf('year').format('YYYY-MM-DD'),
    riskPreference: '',
    benchmark: '',
    remark: ''
  })
  formVisible.value = true
}

const openEdit = (item: StockInvestmentAccountVO) => {
  Object.assign(form, {
    id: item.id,
    name: item.name,
    accountType: item.accountType,
    initialAsset: item.initialAsset,
    targetReturnRate: item.targetReturnRate,
    targetDate: item.targetDate || undefined,
    riskPreference: item.riskPreference || '',
    benchmark: item.benchmark || '',
    remark: item.remark || ''
  })
  formVisible.value = true
}

const submitAccount = async () => {
  if (submitting.value) return
  if (!form.name.trim()) {
    message.warning('请输入账户名称')
    return
  }
  submitting.value = true
  try {
    const payload: StockInvestmentAccountSaveVO = {
      ...form,
      id: form.id,
      name: form.name.trim(),
      riskPreference: form.riskPreference?.trim(),
      benchmark: form.benchmark?.trim(),
      remark: form.remark?.trim()
    }
    if (form.id) {
      await InvestmentAccountStockApi.update(payload)
      message.success('投资账户已更新')
    } else {
      await InvestmentAccountStockApi.create(payload)
      message.success('投资账户已创建')
    }
    formVisible.value = false
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (item: StockInvestmentAccountVO) => {
  try {
    await message.confirm(`确定删除投资账户「${item.name}」及其资产记录吗？`)
  } catch {
    return
  }
  try {
    await InvestmentAccountStockApi.delete(item.id)
    message.success('投资账户已删除')
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const openValue = (item: StockInvestmentAccountVO) => {
  valueTarget.value = item
  valueForm.valueDate = dayjs().format('YYYY-MM-DD')
  valueForm.totalAsset = item.currentAsset
  valueForm.note = ''
  valueVisible.value = true
}

const submitValue = async () => {
  if (!valueTarget.value || submitting.value) return
  submitting.value = true
  try {
    await InvestmentAccountStockApi.saveValue({
      accountId: valueTarget.value.id,
      valueDate: valueForm.valueDate,
      totalAsset: valueForm.totalAsset,
      note: valueForm.note.trim() || undefined
    })
    message.success('账户资产已记录')
    valueVisible.value = false
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const handleImportSnapshot = async (item: StockInvestmentAccountVO) => {
  if (importingId.value != null) return
  importingId.value = item.id
  try {
    const count = await InvestmentAccountStockApi.importFromSnapshot(item.id)
    if (count > 0) {
      message.success(`已从持仓资产快照导入 ${count} 条资产记录`)
    } else {
      message.info('暂无持仓资产快照可导入')
    }
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    importingId.value = null
  }
}

const openHistory = async (item: StockInvestmentAccountVO) => {
  historyTarget.value = item
  historyValues.value = []
  historyVisible.value = true
  try {
    historyValues.value = await InvestmentAccountStockApi.getValueList(item.id)
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

onMounted(load)
</script>

<style scoped>
.account-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.account-card {
  display: flex;
  padding: 16px;
  flex-direction: column;
  gap: 12px;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--finance-border, var(--el-border-color-lighter));
  border-radius: 12px;
}

.account-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.account-name-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.account-name-line strong {
  font-size: 16px;
}

.muted-text {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.account-progress__label {
  display: flex;
  margin-bottom: 6px;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.account-progress__label strong {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.account-progress__meta {
  display: flex;
  margin-top: 6px;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.account-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.account-metrics > div {
  padding: 8px 10px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.account-metrics span {
  display: block;
  margin-bottom: 3px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.account-metrics strong {
  display: block;
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}

.account-metrics small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.account-remark {
  margin: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  word-break: break-word;
}

.account-card__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.account-empty {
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
  .account-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .form-grid,
  .account-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
