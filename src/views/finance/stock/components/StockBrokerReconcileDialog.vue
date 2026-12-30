<template>
  <el-dialog
    v-model="visible"
    title="券商账单对账"
    width="min(980px, calc(100vw - 24px))"
    destroy-on-close
    append-to-body
    :close-on-click-modal="!loading"
  >
    <template v-if="!result">
      <el-upload
        ref="uploadRef"
        v-model:file-list="fileList"
        class="reconcile-upload"
        :auto-upload="false"
        :disabled="loading"
        :limit="1"
        :on-exceed="handleExceed"
        accept=".csv"
        action="none"
        drag
      >
        <Icon icon="ep:upload-filled" class="upload-icon" />
        <div class="el-upload__text">拖入券商账单 CSV，或<em>选择文件</em></div>
        <template #tip>
          <div class="upload-tip">
            需包含表头：成交日期、证券代码、买卖方向、成交数量；可选成交价格、成交金额、手续费、证券名称
          </div>
          <div class="upload-tip upload-tip-actions">
            <el-button link type="primary" @click="downloadTemplate">
              <Icon icon="ep:download" class="mr-4px" />下载 CSV 模板
            </el-button>
            <span>支持表头别名与多种日期格式，买卖方向可填 买入/卖出 或 BUY/SELL</span>
          </div>
        </template>
      </el-upload>
      <div v-if="loading" class="reconcile-progress" role="status">
        <Icon icon="ep:loading" class="is-loading" />
        <span>正在解析账单并与本地成交记录逐笔比对…</span>
      </div>
    </template>

    <template v-else>
      <div class="reconcile-summary">
        <el-tag type="info" effect="plain">账单 {{ result.brokerCount }} 笔</el-tag>
        <el-tag type="success" effect="plain">一致 {{ result.matchedCount }}</el-tag>
        <el-tag type="warning" effect="plain">差异 {{ result.amountDiffCount }}</el-tag>
        <el-tag type="danger" effect="plain">仅账单 {{ result.brokerOnlyCount }}</el-tag>
        <el-tag type="danger" effect="plain">仅本地 {{ result.localOnlyCount }}</el-tag>
        <el-tag type="warning" effect="plain">重复 {{ result.duplicateCount }}</el-tag>
      </div>
      <div class="reconcile-toolbar">
        <el-radio-group v-model="statusFilter" size="small">
          <el-radio-button value="ALL">全部</el-radio-button>
          <el-radio-button value="DIFF">仅差异</el-radio-button>
        </el-radio-group>
        <span class="muted-text">本地共 {{ result.localCount }} 笔买卖成交参与比对</span>
      </div>
      <el-table :data="filteredItems" size="small" border max-height="420" class="desktop-table" empty-text="没有需要对账的记录">
        <el-table-column label="状态" width="96" fixed="left">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="statusTagType(row.status)">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="股票" min-width="120" fixed="left">
          <template #default="{ row }">
            <strong>{{ row.name || '--' }}</strong>
            <span class="muted-text">{{ row.code || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="tradeDate" label="日期" width="100" />
        <el-table-column label="方向" width="70">
          <template #default="{ row }">{{ row.tradeType === 'BUY' ? '买入' : row.tradeType === 'SELL' ? '卖出' : row.tradeType || '--' }}</template>
        </el-table-column>
        <el-table-column label="账单价" width="90" align="right">
          <template #default="{ row }">{{ formatPrice(row.brokerPrice) }}</template>
        </el-table-column>
        <el-table-column label="本地价" width="90" align="right">
          <template #default="{ row }">{{ formatPrice(row.localPrice) }}</template>
        </el-table-column>
        <el-table-column label="数量" width="100" align="right">
          <template #default="{ row }">{{ formatQuantity(row.brokerQuantity ?? row.localQuantity) }}</template>
        </el-table-column>
        <el-table-column label="账单金额" width="110" align="right">
          <template #default="{ row }">{{ formatAmount(row.brokerAmount) }}</template>
        </el-table-column>
        <el-table-column label="本地金额" width="110" align="right">
          <template #default="{ row }">{{ formatAmount(row.localAmount) }}</template>
        </el-table-column>
        <el-table-column label="费用差异" width="100" align="right">
          <template #default="{ row }">{{ formatSigned(row.feeDiff) }}</template>
        </el-table-column>
        <el-table-column prop="message" label="说明" min-width="200" show-overflow-tooltip />
      </el-table>
      <div class="mobile-card-list">
        <div v-for="(row, index) in filteredItems" :key="index" class="reconcile-card">
          <div class="reconcile-card__head">
            <el-tag size="small" effect="plain" :type="statusTagType(row.status)">
              {{ statusLabel(row.status) }}
            </el-tag>
            <strong>{{ row.name || row.code || '--' }}</strong>
            <span class="muted-text">{{ row.tradeDate }}</span>
          </div>
          <div class="reconcile-card__grid">
            <div>
              <span>方向</span>
              <strong>{{ row.tradeType === 'BUY' ? '买入' : row.tradeType === 'SELL' ? '卖出' : row.tradeType || '--' }}</strong>
            </div>
            <div>
              <span>账单价 / 本地价</span>
              <strong>{{ formatPrice(row.brokerPrice) }} / {{ formatPrice(row.localPrice) }}</strong>
            </div>
            <div>
              <span>数量</span>
              <strong>{{ formatQuantity(row.brokerQuantity ?? row.localQuantity) }}</strong>
            </div>
            <div>
              <span>账单 / 本地金额</span>
              <strong>{{ formatAmount(row.brokerAmount) }} / {{ formatAmount(row.localAmount) }}</strong>
            </div>
            <div>
              <span>费用差异</span>
              <strong>{{ formatSigned(row.feeDiff) }}</strong>
            </div>
          </div>
          <div class="reconcile-card__msg">{{ row.message || '--' }}</div>
        </div>
        <el-empty v-if="!filteredItems.length" description="没有需要对账的记录" :image-size="60" />
      </div>
    </template>

    <template #footer>
      <template v-if="result">
        <el-button @click="reset">重新选择文件</el-button>
        <el-button type="primary" @click="visible = false">完成</el-button>
      </template>
      <template v-else>
        <el-button :disabled="loading" @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">开始对账</el-button>
      </template>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { UploadInstance, UploadUserFile } from 'element-plus'
import download from '@/utils/download'
import { StockTradeRecordApi, type StockTradeReconcileVO } from '@/api/finance/stock/trade-record'
import {
  formatNumber,
  formatPrice as formatPriceText,
  formatQuantity as formatQuantityText
} from '../utils/format'

defineOptions({ name: 'StockBrokerReconcileDialog' })

const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])
const uploadRef = ref<UploadInstance>()
const result = ref<StockTradeReconcileVO>()
const statusFilter = ref<'ALL' | 'DIFF'>('ALL')

