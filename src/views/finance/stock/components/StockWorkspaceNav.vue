<template>
  <div class="stock-workspace-nav" aria-label="投资分析工作台导航">
    <nav class="stock-workspace-nav__items">
      <button
        v-for="item in visibleItems"
        :key="item.key"
        type="button"
        class="stock-workspace-nav__item"
        :class="{ 'is-active': item.key === activeKey }"
        :aria-current="item.key === activeKey ? 'page' : undefined"
        @click="navigate(item.path)"
      >
        <Icon :icon="item.icon" />
        <span>{{ item.label }}</span>
      </button>
    </nav>
    <div class="stock-workspace-nav__context">
      <span>{{ activeItem.description }}</span>
      <el-tooltip content="打开股票分析功能介绍" placement="top">
        <el-button
          link
          type="primary"
          aria-label="打开股票分析功能介绍"
          @click="navigate('/finance/stock-guide')"
        >
          <Icon icon="ep:question-filled" />
        </el-button>
      </el-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

type WorkspaceKey = 'selection' | 'account' | 'statistics' | 'ai'

interface WorkspaceItem {
  key: WorkspaceKey
  label: string
  icon: string
  path: string
  description: string
  match: string[]
}

const route = useRoute()
const router = useRouter()

const items: WorkspaceItem[] = [
  {
    key: 'selection',
    label: '选股工作台',
    icon: 'ep:data-analysis',
    path: '/finance/stock-analysis',
    description: '建立个股池，按分组、标签和行情筛选股票',
    match: ['/finance/stock-analysis']
  },
  {
    key: 'account',
    label: '账户工作台',
    icon: 'ep:wallet-filled',
    path: '/finance/stock-position',
    description: '统一管理持仓、清仓、交易流水和资产快照',
    match: ['/finance/stock-position', '/finance/stock-trade-record']
  },
  {
    key: 'statistics',
    label: '统计工作台',
    icon: 'ep:data-line',
    path: '/finance/stock-statistics',
    description: '观察每日成功率、累计能力、基准和账户净值',
    match: ['/finance/stock-statistics']
  },
  {
    key: 'ai',
    label: 'AI 交易复盘',
    icon: 'ep:magic-stick',
    path: '/finance/stock-ai-analysis',
    description: '基于账户、成交和行情生成可追溯的交易复盘',
    match: ['/finance/stock-ai-analysis']
  }
]

const activeKey = computed<WorkspaceKey>(() => {
  const matched = items.find((item) => item.match.some((path) => route.path.startsWith(path)))
  return matched?.key ?? 'selection'
})

const activeItem = computed(() => items.find((item) => item.key === activeKey.value) ?? items[0])
const visibleItems = computed(() => items)

const navigate = async (path: string) => {
  if (route.path !== path) await router.push(path)
}
</script>

<style scoped lang="scss">
.stock-workspace-nav {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  min-height: 52px;
  padding: 8px 12px;
  background: color-mix(in srgb, var(--finance-surface) 88%, transparent);
  border: 1px solid var(--finance-border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgb(15 23 42 / 5%);
  backdrop-filter: blur(12px);
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stock-workspace-nav__items {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.stock-workspace-nav__items::-webkit-scrollbar {
  display: none;
}

.stock-workspace-nav__item {
  display: inline-flex;
  min-height: 36px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--finance-text-secondary);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 8px;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.stock-workspace-nav__item:hover {
  color: var(--el-color-primary);
  background: var(--el-fill-color-light);
}

.stock-workspace-nav__item.is-active {
  font-weight: 600;
  color: var(--el-color-primary);
  background: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary) 22%, transparent);
}

.stock-workspace-nav__context {
  display: inline-flex;
  font-size: 12px;
  color: var(--finance-text-secondary);
  white-space: nowrap;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.stock-workspace-nav__context > span {
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 900px) {
  .stock-workspace-nav {
    position: static;
    align-items: stretch;
    flex-direction: column;
    gap: 6px;
    padding: 8px 10px;
  }

  .stock-workspace-nav__item {
    padding: 0 12px;
  }

  .stock-workspace-nav__context {
    justify-content: space-between;
    padding: 0 4px;
  }

  .stock-workspace-nav__context > span {
    max-width: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stock-workspace-nav__item {
    transition: none;
  }
}
</style>
