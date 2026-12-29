<template>
  <Dialog
    v-model="visible"
    title="智能查询与选股"
    width="min(760px, calc(100vw - 24px))"
    class="natural-query-dialog"
  >
    <div class="query-input-row">
      <el-input
        v-model="question"
        type="textarea"
        :rows="2"
        resize="none"
        maxlength="200"
        show-word-limit
        placeholder="例如：我亏损超过 10% 的持仓有哪些 / 持有超过 30 天的清仓记录 / 当日涨幅超过 5% 的自选股"
        @keydown.enter.exact.prevent="ask"
      />
      <el-button type="primary" :loading="loading" :disabled="!question.trim()" @click="ask">
        <Icon icon="ep:search" class="mr-5px" />查询
      </el-button>
    </div>

    <div class="suggestion-row">
      <span>试试：</span>
      <el-button
        v-for="item in suggestions"
        :key="item"
        size="small"
        plain
        @click="askSuggestion(item)"
      >
        {{ item }}
      </el-button>
    </div>

    <template v-if="result">
      <div class="answer-block">
        <p>{{ result.answer }}</p>
        <small>解析条件：{{ result.interpreted }}</small>
      </div>
      <div v-if="result.items.length" class="result-list">
        <button
          v-for="item in result.items"
          :key="`${item.type}-${item.id}`"
          type="button"
          class="result-item"
          @click="goRoute(item.route)"
        >
          <div class="result-item__identity">
            <strong>{{ item.name || '--' }}</strong>
            <span>{{ item.code || '--' }} · {{ itemTypeLabel(item.type) }}</span>
          </div>
          <div class="result-item__metric">
            <small>{{ item.metricLabel }}</small>
            <strong>{{ item.metricValue }}</strong>
          </div>
          <span class="result-item__detail">{{ item.detail }}</span>
        </button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { NaturalQueryStockApi, type StockNaturalQueryRespVO } from '@/api/finance/stock'

defineOptions({ name: 'StockNaturalQueryDialog' })

const visible = defineModel<boolean>({ required: true })
const router = useRouter()
const loading = ref(false)
const question = ref('')
const result = ref<StockNaturalQueryRespVO>()
const suggestions = ref<string[]>([
  '我亏损超过 10% 的持仓有哪些',
  '持有超过 30 天的清仓记录',
  '行业为银行的持仓',
  '最近买入的成交记录',
  '当日涨幅超过 5% 的自选股'
])

const itemTypeLabel = (type: string) => {
  if (type === 'POSITION') return '持仓'
  if (type === 'CLOSED_POSITION') return '清仓'
  if (type === 'TRADE') return '成交'
  return '自选'
}

const ask = async () => {
  const text = question.value.trim()
  if (!text || loading.value) return
  loading.value = true
  try {
    result.value = await NaturalQueryStockApi.query(text)
    if (result.value.suggestions?.length) suggestions.value = result.value.suggestions
  } finally {
    loading.value = false
  }
}

const askSuggestion = (text: string) => {
  question.value = text
  void ask()
}

const goRoute = async (route: string) => {
  if (!route) return
  visible.value = false
  if (router.currentRoute.value.path !== route) await router.push(route)
}

watch(visible, (value) => {
  if (!value) return
  result.value = undefined
})
</script>

<style scoped>
.query-input-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.query-input-row .el-textarea {
  flex: 1;
}

.suggestion-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.answer-block {
  padding: 10px 12px;
  margin-top: 14px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.answer-block p {
  margin: 0 0 4px;
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.answer-block small {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 360px;
  margin-top: 12px;
  overflow: auto;
}

.result-item {
  display: grid;
  grid-template-columns: minmax(140px, 1fr) 110px minmax(180px, 1.4fr);
  gap: 10px;
  padding: 10px 12px;
  text-align: left;
  cursor: pointer;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  align-items: center;
}

.result-item:hover {
  border-color: var(--el-color-primary);
}

.result-item__identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-item__identity strong,
.result-item__metric strong {
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.result-item__identity span,
.result-item__metric small,
.result-item__detail {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.result-item__metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

@media (max-width: 640px) {
  .result-item {
    grid-template-columns: 1fr auto;
  }

  .result-item__detail {
    grid-column: 1 / -1;
  }
}
</style>
