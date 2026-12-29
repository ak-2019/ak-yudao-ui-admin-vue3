<template>
  <div class="finance-empty" :class="`finance-empty--${size}`">
    <div class="finance-empty__icon">
      <Icon :icon="icon" />
    </div>
    <div class="finance-empty__title">{{ title }}</div>
    <div v-if="description" class="finance-empty__description">{{ description }}</div>
    <div v-if="$slots.action" class="finance-empty__action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'FinanceEmptyState' })

withDefaults(
  defineProps<{
    title?: string
    description?: string
    icon?: string
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { title: '暂无数据', description: undefined, icon: 'ep:data-line', size: 'md' }
)
</script>

<style scoped>
.finance-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 16px;
  color: var(--finance-text-secondary);
  text-align: center;
}

.finance-empty--sm {
  padding: 20px 12px;
}

.finance-empty--lg {
  padding: 56px 20px;
}

.finance-empty__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 2px;
  font-size: 22px;
  color: var(--finance-accent);
  background: var(--finance-accent-soft);
  border: 1px solid var(--finance-accent-border);
  border-radius: 50%;
}

.finance-empty--sm .finance-empty__icon {
  width: 36px;
  height: 36px;
  font-size: 18px;
}

.finance-empty__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.finance-empty__description {
  max-width: 420px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--finance-text-muted);
}

.finance-empty__action {
  margin-top: 6px;
}
</style>