const formatPrice = (value?: number | null) => formatPriceText(value)
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatSigned = (value?: number | null) =>
  value == null ? '--' : formatNumber(value, { digits: 2, minDigits: 2, sign: true })

const statusLabels: Record<string, string> = {
  MATCHED: '一致',
  AMOUNT_DIFF: '存在差异',
  BROKER_ONLY: '仅账单',
  LOCAL_ONLY: '仅本地',
  DUPLICATE: '重复'
}
const statusTagTypes: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  MATCHED: 'success',
  AMOUNT_DIFF: 'warning',
  BROKER_ONLY: 'danger',
  LOCAL_ONLY: 'danger',
  DUPLICATE: 'info'
}
const statusLabel = (status: string) => statusLabels[status] || status
const statusTagType = (status: string) => statusTagTypes[status] || 'info'

const filteredItems = computed(() => {
  if (!result.value) return []
  if (statusFilter.value === 'ALL') return result.value.items
  return result.value.items.filter((item) => item.status !== 'MATCHED')
})

const open = () => {
  reset()
  visible.value = true
}

const reset = () => {
  fileList.value = []
  result.value = undefined
  statusFilter.value = 'ALL'
  nextTick(() => uploadRef.value?.clearFiles())
}

const handleExceed = () => message.warning('每次只能选择一个 CSV 文件')

const downloadTemplate = () => {
  const header = '成交日期,证券代码,证券名称,买卖方向,成交数量,成交价格,成交金额,手续费'
  const rows = [
    '2026-01-05,600519,贵州茅台,买入,100,1500.00,150000.00,45.00',
    '2026-01-08,600519,贵州茅台,卖出,100,1560.00,156000.00,46.80'
  ]
  // 带 BOM 方便 Excel 直接打开中文表头
  const content = `\uFEFF${[header, ...rows].join('\r\n')}\r\n`
  download.file(
    new Blob([content], { type: 'text/csv;charset=utf-8' }),
    '券商账单对账模板.csv',
    'text/csv;charset=utf-8'
  )
}

const submit = async () => {
  if (loading.value) return
  const rawFile = fileList.value[0]?.raw
  if (!rawFile) {
    message.warning('请选择券商账单 CSV 文件')
    return
  }
  loading.value = true
  try {
    result.value = await StockTradeRecordApi.reconcileBrokerCsv(rawFile)
    const diffs =
      result.value.amountDiffCount +
      result.value.brokerOnlyCount +
      result.value.localOnlyCount +
      result.value.duplicateCount
    if (diffs > 0) message.warning(`对账完成，发现 ${diffs} 笔差异`)
    else message.success('对账完成，账单与本地成交完全一致')
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.reconcile-upload :deep(.el-upload),
.reconcile-upload :deep(.el-upload-dragger) {
  width: 100%;
}

.reconcile-upload :deep(.el-upload-dragger) {
  padding: 24px 16px;
  border-radius: 6px;
}

.upload-icon {
  margin-bottom: 8px;
  font-size: 34px;
  color: var(--el-color-primary);
}

.upload-tip {
  color: var(--el-text-color-secondary);
  text-align: center;
}

.upload-tip-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 4px;
  gap: 8px;
  font-size: 12px;
}

.reconcile-progress {
  display: flex;
  padding: 10px 12px;
  margin-top: 14px;
  align-items: center;
  gap: 8px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  border-radius: 6px;
}

.reconcile-summary {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 12px;
  gap: 8px;
}

.reconcile-toolbar {
  display: flex;
  margin-bottom: 10px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.mobile-card-list {
  display: none;
}

.reconcile-card {
  padding: 10px 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.reconcile-card + .reconcile-card {
  margin-top: 8px;
}

.reconcile-card__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.reconcile-card__head .muted-text {
  display: inline;
  margin-left: auto;
}

.reconcile-card__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.reconcile-card__grid span {
  display: block;
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.reconcile-card__grid strong {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.reconcile-card__msg {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

@media (max-width: 720px) {
  .reconcile-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .desktop-table {
    display: none;
  }

  .mobile-card-list {
    display: block;
  }
}
</style>
