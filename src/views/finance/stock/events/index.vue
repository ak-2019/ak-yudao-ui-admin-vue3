<template>
  <div class="finance-stock-page events-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="事件日历"
      eyebrow="EVENT CALENDAR"
      icon="ep:calendar"
      subtitle="集中管理跟踪股票的财报披露、分红除权、限售解禁与股东大会日期，到期前自动发送提醒。"
    >
      <template #meta>
        <el-tag type="info" effect="plain">共 {{ events.length }} 个事件</el-tag>
        <el-tag v-if="todayCount" type="danger" effect="plain">今日 {{ todayCount }} 个</el-tag>
        <el-tag v-if="weekCount" type="warning" effect="plain">未来 7 天 {{ weekCount }} 个</el-tag>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="load">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
        <el-button v-hasPermi="['finance:stock-event:update']" @click="openImport">
          <Icon icon="ep:upload" class="mr-5px" />导入事件
        </el-button>
        <el-button v-hasPermi="['finance:stock-event:update']" type="primary" @click="openCreate">
          <Icon icon="ep:plus" class="mr-5px" />新增事件
        </el-button>
      </template>
    </StockPageHeader>

    <el-card shadow="never">
      <template #header>
        <div class="events-toolbar">
          <div class="toolbar-filters">
            <el-select v-model="filterType" size="small" clearable placeholder="全部类型" class="type-select">
              <el-option v-for="item in eventTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-input v-model="keyword" size="small" clearable placeholder="搜索标题 / 股票 / 备注" class="keyword-input" />
            <el-switch v-model="onlyFuture" active-text="列表仅看未来" size="small" />
          </div>
          <span class="muted-text">日历格显示筛选后的事件，最多展示 2 条</span>
        </div>
      </template>
      <div class="calendar-scroll">
      <el-calendar v-model="calendarDate">
        <template #date-cell="{ data }">
          <div class="calendar-cell">
            <span class="calendar-day">{{ Number(data.day.split('-')[2]) }}</span>
            <div class="calendar-events">
              <span
                v-for="event in (eventsByDay[data.day] || []).slice(0, 2)"
                :key="event.id"
                class="calendar-chip"
                :class="`type-${event.eventType.toLowerCase()}`"
                :title="`${event.eventTypeLabel || ''} · ${event.title}`"
                @click.stop="canManage && openEdit(event)"
              >
                {{ event.name || event.title }}
              </span>
              <span v-if="(eventsByDay[data.day]?.length || 0) > 2" class="calendar-more">
                +{{ (eventsByDay[data.day]?.length || 0) - 2 }}
              </span>
            </div>
          </div>
        </template>
      </el-calendar>
      </div>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="events-toolbar">
          <span>事件列表（{{ filteredEvents.length }}）</span>
          <span class="muted-text">加载范围：近半年至未来一年</span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="filteredEvents"
        stripe
        class="desktop-table"
        empty-text="暂无事件，点击右上角新增"
      >
        <el-table-column label="日期" width="150">
          <template #default="{ row }">
            <strong>{{ row.eventDate }}</strong>
            <span class="muted-text">{{ daysUntilLabel(row.daysUntil) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="110">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="typeTagType(row.eventType)">
              {{ row.eventTypeLabel || typeLabel(row.eventType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="股票" min-width="130">
          <template #default="{ row }">
            <strong>{{ row.name || '--' }}</strong>
            <span class="muted-text">{{ row.code || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column label="提醒" width="130">
          <template #default="{ row }">
            <span>{{ row.remindDays === 0 ? '当天提醒' : `提前 ${row.remindDays} 天` }}</span>
            <el-tag v-if="row.reminded" size="small" type="success" effect="plain" class="reminded-tag">已提醒</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" v-hasPermi="['finance:stock-event:update']" @click="openEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" v-hasPermi="['finance:stock-event:update']" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="mobile-card-list">
        <div v-for="row in filteredEvents" :key="row.id" class="event-card">
          <div class="event-card__head">
            <el-tag size="small" effect="plain" :type="typeTagType(row.eventType)">
              {{ row.eventTypeLabel || typeLabel(row.eventType) }}
            </el-tag>
            <strong>{{ row.eventDate }}</strong>
            <span class="event-card__days">{{ daysUntilLabel(row.daysUntil) }}</span>
          </div>
          <div class="event-card__title">{{ row.title }}</div>
          <div class="event-card__meta">
            {{ row.name || '--' }} {{ row.code ? `(${row.code})` : '' }} ·
            {{ row.remindDays === 0 ? '当天提醒' : `提前 ${row.remindDays} 天` }}
            <el-tag v-if="row.reminded" size="small" type="success" effect="plain">已提醒</el-tag>
          </div>
          <div v-if="row.note" class="event-card__note">{{ row.note }}</div>
          <div class="event-card__actions">
            <el-button size="small" v-hasPermi="['finance:stock-event:update']" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" plain v-hasPermi="['finance:stock-event:update']" @click="handleDelete(row)">
              删除
            </el-button>
          </div>
        </div>
        <el-empty v-if="!filteredEvents.length" description="暂无事件" :image-size="60" />
      </div>
    </el-card>

    <el-dialog
      v-model="formVisible"
      :title="form.id ? '编辑事件' : '新增事件'"
      width="min(560px, calc(100vw - 24px))"
      append-to-body
    >
      <el-form label-position="top">
        <el-form-item label="跟踪股票（可选，选择后自动带入代码与名称）">
          <el-select v-model="selectedTrackId" filterable clearable placeholder="选择跟踪股票" class="!w-full" @change="applyTrack">
            <el-option
              v-for="track in tracks"
              :key="track.id"
              :label="`${track.name || '--'}（${track.code || '--'}）`"
              :value="track.id"
            />
          </el-select>
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="事件类型" required>
            <el-select v-model="form.eventType" class="!w-full">
              <el-option v-for="item in eventTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="事件日期" required>
            <el-date-picker v-model="form.eventDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
          <el-form-item label="股票代码">
            <el-input v-model="form.code" maxlength="32" placeholder="例如 600519（可选）" />
          </el-form-item>
          <el-form-item label="股票名称">
            <el-input v-model="form.name" maxlength="64" placeholder="例如 贵州茅台（可选）" />
          </el-form-item>
        </div>
        <el-form-item label="事件标题" required>
          <el-input v-model="form.title" maxlength="200" show-word-limit placeholder="例如：2026 年年度报告披露" />
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="提前提醒天数（0 表示当天）">
            <el-input-number v-model="form.remindDays" :min="0" :max="30" :precision="0" class="!w-full" />
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.note" type="textarea" :rows="2" maxlength="500" placeholder="例如：分红方案、解禁比例等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="importVisible"
      title="批量导入事件"
      width="min(620px, calc(100vw - 24px))"
      append-to-body
    >
      <div class="import-body">
        <div class="import-tip">
          支持 CSV 文件，表头顺序：日期、代码、名称、类型、标题、提前提醒天数、备注。
          类型可填 财报/分红/解禁/股东大会 或 EARNINGS/DIVIDEND/UNLOCK/MEETING。
        </div>
        <div class="import-actions">
          <el-button size="small" link type="primary" @click="downloadImportTemplate">
            <Icon icon="ep:download" class="mr-4px" />下载 CSV 模板
          </el-button>
          <input
            ref="importInputRef"
            type="file"
            accept=".csv,text/csv"
            class="import-file-input"
            @change="handleImportFile"
          />
          <el-button size="small" @click="importInputRef?.click()">
            <Icon icon="ep:upload" class="mr-4px" />选择 CSV 文件
          </el-button>
          <span v-if="importFileName" class="muted-text">{{ importFileName }}</span>
        </div>
        <el-alert
          v-if="importParseErrors.length"
          type="warning"
          :closable="false"
          show-icon
          :title="`解析提示：${importParseErrors.slice(0, 3).join('；')}${importParseErrors.length > 3 ? ' 等' : ''}`"
        />
        <div v-if="importRows.length" class="import-preview">
          已解析 <strong>{{ importRows.length }}</strong> 条事件，确认后点击“开始导入”
        </div>
        <el-alert
          v-if="importResult"
          :type="importResult.errors.length ? 'warning' : 'success'"
          :closable="false"
          show-icon
          :title="`导入完成：共 ${importResult.total} 条，成功 ${importResult.imported} 条，跳过 ${importResult.skipped} 条`"
        />
        <ul v-if="importResult?.errors?.length" class="import-errors">
          <li v-for="(err, index) in importResult.errors" :key="index">{{ err }}</li>
        </ul>
      </div>
      <template #footer>
        <el-button @click="importVisible = false">关闭</el-button>
        <el-button
          type="primary"
          :loading="importing"
          :disabled="!importRows.length"
          @click="submitImport"
        >
          开始导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import download from '@/utils/download'
import {
  EventStockApi,
  WorkspaceStockApi,
  type StockEventImportRespVO,
  type StockEventSaveVO,
  type StockEventType,
  type StockEventVO,
  type StockTrackVO
} from '@/api/finance/stock'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import { checkPermi } from '@/utils/permission'

defineOptions({ name: 'FinanceStockEvents' })

const message = useMessage()
const canManage = checkPermi(['finance:stock-event:update'])
const loading = ref(false)
const submitting = ref(false)
const events = ref<StockEventVO[]>([])
const tracks = ref<StockTrackVO[]>([])
const selectedTrackId = ref<number | undefined>()
const filterType = ref<StockEventType | ''>('')
const keyword = ref('')
const onlyFuture = ref(true)
const calendarDate = ref(new Date())

const eventTypes: Array<{ label: string; value: StockEventType }> = [
  { label: '财报披露', value: 'EARNINGS' },
  { label: '分红除权', value: 'DIVIDEND' },
  { label: '限售解禁', value: 'UNLOCK' },
  { label: '股东大会', value: 'MEETING' }
]
const typeLabels: Record<string, string> = {
  EARNINGS: '财报披露',
  DIVIDEND: '分红除权',
  UNLOCK: '限售解禁',
  MEETING: '股东大会'
}
const typeLabel = (type: string) => typeLabels[type] || type
const typeTagType = (type: string) =>
  type === 'EARNINGS' ? 'primary' : type === 'DIVIDEND' ? 'success' : type === 'UNLOCK' ? 'warning' : 'info'
const daysUntilLabel = (days?: number | null) => {
  if (days == null) return ''
  if (days === 0) return '今天'
  if (days > 0) return `还有 ${days} 天`
  return `已过 ${-days} 天`
}

const matchedEvents = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return events.value.filter((item) => {
    const matchesType = !filterType.value || item.eventType === filterType.value
    const matchesKeyword =
      !kw ||
      `${item.title} ${item.code ?? ''} ${item.name ?? ''} ${item.note ?? ''}`
        .toLowerCase()
        .includes(kw)
    return matchesType && matchesKeyword
  })
})

const filteredEvents = computed(() =>
  onlyFuture.value ? matchedEvents.value.filter((item) => (item.daysUntil ?? 0) >= 0) : matchedEvents.value
)

const eventsByDay = computed(() => {
  const map: Record<string, StockEventVO[]> = {}
  matchedEvents.value.forEach((item) => {
    const key = item.eventDate
    if (!map[key]) map[key] = []
    map[key].push(item)
  })
  return map
})

const todayCount = computed(() => events.value.filter((item) => item.daysUntil === 0).length)
const weekCount = computed(
  () => events.value.filter((item) => item.daysUntil != null && item.daysUntil >= 0 && item.daysUntil <= 7).length
)

const formVisible = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  stockId: undefined as number | undefined,
  eventType: 'EARNINGS' as StockEventType,
  title: '',
  eventDate: '',
  code: '',
  name: '',
  remindDays: 3,
  note: ''
})

const load = async () => {
  loading.value = true
  try {
    const today = dayjs()
    const [eventList, trackList] = await Promise.all([
      EventStockApi.getEventList({
        beginDate: today.subtract(180, 'day').format('YYYY-MM-DD'),
        endDate: today.add(365, 'day').format('YYYY-MM-DD')
      }),
      WorkspaceStockApi.getTrackList().catch(() => [] as StockTrackVO[])
    ])
    events.value = eventList
    tracks.value = trackList
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const applyTrack = (trackId?: number) => {
  const track = tracks.value.find((item) => item.id === trackId)
  if (!track) {
    form.stockId = undefined
    return
  }
  form.stockId = track.stockId
  form.code = track.code || ''
  form.name = track.name || ''
  if (!form.title) {
    form.title = `${track.name || track.code || ''}${typeLabel(form.eventType)}`
  }
}

const openCreate = () => {
  selectedTrackId.value = undefined
  Object.assign(form, {
    id: undefined,
    stockId: undefined,
    eventType: 'EARNINGS',
    title: '',
    eventDate: dayjs().format('YYYY-MM-DD'),
    code: '',
    name: '',
    remindDays: 3,
    note: ''
  })
  formVisible.value = true
}

const openEdit = (row: StockEventVO) => {
  selectedTrackId.value = tracks.value.find((item) => item.stockId === row.stockId)?.id
  Object.assign(form, {
    id: row.id,
    stockId: row.stockId ?? undefined,
    eventType: row.eventType,
    title: row.title,
    eventDate: row.eventDate,
    code: row.code || '',
    name: row.name || '',
    remindDays: row.remindDays ?? 3,
    note: row.note || ''
  })
  formVisible.value = true
}

const submit = async () => {
  if (submitting.value) return
  if (!form.title.trim()) {
    message.warning('请输入事件标题')
    return
  }
  if (!form.eventDate) {
    message.warning('请选择事件日期')
    return
  }
  submitting.value = true
  try {
    const payload = {
      id: form.id,
      stockId: form.stockId ?? null,
      eventType: form.eventType,
      title: form.title.trim(),
      eventDate: form.eventDate,
      code: form.code.trim() || undefined,
      name: form.name.trim() || undefined,
      remindDays: form.remindDays,
      note: form.note.trim() || undefined
    }
    if (form.id) {
      await EventStockApi.updateEvent(payload)
      message.success('事件已更新')
    } else {
      await EventStockApi.createEvent(payload)
      message.success('事件已创建')
    }
    formVisible.value = false
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: StockEventVO) => {
  try {
    await message.confirm(`确定删除事件「${row.title}」吗？`)
  } catch {
    return
  }
  try {
    await EventStockApi.deleteEvent(row.id)
    message.success('事件已删除')
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const importVisible = ref(false)
const importing = ref(false)
const importInputRef = ref<HTMLInputElement>()
const importFileName = ref('')
const importRows = ref<StockEventSaveVO[]>([])
const importParseErrors = ref<string[]>([])
const importResult = ref<StockEventImportRespVO>()

const importTypeMap: Record<string, StockEventType> = {
  EARNINGS: 'EARNINGS',
  DIVIDEND: 'DIVIDEND',
  UNLOCK: 'UNLOCK',
  MEETING: 'MEETING',
  财报: 'EARNINGS',
  财报披露: 'EARNINGS',
  分红: 'DIVIDEND',
  分红除权: 'DIVIDEND',
  解禁: 'UNLOCK',
  限售解禁: 'UNLOCK',
  股东大会: 'MEETING'
}

const openImport = () => {
  importVisible.value = true
  importing.value = false
  importFileName.value = ''
  importRows.value = []
  importParseErrors.value = []
  importResult.value = undefined
  if (importInputRef.value) importInputRef.value.value = ''
}

const downloadImportTemplate = () => {
  const header = '日期,代码,名称,类型,标题,提前提醒天数,备注'
  const rows = [
    '2026-04-28,600519,贵州茅台,财报,2026 年一季报披露,3,盘后披露',
    '2026-06-20,600519,贵州茅台,分红,年度分红除权,5,每 10 股派 25 元'
  ]
  const content = `\uFEFF${[header, ...rows].join('\r\n')}\r\n`
  download.file(
    new Blob([content], { type: 'text/csv;charset=utf-8' }),
    '事件日历导入模板.csv',
    'text/csv;charset=utf-8'
  )
}

const parseCsvLine = (line: string): string[] => {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result.map((item) => item.trim())
}

const normalizeImportDate = (value: string) => {
  const text = value.trim().replace(/[./年月]/g, '-').replace(/日/g, '')
  const match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (!match) return null
  return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
}

const handleImportFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  importFileName.value = file.name
  importRows.value = []
  importParseErrors.value = []
  importResult.value = undefined
  try {
    const text = (await file.text()).replace(/^\uFEFF/, '')
    const lines = text.split(/\r?\n/).filter((line) => line.trim())
    const rows: StockEventSaveVO[] = []
    const errors: string[] = []
    lines.forEach((line, index) => {
      if (index === 0 && line.includes('日期')) return
      const cells = parseCsvLine(line)
      if (cells.every((cell) => !cell)) return
      const date = normalizeImportDate(cells[0] || '')
      const type = importTypeMap[(cells[3] || '').toUpperCase()] || importTypeMap[cells[3] || '']
      const title = cells[4] || ''
      if (!date || !type || !title) {
        errors.push(`第 ${index + 1} 行缺少有效日期/类型/标题`)
        return
      }
      const remindDays = cells[5] ? Number(cells[5]) : 3
      rows.push({
        eventDate: date,
        code: cells[1] || undefined,
        name: cells[2] || undefined,
        eventType: type,
        title,
        remindDays: Number.isFinite(remindDays) ? remindDays : 3,
        note: cells[6] || undefined
      })
    })
    importRows.value = rows
    importParseErrors.value = errors
    if (!rows.length) {
      message.warning('未解析到有效事件，请检查 CSV 格式')
    }
  } catch {
    message.error('无法读取 CSV 文件')
  } finally {
    input.value = ''
  }
}

const submitImport = async () => {
  if (!importRows.value.length || importing.value) return
  importing.value = true
  try {
    importResult.value = await EventStockApi.batchImportEvents(importRows.value)
    message.success(`导入完成，成功 ${importResult.value.imported} 条`)
    await load()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    importing.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.events-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.toolbar-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.type-select {
  width: 120px;
}

.keyword-input {
  width: 200px;
}

.calendar-scroll {
  overflow-x: auto;
}

.events-page :deep(.el-calendar__body) {
  padding: 8px 0 0;
}

.calendar-cell {
  display: flex;
  height: 100%;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.calendar-day {
  font-size: 13px;
  font-weight: 600;
}

.calendar-events {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.calendar-chip {
  padding: 1px 4px;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.5;
  color: var(--el-text-color-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 4px;
}

.calendar-chip.type-earnings {
  background: var(--el-color-primary-light-8);
}

.calendar-chip.type-dividend {
  background: var(--el-color-success-light-8);
}

.calendar-chip.type-unlock {
  background: var(--el-color-warning-light-8);
}

.calendar-chip.type-meeting {
  background: var(--el-color-info-light-8);
}

.calendar-more {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.mobile-card-list {
  display: none;
}

.event-card {
  padding: 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.event-card__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.event-card__days {
  margin-left: auto;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.event-card__title {
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
}

.event-card__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.event-card__note {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  word-break: break-word;
}

.event-card__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
  gap: 6px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 14px;
}

.import-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.import-tip {
  font-size: 12px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}

.import-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.import-file-input {
  display: none;
}

.import-preview {
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.import-errors {
  padding-left: 18px;
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
  color: var(--el-color-danger);
}

.reminded-tag {
  margin-left: 6px;
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 720px) {
  .desktop-table {
    display: none;
  }

  .events-page :deep(.el-calendar) {
    min-width: 640px;
  }

  .mobile-card-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .keyword-input {
    width: 150px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
