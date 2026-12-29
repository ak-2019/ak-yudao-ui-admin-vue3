<template>
  <span class="finance-badge" :class="[`finance-badge--${tone}`, `finance-badge--${size}`]">
    <span v-if="dot" class="finance-badge__dot" />
    <Icon v-if="icon" :icon="icon" class="finance-badge__icon" />
    <slot />
  </span>
</template>

<script setup lang="ts">
defineOptions({ name: 'FinanceStatusBadge' })

withDefaults(
  defineProps<{
    /** 语义色调：涨/跌/平、信息、警告、成功、危险、AI、强调 */
    tone?:
      | 'up'
      | 'down'
      | 'flat'
      | 'info'
      | 'warning'
      | 'success'
      | 'danger'
      | 'ai'
      | 'accent'
    size?: 'sm' | 'md'
    dot?: boolean
    icon?: string
  }>(),
  { tone: 'flat', size: 'md', dot: false, icon: undefined }
)
</script>

<style scoped>
.finance-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 999px;
}

.finance-badge--sm {
  padding: 0 6px;
  font-size: 11px;
  line-height: 18px;
}

.finance-badge__dot {
  width: 6px;
  height: 6px;
  background: currentcolor;
  border-radius: 50%;
}

.finance-badge__icon {
  font-size: 13px;
}

.finance-badge--up {
  color: var(--finance-up-strong);
  background: var(--finance-up-soft);
}

.finance-badge--down {
  color: var(--finance-down-strong);
  background: var(--finance-down-soft);
}

.finance-badge--flat {
  color: var(--finance-text-secondary);
  background: var(--el-fill-color-light);
}

.finance-badge--info {
  color: var(--finance-info-strong);
  background: var(--finance-info-soft);
}

.finance-badge--warning {
  color: var(--finance-warning-strong);
  background: var(--finance-warning-soft);
}

.finance-badge--success {
  color: var(--finance-down-strong);
  background: var(--finance-down-soft);
}

.finance-badge--danger {
  color: var(--finance-up-strong);
  background: var(--finance-up-soft);
}

.finance-badge--ai {
  color: var(--finance-ai);
  background: color-mix(in srgb, var(--finance-ai) 12%, transparent);
}

.finance-badge--accent {
  color: var(--finance-accent-text);
  background: var(--finance-accent-soft);
  border-color: var(--finance-accent-border);
}
</style>
