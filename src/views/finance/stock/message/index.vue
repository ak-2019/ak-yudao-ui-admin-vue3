<template>
  <div class="finance-stock-page message-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="消息中心"
      eyebrow="MESSAGE CENTER"
      icon="ep:bell-filled"
      subtitle="聚合行情同步失败、预警触发、AI 报告与复盘简报等事件，支持未读计数、已读标记和按类型筛选。"
    >
      <template #meta>
        <el-tag type="danger" effect="plain">未读 {{ unreadCount }}</el-tag>
        <el-tag type="info" effect="plain">共 {{ total }} 条</el-tag>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="loadAll">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
        <el-button @click="openPreference">
          <Icon icon="ep:setting" class="mr-5px" />通知设置
        </el-button>
        <el-button @click="openSendLogs">
          <Icon icon="ep:promotion" class="mr-5px" />发送记录
        </el-button>
        <el-button
          v-hasPermi="['finance:stock-message:update']"
          :disabled="unreadCount === 0"
          @click="handleMarkAllRead"
        >
          <Icon icon="ep:check" class="mr-5px" />全部已读
        </el-button>
      </template>
    </StockPageHeader>

    <el-alert
      v-if="offlineSnapshotAt"
      type="warning"
      :closable="false"
      show-icon
      :title="`当前展示离线快照（保存于 ${formatTime(offlineSnapshotAt)}），联网后可刷新最新消息`"
    />

    <el-card shadow="never">
      <div class="finance-toolbar message-toolbar">
        <el-select v-model="query.messageType" clearable placeholder="全部消息类型" class="message-filter">
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-select v-model="readStatus" class="message-filter">
          <el-option label="全部状态" value="ALL" />
          <el-option label="仅未读" value="UNREAD" />
          <el-option label="仅已读" value="READ" />
        </el-select>
        <span class="finance-toolbar__spacer"></span>
        <span class="muted-text">点击消息可标记已读并跳转相关页面</span>
      </div>

      <div v-loading="loading" class="message-list">
        <div v-if="!messages.length && !loading" class="message-empty">
          <Icon icon="ep:bell" />
          <span>暂无消息</span>
        </div>
        <article
          v-for="item in messages"
          :key="item.id"
          class="message-item"
          :class="{ 'is-unread': !item.readFlag }"
          @click="handleOpen(item)"
        >
          <span class="message-item__dot" :class="`is-${(item.severity || 'INFO').toLowerCase()}`"></span>
          <div class="message-item__body">
            <div class="message-item__head">
              <el-tag size="small" effect="plain">{{ item.messageTypeLabel }}</el-tag>
              <strong>{{ item.title }}</strong>
              <span class="message-item__time">{{ formatTime(item.createTime) }}</span>
            </div>
            <p>{{ item.content }}</p>
          </div>
          <div class="message-item__actions">
            <el-button
              v-if="!item.readFlag"
              v-hasPermi="['finance:stock-message:update']"
              link
              type="primary"
              @click.stop="handleMarkRead(item)"
            >
              标记已读
            </el-button>
            <el-button v-if="item.link" link type="primary" @click.stop="handleOpen(item)">
              查看
            </el-button>
          </div>
        </article>
      </div>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.pageNo"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="loadMessages"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="preferenceVisible" title="通知设置" width="min(620px, calc(100vw - 24px))">
      <el-form label-position="top">
        <div class="preference-section-title">站内消息类型</div>
        <div class="preference-grid">
          <el-form-item label="预警触发">
            <el-switch v-model="preferenceForm.alertEnabled" />
          </el-form-item>
          <el-form-item label="行情同步失败">
            <el-switch v-model="preferenceForm.syncFailedEnabled" />
          </el-form-item>
          <el-form-item label="复盘简报">
            <el-switch v-model="preferenceForm.briefingEnabled" />
          </el-form-item>
          <el-form-item label="AI 报告">
            <el-switch v-model="preferenceForm.aiReportEnabled" />
          </el-form-item>
        </div>
        <div class="preference-section-title">站外推送渠道</div>
        <el-alert
          v-if="!preferenceForm.emailEnabled && !preferenceForm.wecomEnabled"
          type="info"
          :closable="false"
          show-icon
          class="preference-alert"
          title="未开启任何站外渠道，消息只会出现在站内消息中心"
        />
        <el-form-item label="邮件通知">
          <el-switch v-model="preferenceForm.emailEnabled" />
          <el-input
            v-model="preferenceForm.email"
            class="preference-input"
            :disabled="!preferenceForm.emailEnabled"
            placeholder="接收邮箱，例如 name@example.com"
            maxlength="128"
          />
          <span v-if="preferenceForm.emailEnabled" class="muted-text preference-hint">
            需填写有效邮箱，并确保服务端已配置发件邮箱，否则发送记录会显示失败
          </span>
        </el-form-item>
        <el-form-item label="企业微信机器人">
          <el-switch v-model="preferenceForm.wecomEnabled" />
          <el-input
            v-model="preferenceForm.wecomWebhook"
            class="preference-input"
            :disabled="!preferenceForm.wecomEnabled"
            placeholder="企业微信群机器人 Webhook 地址"
            maxlength="500"
          />
          <span v-if="preferenceForm.wecomEnabled" class="muted-text preference-hint">
            在群聊中添加机器人后复制 Webhook 地址，需以 https:// 开头
          </span>
        </el-form-item>
        <div class="preference-grid">
          <el-form-item label="免打扰开始">
            <el-time-picker
              v-model="preferenceForm.quietStart"
              value-format="HH:mm"
              format="HH:mm"
              clearable
              placeholder="例如 22:00"
              class="!w-full"
            />
          </el-form-item>
          <el-form-item label="免打扰结束">
            <el-time-picker
              v-model="preferenceForm.quietEnd"
              value-format="HH:mm"
              format="HH:mm"
              clearable
              placeholder="例如 08:00"
              class="!w-full"
            />
          </el-form-item>
        </div>
        <el-form-item label="每日摘要">
          <el-switch v-model="preferenceForm.dailyDigestEnabled" />
          <span class="muted-text preference-hint">每天 9 点有未读消息时汇总发送一条摘要</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="preferenceVisible = false">取消</el-button>
        <el-button type="primary" :loading="preferenceSaving" @click="savePreference">保存设置</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="sendLogVisible" title="站外发送记录" width="min(760px, calc(100vw - 24px))">
      <el-table v-loading="sendLogLoading" :data="sendLogs" size="small" border empty-text="暂无发送记录">
        <el-table-column label="时间" width="150">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="渠道" width="90">
          <template #default="{ row }">{{ row.channel === 'email' ? '邮件' : row.channel === 'wecom' ? '企微' : row.channel }}</template>
        </el-table-column>
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.status === 'SUCCESS' ? 'success' : row.status === 'SKIPPED' ? 'info' : 'danger'">
              {{ row.status === 'SUCCESS' ? '成功' : row.status === 'SKIPPED' ? '跳过' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="目标" min-width="150" show-overflow-tooltip />
        <el-table-column prop="errorMessage" label="说明" min-width="160" show-overflow-tooltip />
        <el-table-column prop="retryCount" label="重试" width="70" align="right" />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="row.status === 'SUCCESS'" @click="retryLog(row)">重试</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="sendLogQuery.pageNo"
          v-model:page-size="sendLogQuery.pageSize"
          :total="sendLogTotal"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="loadSendLogs"
          @size-change="loadSendLogs"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { MessageStockApi } from '@/api/finance/stock'
import type {
  StockMessagePageParams,
  StockMessagePreferenceVO,
  StockMessageSendLogPageParams,
  StockMessageSendLogVO,
  StockMessageVO
} from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import { readOfflineSnapshot, saveOfflineSnapshot } from '../composables/useOfflineSnapshot'

defineOptions({ name: 'FinanceStockMessage' })

const router = useRouter()
const message = useMessage()

const loading = ref(false)
const messages = ref<StockMessageVO[]>([])
const total = ref(0)
const unreadCount = ref(0)
const readStatus = ref<'ALL' | 'UNREAD' | 'READ'>('ALL')
const offlineSnapshotAt = ref<number | null>(null)
const OFFLINE_KEY = 'message'
const persistSnapshot = () => {
  saveOfflineSnapshot(OFFLINE_KEY, {
    messages: messages.value,
    total: total.value,
    unreadCount: unreadCount.value
  })
}

const query = reactive<StockMessagePageParams>({
  pageNo: 1,
  pageSize: 20,
  messageType: undefined,
  readFlag: undefined
})

const typeOptions = [
  { label: '行情同步失败', value: 'MARKET_SYNC_FAILED' },
  { label: '预警触发', value: 'ALERT_TRIGGERED' },
  { label: '复盘简报', value: 'BRIEFING_READY' },
  { label: 'AI 报告完成', value: 'AI_REPORT_READY' },
  { label: 'AI 报告失败', value: 'AI_REPORT_FAILED' },
  { label: '共享访问', value: 'SHARE_ACCESS' },
  { label: '系统通知', value: 'SYSTEM' }
]

const preferenceVisible = ref(false)
const preferenceSaving = ref(false)
const preferenceForm = reactive<StockMessagePreferenceVO>({
  emailEnabled: false,
  wecomEnabled: false,
  email: '',
  wecomWebhook: '',
  alertEnabled: true,
  syncFailedEnabled: true,
  briefingEnabled: true,
  aiReportEnabled: true,
  dailyDigestEnabled: false,
  quietStart: null,
  quietEnd: null
})

const sendLogVisible = ref(false)
const sendLogLoading = ref(false)
const sendLogs = ref<StockMessageSendLogVO[]>([])
const sendLogTotal = ref(0)
const sendLogQuery = reactive<StockMessageSendLogPageParams>({ pageNo: 1, pageSize: 20 })

const openPreference = async () => {
  preferenceVisible.value = true
  try {
    const data = await MessageStockApi.getPreference()
    Object.assign(preferenceForm, {
      ...data,
      email: data.email || '',
      wecomWebhook: data.wecomWebhook || ''
    })
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const savePreference = async () => {
  if (preferenceSaving.value) return
  if (preferenceForm.emailEnabled) {
    const email = (preferenceForm.email || '').trim()
    if (!email) {
      message.warning('已开启邮件通知，请填写接收邮箱')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.warning('接收邮箱格式不正确')
      return
    }
  }
  if (preferenceForm.wecomEnabled) {
    const webhook = (preferenceForm.wecomWebhook || '').trim()
    if (!webhook) {
      message.warning('已开启企业微信通知，请填写机器人 Webhook 地址')
      return
    }
    if (!/^https?:\/\//i.test(webhook)) {
      message.warning('企业微信 Webhook 需以 http:// 或 https:// 开头')
      return
    }
  }
  if (!!preferenceForm.quietStart !== !!preferenceForm.quietEnd) {
    message.warning('免打扰开始与结束时间需同时填写或同时清空')
    return
  }
  preferenceSaving.value = true
  try {
    await MessageStockApi.updatePreference({
      ...preferenceForm,
      email: preferenceForm.email?.trim() || null,
      wecomWebhook: preferenceForm.wecomWebhook?.trim() || null,
      quietStart: preferenceForm.quietStart || null,
      quietEnd: preferenceForm.quietEnd || null
    })
    message.success('通知设置已保存')
    preferenceVisible.value = false
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    preferenceSaving.value = false
  }
}

const loadSendLogs = async () => {
  sendLogLoading.value = true
  try {
    const page = await MessageStockApi.getSendLogPage({ ...sendLogQuery })
    sendLogs.value = page.list
    sendLogTotal.value = page.total
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    sendLogLoading.value = false
  }
}

const openSendLogs = () => {
  sendLogVisible.value = true
  sendLogQuery.pageNo = 1
  loadSendLogs()
}

const retryLog = async (row: StockMessageSendLogVO) => {
  try {
    await MessageStockApi.retrySendLog(row.id)
    message.success('已重新尝试发送')
    await loadSendLogs()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const formatTime = (value?: string | number | null) => {
  if (!value) return '--'
  const date = new Date(typeof value === 'number' ? value : String(value).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('zh-CN', { hour12: false })
}

const buildParams = (): StockMessagePageParams => ({
  pageNo: query.pageNo,
  pageSize: query.pageSize,
  messageType: query.messageType || undefined,
  readFlag: readStatus.value === 'ALL' ? undefined : readStatus.value === 'READ'
})

const loadMessages = async () => {
  loading.value = true
  try {
    const page = await MessageStockApi.getPage(buildParams())
    messages.value = page.list
    total.value = page.total
    offlineSnapshotAt.value = null
    persistSnapshot()
  } catch {
    const snapshot = readOfflineSnapshot<{
      messages: StockMessageVO[]
      total: number
      unreadCount: number
    }>(OFFLINE_KEY)
    if (snapshot) {
      messages.value = snapshot.data.messages || []
      total.value = snapshot.data.total || 0
      unreadCount.value = snapshot.data.unreadCount || 0
      offlineSnapshotAt.value = snapshot.savedAt
    }
  } finally {
    loading.value = false
  }
}

const loadUnread = async () => {
  try {
    unreadCount.value = Number((await MessageStockApi.getUnreadCount()) || 0)
  } catch {
    unreadCount.value = 0
  }
  window.dispatchEvent(new Event('stock-message-read'))
}

const loadAll = async () => {
  await Promise.all([loadMessages(), loadUnread()])
  if (!offlineSnapshotAt.value) persistSnapshot()
}

const handleSizeChange = () => {
  query.pageNo = 1
  loadMessages()
}

const handleMarkRead = async (item: StockMessageVO) => {
  if (item.readFlag) return
  try {
    await MessageStockApi.markRead(item.id)
    item.readFlag = true
    await loadUnread()
    if (readStatus.value === 'UNREAD') await loadMessages()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const handleOpen = async (item: StockMessageVO) => {
  if (!item.readFlag) await handleMarkRead(item)
  if (item.link) {
    router.push(item.link).catch(() => {
      message.warning('该消息关联页面暂不可访问')
    })
  }
}

const handleMarkAllRead = async () => {
  try {
    await MessageStockApi.markAllRead()
    message.success('已全部标记为已读')
    await loadAll()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

watch(
  () => [query.messageType, readStatus.value],
  () => {
    query.pageNo = 1
    loadMessages()
  }
)

onMounted(loadAll)
</script>

<style scoped>
.message-toolbar {
  flex-wrap: wrap;
  gap: 8px;
}

.preference-section-title {
  margin: 6px 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.preference-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.preference-input {
  margin-top: 8px;
}

.preference-hint {
  margin-left: 10px;
}

.preference-alert {
  margin-bottom: 10px;
}

.message-filter {
  width: 160px;
}

.muted-text {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.message-list {
  display: flex;
  min-height: 120px;
  flex-direction: column;
  gap: 10px;
}

.message-empty {
  display: flex;
  min-height: 140px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 22px;
  color: var(--el-text-color-placeholder);
}

.message-empty span {
  font-size: 13px;
}

.message-item {
  display: flex;
  padding: 12px 14px;
  cursor: pointer;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  align-items: flex-start;
  gap: 12px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.message-item:hover {
  border-color: var(--el-color-primary-light-5);
  box-shadow: 0 4px 14px rgb(15 23 42 / 6%);
}

.message-item.is-unread {
  background: color-mix(in srgb, var(--el-color-primary) 4%, var(--el-bg-color));
  border-color: var(--el-color-primary-light-7);
}

.message-item__dot {
  width: 9px;
  height: 9px;
  margin-top: 7px;
  background: var(--el-color-info);
  border-radius: 50%;
  flex: 0 0 9px;
}

.message-item__dot.is-warning {
  background: var(--el-color-warning);
}

.message-item__dot.is-error {
  background: var(--el-color-danger);
}

.message-item__dot.is-success {
  background: var(--el-color-success);
}

.message-item__dot.is-info {
  background: var(--el-color-primary);
}

.message-item__body {
  min-width: 0;
  flex: 1;
}

.message-item__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.message-item__head strong {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.message-item.is-unread .message-item__head strong {
  font-weight: 700;
}

.message-item__time {
  margin-left: auto;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.message-item__body p {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-regular);
  word-break: break-word;
}

.message-item__actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
}

.pagination-wrap {
  display: flex;
  margin-top: 14px;
  justify-content: flex-end;
}

@media (width <= 720px) {
  .message-filter {
    width: 100%;
  }

  .message-item {
    flex-wrap: wrap;
  }

  .message-item__actions {
    width: 100%;
    justify-content: flex-end;
  }

  .message-item__time {
    margin-left: 0;
    width: 100%;
  }
}
</style>
