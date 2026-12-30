<template>
  <div class="stock-workspace-nav" aria-label="投资分析工作台导航">
    <nav ref="navRef" class="stock-workspace-nav__items">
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
        <span
          v-if="item.key === 'message' && unreadCount > 0"
          class="stock-workspace-nav__badge"
          :aria-label="`${unreadCount} 条未读消息`"
        >
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </span>
      </button>
    </nav>
    <div class="stock-workspace-nav__context">
      <span v-if="online">{{ activeItem.description }}</span>
      <el-tag v-else type="warning" effect="plain" size="small">离线快照模式</el-tag>
      <el-button v-if="canInstall" link type="primary" @click="installPwa">
        <Icon icon="ep:download" />安装应用
      </el-button>
      <el-button link type="primary" @click="queryVisible = true">
        <Icon icon="ep:chat-dot-round" />智能查询
      </el-button>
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
    <StockNaturalQueryDialog v-model="queryVisible" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MessageStockApi } from '@/api/finance/stock'
import { useOnlineStatus, usePwaInstall } from '../composables/useOfflineSnapshot'
import StockNaturalQueryDialog from './StockNaturalQueryDialog.vue'

type WorkspaceKey =
  | 'selection'
  | 'account'
  | 'statistics'
  | 'ai'
  | 'alert'
  | 'events'
  | 'briefing'
  | 'sharing'
  | 'message'
  | 'risk'
  | 'dataQuality'
  | 'investmentAccount'
  | 'behavior'
  | 'investPlan'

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
const queryVisible = ref(false)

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
    key: 'risk',
    label: '风险看板',
    icon: 'ep:warning',
    path: '/finance/stock-risk',
    description: '检查集中度、回撤、预警与计划执行等组合风险',
    match: ['/finance/stock-risk']
  },
  {
    key: 'dataQuality',
    label: '数据质量',
    icon: 'ep:data-board',
    path: '/finance/stock-data-quality',
    description: '检查行情缺口、OHLC 异常、复权口径与多源价格偏差',
    match: ['/finance/stock-data-quality']
  },
  {
    key: 'investmentAccount',
    label: '投资账户',
    icon: 'ep:wallet',
    path: '/finance/stock-investment-account',
    description: '管理多个投资账户档案、资产记录与收益率目标进度',
    match: ['/finance/stock-investment-account']
  },
  {
    key: 'behavior',
    label: '行为体检',
    icon: 'ep:opportunity',
    path: '/finance/stock-behavior',
    description: '诊断追涨杀跌、处置效应与交易频率，输出行为评分与改进建议',
    match: ['/finance/stock-behavior']
  },
  {
    key: 'investPlan',
    label: '定投计划',
    icon: 'ep:alarm-clock',
    path: '/finance/stock-invest-plans',
    description: '管理定期定额定投与分批建仓计划，到期提醒并记录执行进度',
    match: ['/finance/stock-invest-plans']
  },
  {
    key: 'ai',
    label: 'AI 交易复盘',
    icon: 'ep:magic-stick',
    path: '/finance/stock-ai-analysis',
    description: '基于账户、成交和行情生成可追溯的交易复盘',
    match: ['/finance/stock-ai-analysis']
  },
  {
    key: 'alert',
    label: '预警中心',
    icon: 'ep:bell',
    path: '/finance/stock-alert',
    description: '管理价格、计划与到期预警规则及触发记录',
    match: ['/finance/stock-alert']
  },
  {
    key: 'events',
    label: '事件日历',
    icon: 'ep:calendar',
    path: '/finance/stock-events',
    description: '管理财报、分红、解禁与股东大会事件并接收到期提醒',
    match: ['/finance/stock-events']
  },
  {
    key: 'briefing',
    label: '复盘简报',
    icon: 'ep:document',
    path: '/finance/stock-briefing',
    description: '查看每日与每周自动生成的复盘简报',
    match: ['/finance/stock-briefing']
  },
  {
    key: 'sharing',
    label: '共享与审计',
    icon: 'ep:share',
    path: '/finance/stock-sharing',
    description: '管理只读分享链接、共享成员与关键操作审计日志',
    match: ['/finance/stock-sharing']
  },
  {
    key: 'message',
    label: '消息中心',
    icon: 'ep:bell-filled',
    path: '/finance/stock-message',
    description: '聚合行情同步失败、预警触发、AI 报告与复盘简报等消息',
    match: ['/finance/stock-message']
  }
]

const unreadCount = ref(0)
const { online } = useOnlineStatus()
const { canInstall, install: installPwa } = usePwaInstall()

const refreshUnreadCount = async () => {
  try {
    unreadCount.value = Number((await MessageStockApi.getUnreadCount()) || 0)
  } catch {
    unreadCount.value = 0
  }
}

const handleMessageRead = () => {
  refreshUnreadCount()
}

onMounted(() => {
  refreshUnreadCount()
  scrollActiveIntoView()
  window.addEventListener('stock-message-read', handleMessageRead)
})

onBeforeUnmount(() => {
  window.removeEventListener('stock-message-read', handleMessageRead)
})

watch(
  () => route.path,
  () => {
    refreshUnreadCount()
  }
)

const activeKey = computed<WorkspaceKey>(() => {
  const matched = items.find((item) => item.match.some((path) => route.path.startsWith(path)))
  return matched?.key ?? 'selection'
})

const activeItem = computed(() => visibleItems.value.find((item) => item.key === activeKey.value) ?? items[0])

// 只展示当前用户已获得菜单路由的入口；路由尚未加载（列表为空）时不过滤，避免导航整体消失
const visibleItems = computed(() => {
  const registeredPaths = new Set(router.getRoutes().map((item) => item.path))
  if (!registeredPaths.size) return items
  const accessible = items.filter((item) => registeredPaths.has(item.path))
  return accessible.length ? accessible : items
})

const navRef = ref<HTMLElement>()

// 窄屏导航横向滚动时，把当前激活项滚动到可视区域中间
const scrollActiveIntoView = () => {
  nextTick(() => {
    const container = navRef.value
    if (!container) return
    const activeEl = container.querySelector<HTMLElement>('.stock-workspace-nav__item.is-active')
    if (!activeEl) return
    const containerRect = container.getBoundingClientRect()
    const activeRect = activeEl.getBoundingClientRect()
    const left =
      container.scrollLeft +
      (activeRect.left - containerRect.left) -
      (container.clientWidth - activeRect.width) / 2
    container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  })
}

watch(activeKey, scrollActiveIntoView)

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
  -webkit-overflow-scrolling: touch;
  scroll-snap-type: x proximity;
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
  scroll-snap-align: start;
}

.stock-workspace-nav__item:hover {
  color: var(--el-color-primary);
  background: var(--el-fill-color-light);
}

.stock-workspace-nav__badge {
  display: inline-flex;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  color: #fff;
  background: var(--el-color-danger);
  border-radius: 9px;
  align-items: center;
  justify-content: center;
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
    padding: 8px max(10px, env(safe-area-inset-right)) 8px max(10px, env(safe-area-inset-left));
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

@media (max-width: 560px) {
  .stock-workspace-nav__context > span {
    display: none;
  }

  .stock-workspace-nav__context {
    justify-content: flex-end;
  }

  .stock-workspace-nav__item {
    min-height: 38px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stock-workspace-nav__item {
    transition: none;
  }
}
</style>
