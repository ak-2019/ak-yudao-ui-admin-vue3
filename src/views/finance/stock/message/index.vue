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
        <el-button
          v-hasPermi="['finance:stock-message:update']"
          :disabled="unreadCount === 0"
          @click="handleMarkAllRead"
        >
          <Icon icon="ep:check" class="mr-5px" />全部已读
        </el-button>
      </template>
    </StockPageHeader>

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
  </div>
</template>

<script setup lang="ts">
import { MessageStockApi } from '@/api/finance/stock'
import type { StockMessagePageParams, StockMessageVO } from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'

defineOptions({ name: 'FinanceStockMessage' })

const router = useRouter()
const message = useMessage()

const loading = ref(false)
const messages = ref<StockMessageVO[]>([])
const total = ref(0)
const unreadCount = ref(0)
const readStatus = ref<'ALL' | 'UNREAD' | 'READ'>('ALL')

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

const formatTime = (value?: string | null) => {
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
  } catch {
    // 请求错误由 Axios 全局拦截器提示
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
