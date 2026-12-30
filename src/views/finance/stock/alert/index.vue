<template>
  <div class="finance-stock-page alert-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="预警中心"
      eyebrow="PRICE & EVENT ALERTS"
      icon="ep:bell"
      subtitle="配置价格、涨跌幅、计划买点/止损/目标和跟踪到期预警；评估任务会生成未读预警记录。"
    >
      <template #meta>
        <el-tag type="danger" effect="plain">未读 {{ unreadCount }}</el-tag>
        <el-tag type="info" effect="plain">规则 {{ rules.length }} 条</el-tag>
        <el-tag type="success" effect="plain">已启用 {{ enabledRuleCount }} 条</el-tag>
      </template>
      <template #actions>
        <el-button
          v-hasPermi="['finance:stock-alert:update']"
          :loading="evaluating"
          @click="handleEvaluate"
        >
          <Icon icon="ep:refresh" class="mr-5px" />立即评估
        </el-button>
        <el-button
          v-hasPermi="['finance:stock-alert:update']"
          type="primary"
          @click="openCreate"
        >
          <Icon icon="ep:plus" class="mr-5px" />新建规则
        </el-button>
      </template>
    </StockPageHeader>

    <el-alert
      v-if="offlineSnapshotAt"
      type="warning"
      :closable="false"
      show-icon
      :title="`当前展示离线快照（保存于 ${formatTime(offlineSnapshotAt)}），联网后可刷新最新预警`"
    />

    <el-card shadow="never">
      <div class="finance-toolbar">
        <span class="finance-section-title">预警规则</span>
        <span class="finance-toolbar__spacer"></span>
        <el-button text :loading="loading" @click="reload">
          <Icon icon="ep:refresh" />刷新
        </el-button>
      </div>
      <div class="desktop-table">
        <el-table v-loading="loading" :data="rules" stripe empty-text="暂无预警规则">
          <el-table-column label="股票" min-width="180">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ruleTypeLabel" label="预警类型" min-width="150" />
          <el-table-column label="阈值" width="120" align="right">
            <template #default="{ row }">
              {{ row.thresholdValue == null ? '按计划/日期' : row.thresholdValue }}
            </template>
          </el-table-column>
          <el-table-column label="启用" width="90" align="center">
            <template #default="{ row }">
              <el-switch
                :model-value="row.enabled"
                :disabled="!canUpdate"
                @change="(value) => handleToggle(row, Boolean(value))"
              />
            </template>
          </el-table-column>
          <el-table-column prop="note" label="备注" min-width="160" show-overflow-tooltip />
          <el-table-column label="最近触发" min-width="150">
            <template #default="{ row }">{{ formatTime(row.lastTriggeredTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-loading="loading" class="mobile-card-list">
        <article v-for="row in rules" :key="row.id" class="mobile-card">
          <div class="mobile-card__head">
            <div>
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }} · {{ row.ruleTypeLabel }}</span>
            </div>
            <el-switch
              :model-value="row.enabled"
              :disabled="!canUpdate"
              @change="(value) => handleToggle(row, Boolean(value))"
            />
          </div>
          <div class="mobile-card__meta">
            <span>阈值：{{ row.thresholdValue == null ? '按计划/日期' : row.thresholdValue }}</span>
            <span>最近触发：{{ formatTime(row.lastTriggeredTime) }}</span>
            <span v-if="row.note">备注：{{ row.note }}</span>
          </div>
          <div class="mobile-card__actions">
            <el-button size="small" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" plain @click="handleDelete(row)">删除</el-button>
          </div>
        </article>
        <div v-if="!rules.length && !loading" class="mobile-empty">暂无预警规则</div>
      </div>
    </el-card>

    <el-card shadow="never">
      <div class="finance-toolbar">
        <span class="finance-section-title">触发记录</span>
        <el-select v-model="eventStatus" clearable placeholder="全部状态" class="status-filter">
          <el-option label="未读" value="UNREAD" />
          <el-option label="已读" value="READ" />
          <el-option label="已关闭" value="CLOSED" />
        </el-select>
        <span class="finance-toolbar__spacer"></span>
        <el-button
          v-hasPermi="['finance:stock-alert:update']"
          :disabled="unreadCount === 0"
          @click="handleMarkAllRead"
        >
          全部已读
        </el-button>
      </div>
      <div class="desktop-table">
        <el-table v-loading="eventLoading" :data="events" stripe empty-text="暂无预警记录">
          <el-table-column label="状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag
                size="small"
                effect="plain"
                :type="row.status === 'UNREAD' ? 'danger' : row.status === 'READ' ? 'info' : 'success'"
              >
                {{ eventStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="股票" min-width="150">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="标题" min-width="140" />
          <el-table-column prop="message" label="说明" min-width="280" show-overflow-tooltip />
          <el-table-column prop="triggerDate" label="触发日期" width="120" />
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'UNREAD'"
                link
                type="primary"
                @click="markRead(row)"
              >
                标记已读
              </el-button>
              <el-button
                v-if="row.status !== 'CLOSED'"
                link
                type="info"
                @click="closeEvent(row)"
              >
                关闭
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-loading="eventLoading" class="mobile-card-list">
        <article v-for="row in events" :key="row.id" class="mobile-card">
          <div class="mobile-card__head">
            <div>
              <strong>{{ row.title }}</strong>
              <span class="muted-text">{{ row.name || '--' }} {{ row.code || '--' }} · {{ row.triggerDate }}</span>
            </div>
            <el-tag
              size="small"
              effect="plain"
              :type="row.status === 'UNREAD' ? 'danger' : row.status === 'READ' ? 'info' : 'success'"
            >
              {{ eventStatusLabel(row.status) }}
            </el-tag>
          </div>
          <p class="mobile-card__message">{{ row.message }}</p>
          <div class="mobile-card__actions">
            <el-button v-if="row.status === 'UNREAD'" size="small" type="primary" @click="markRead(row)">标记已读</el-button>
            <el-button v-if="row.status !== 'CLOSED'" size="small" @click="closeEvent(row)">关闭</el-button>
          </div>
        </article>
        <div v-if="!events.length && !eventLoading" class="mobile-empty">暂无预警记录</div>
      </div>
    </el-card>

    <el-dialog v-model="ruleDialogVisible" title="预警规则" width="min(520px, calc(100vw - 24px))">
      <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
        <el-form-item label="跟踪股票" prop="trackId">
          <el-select v-model="form.trackId" filterable placeholder="选择股票" class="!w-full">
            <el-option
              v-for="track in tracks"
              :key="track.id"
              :label="`${track.name} · ${track.code}`"
              :value="track.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预警类型" prop="ruleType">
          <el-select v-model="form.ruleType" class="!w-full" @change="handleRuleTypeChange">
            <el-option
              v-for="item in ruleTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="currentRuleType?.requiresThreshold" :label="thresholdLabel" prop="thresholdValue">
          <el-input-number
            v-model="form.thresholdValue"
            :precision="4"
            :controls="false"
            class="!w-full"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.note" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitRule">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import {
  AlertStockApi,
  StockApi,
  type StockAlertEventVO,
  type StockAlertRuleSaveVO,
  type StockAlertRuleType,
  type StockAlertRuleVO,
  type StockTrackVO
} from '@/api/finance/stock'
import { checkPermi } from '@/utils/permission'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import StockPageHeader from '../components/StockPageHeader.vue'
import { formatDateTime } from '../utils/format'
import { readOfflineSnapshot, saveOfflineSnapshot } from '../composables/useOfflineSnapshot'

defineOptions({ name: 'FinanceStockAlert' })

interface RuleForm {
  id?: number
  trackId?: number
  ruleType: StockAlertRuleType
  thresholdValue?: number
  enabled: boolean
  note: string
}

const message = useMessage()
const canUpdate = checkPermi(['finance:stock-alert:update'])
const loading = ref(false)
const eventLoading = ref(false)
const offlineSnapshotAt = ref<number | null>(null)
const OFFLINE_KEY = 'alert'
const evaluating = ref(false)
const submitting = ref(false)
const rules = ref<StockAlertRuleVO[]>([])
const events = ref<StockAlertEventVO[]>([])
const tracks = ref<StockTrackVO[]>([])
const unreadCount = ref(0)
const eventStatus = ref<string>()
const ruleDialogVisible = ref(false)
const formRef = ref<FormInstance>()
const form = reactive<RuleForm>({
  ruleType: 'PRICE_ABOVE',
  enabled: true,
  note: ''
})

const ruleTypeOptions: Array<{
  label: string
  value: StockAlertRuleType
  requiresThreshold: boolean
  thresholdLabel?: string
}> = [
  { label: '价格突破（≥ 阈值）', value: 'PRICE_ABOVE', requiresThreshold: true, thresholdLabel: '目标价格' },
  { label: '价格跌破（≤ 阈值）', value: 'PRICE_BELOW', requiresThreshold: true, thresholdLabel: '预警价格' },
  { label: '涨幅超过阈值', value: 'CHANGE_ABOVE', requiresThreshold: true, thresholdLabel: '涨幅阈值（%）' },
  { label: '跌幅超过阈值', value: 'CHANGE_BELOW', requiresThreshold: true, thresholdLabel: '涨跌幅阈值（%，负值）' },
  { label: '进入计划买入区间', value: 'PLAN_BUY_RANGE', requiresThreshold: false },
  { label: '跌破计划止损', value: 'PLAN_STOP_LOSS', requiresThreshold: false },
  { label: '达到计划目标', value: 'PLAN_TARGET', requiresThreshold: false },
  { label: '跟踪周期到期', value: 'TRACKING_EXPIRY', requiresThreshold: false }
]

const currentRuleType = computed(() =>
  ruleTypeOptions.find((item) => item.value === form.ruleType)
)
const thresholdLabel = computed(() => currentRuleType.value?.thresholdLabel || '阈值')
const enabledRuleCount = computed(() => rules.value.filter((item) => item.enabled).length)
const formRules: FormRules<RuleForm> = {
  trackId: [{ required: true, message: '请选择跟踪股票', trigger: 'change' }],
  ruleType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  thresholdValue: [
    {
      validator: (_rule, value, callback) => {
        if (!currentRuleType.value?.requiresThreshold) return callback()
        if (value === undefined || value === null || value === '') {
          return callback(new Error('请填写阈值'))
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
}

const formatTime = (value?: string | number | null) => (value ? formatDateTime(value, 'YYYY-MM-DD HH:mm') : '--')
const eventStatusLabel = (status: string) =>
  status === 'UNREAD' ? '未读' : status === 'READ' ? '已读' : '已关闭'

const persistSnapshot = () => {
  saveOfflineSnapshot(OFFLINE_KEY, {
    rules: rules.value,
    events: events.value,
    unreadCount: unreadCount.value
  })
}

const applyOfflineSnapshot = () => {
  const snapshot = readOfflineSnapshot<{
    rules: StockAlertRuleVO[]
    events: StockAlertEventVO[]
    unreadCount: number
  }>(OFFLINE_KEY)
  if (!snapshot) return false
  rules.value = snapshot.data.rules || []
  events.value = snapshot.data.events || []
  unreadCount.value = snapshot.data.unreadCount || 0
  offlineSnapshotAt.value = snapshot.savedAt
  return true
}

const loadRules = async () => {
  loading.value = true
  try {
    rules.value = await AlertStockApi.getRuleList()
    offlineSnapshotAt.value = null
    persistSnapshot()
  } catch {
    applyOfflineSnapshot()
  } finally {
    loading.value = false
  }
}

const loadEvents = async () => {
  eventLoading.value = true
  try {
    const [list, count] = await Promise.all([
      AlertStockApi.getEventList({ status: eventStatus.value, limit: 100 }),
      AlertStockApi.getUnreadCount()
    ])
    events.value = list
    unreadCount.value = count
    offlineSnapshotAt.value = null
    persistSnapshot()
  } catch {
    applyOfflineSnapshot()
  } finally {
    eventLoading.value = false
  }
}

const reload = async () => {
  await Promise.all([loadRules(), loadEvents()])
}

const ensureTracks = async () => {
  if (tracks.value.length === 0) tracks.value = await StockApi.getTrackList()
}

const openCreate = async () => {
  await ensureTracks()
  Object.assign(form, {
    id: undefined,
    trackId: undefined,
    ruleType: 'PRICE_ABOVE',
    thresholdValue: undefined,
    enabled: true,
    note: ''
  })
  ruleDialogVisible.value = true
  await nextTick()
  formRef.value?.clearValidate()
}

const openEdit = async (row: StockAlertRuleVO) => {
  await ensureTracks()
  Object.assign(form, {
    id: row.id,
    trackId: row.trackId,
    ruleType: row.ruleType,
    thresholdValue: row.thresholdValue ?? undefined,
    enabled: row.enabled,
    note: row.note || ''
  })
  ruleDialogVisible.value = true
  await nextTick()
  formRef.value?.clearValidate()
}

const handleRuleTypeChange = () => {
  if (!currentRuleType.value?.requiresThreshold) form.thresholdValue = undefined
}

const submitRule = async () => {
  if (!(await formRef.value?.validate().catch(() => false))) return
  submitting.value = true
  try {
    const payload: StockAlertRuleSaveVO = {
      trackId: form.trackId!,
      ruleType: form.ruleType,
      thresholdValue: currentRuleType.value?.requiresThreshold ? form.thresholdValue : undefined,
      enabled: form.enabled,
      note: form.note.trim() || undefined
    }
    if (form.id) {
      await AlertStockApi.updateRule({ id: form.id, ...payload })
      message.success('预警规则已更新')
    } else {
      await AlertStockApi.createRule(payload)
      message.success('预警规则已创建')
    }
    ruleDialogVisible.value = false
    await reload()
  } finally {
    submitting.value = false
  }
}

const handleToggle = async (row: StockAlertRuleVO, enabled: boolean) => {
  await AlertStockApi.toggleRule(row.id, enabled)
  row.enabled = enabled
  message.success(enabled ? '规则已启用' : '规则已停用')
}

const handleDelete = async (row: StockAlertRuleVO) => {
  await message.delConfirm(`确定删除 ${row.name || row.code || '该股票'} 的预警规则吗？`)
  await AlertStockApi.deleteRule(row.id)
  message.success('预警规则已删除')
  await reload()
}

const handleEvaluate = async () => {
  evaluating.value = true
  try {
    const count = await AlertStockApi.evaluate()
    message.success(`评估完成，新增 ${count} 条预警`)
    await loadEvents()
  } finally {
    evaluating.value = false
  }
}

const markRead = async (row: StockAlertEventVO) => {
  await AlertStockApi.markEventRead(row.id)
  await loadEvents()
}

const closeEvent = async (row: StockAlertEventVO) => {
  await AlertStockApi.closeEvent(row.id)
  await loadEvents()
}

const handleMarkAllRead = async () => {
  await AlertStockApi.markAllEventsRead()
  message.success('已全部标记为已读')
  await loadEvents()
}

watch(eventStatus, loadEvents)
onMounted(reload)
</script>

<style scoped>
.alert-page {
  padding-bottom: 24px;
}

.muted-text {
  margin-left: 6px;
  font-size: 12px;
  color: var(--finance-text-secondary);
}

.status-filter {
  width: 140px;
}

.finance-section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.mobile-card-list {
  display: none;
}

.mobile-card {
  padding: 12px;
  margin-bottom: 10px;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.mobile-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.mobile-card__head strong {
  display: block;
  font-size: 14px;
}

.mobile-card__meta {
  display: flex;
  margin-top: 8px;
  flex-direction: column;
  gap: 3px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.mobile-card__message {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.6;
  word-break: break-word;
}

.mobile-card__actions {
  display: flex;
  margin-top: 10px;
  justify-content: flex-end;
  gap: 8px;
}

.mobile-empty {
  padding: 24px 0;
  font-size: 13px;
  color: var(--el-text-color-placeholder);
  text-align: center;
}

@media (max-width: 720px) {
  .desktop-table {
    display: none;
  }

  .mobile-card-list {
    display: block;
  }
}
</style>
