<template>
  <section class="finance-chart-card">
    <header v-if="title || $slots.extra" class="finance-chart-card__header">
      <div class="finance-chart-card__heading">
        <h3 v-if="title" class="finance-chart-card__title">{{ title }}</h3>
        <p v-if="subtitle" class="finance-chart-card__subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.extra" class="finance-chart-card__extra">
        <slot name="extra" />
      </div>
    </header>
    <div class="finance-chart-card__body" :style="{ minHeight: `${minHeight}px` }">
      <FinanceSkeleton v-if="loading" :rows="4" :height="16" />
      <FinanceEmptyState v-else-if="empty" :title="emptyText" size="sm" />
      <slot v-else />
    </div>
  </section>
</template>

<script setup lang="ts">
import FinanceEmptyState from './FinanceEmptyState.vue'
import FinanceSkeleton from './FinanceSkeleton.vue'

defineOptions({ name: 'FinanceChartCard' })

withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    loading?: boolean
    empty?: boolean
    emptyText?: string
    minHeight?: number
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    loading: false,
    empty: false,
    emptyText: '暂无数据',
    minHeight: 160
  }
)
</script>

<style scoped>
.finance-chart-card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  background: var(--finance-surface);
  border: 1px solid var(--finance-border);
  border-radius: 12px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.finance-chart-card:hover {
  border-color: var(--el-border-color);
  box-shadow: 0 4px 18px rgb(15 23 42 / 7%);
}

.finance-chart-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 0;
}

.finance-chart-card__heading {
  min-width: 0;
}

.finance-chart-card__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--el-text-color-primary);
}

.finance-chart-card__subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--finance-text-muted);
}

.finance-chart-card__extra {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

.finance-chart-card__body {
  min-width: 0;
  padding: 14px 18px 18px;
}

@media (prefers-reduced-motion: reduce) {
  .finance-chart-card {
    transition: none;
  }
}
</style>
