<template>
  <div class="finance-metric" :class="[`finance-metric--${tone}`, { 'is-loading': loading }]">
    <div class="finance-metric__head">
      <span v-if="icon" class="finance-metric__icon">
        <Icon :icon="icon" />
      </span>
      <span class="finance-metric__label">{{ label }}</span>
      <slot name="extra" />
    </div>
    <div v-if="loading" class="finance-metric__skeleton" aria-hidden="true" />
    <div v-else class="finance-metric__value">
      <span>{{ value ?? '--' }}</span>
      <span v-if="suffix" class="finance-metric__suffix">{{ suffix }}</span>
    </div>
    <div v-if="hint || $slots.hint" class="finance-metric__hint">
      <slot name="hint">{{ hint }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'FinanceMetricCard' })

withDefaults(
  defineProps<{
    label: string
    value?: string | number | null
    suffix?: string
    hint?: string
    tone?: 'default' | 'up' | 'down' | 'flat' | 'info' | 'warning' | 'ai' | 'accent'
    icon?: string
    loading?: boolean
  }>(),
  { value: undefined, suffix: undefined, hint: undefined, tone: 'default', icon: undefined, loading: false }
)
</script>

<style scoped>
.finance-metric {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: var(--finance-surface);
  border: 1px solid var(--finance-border);
  border-radius: 10px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.finance-metric:hover {
  border-color: var(--el-border-color);
  box-shadow: 0 4px 16px rgb(15 23 42 / 8%);
  transform: translateY(-1px);
}

.finance-metric__head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--finance-text-secondary);
  font-size: 12px;
}

.finance-metric__icon {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  color: var(--el-color-primary);
}

.finance-metric__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.finance-metric__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--el-text-color-primary);
  font-variant-numeric: tabular-nums;
}

.finance-metric__suffix {
  font-size: 12px;
  font-weight: 500;
  color: var(--finance-text-secondary);
}

.finance-metric__hint {
  font-size: 12px;
  color: var(--finance-text-muted);
}

.finance-metric__skeleton {
  width: 60%;
  height: 24px;
  background: linear-gradient(
    90deg,
    var(--el-fill-color-light) 25%,
    var(--el-fill-color-lighter) 37%,
    var(--el-fill-color-light) 63%
  );
  background-size: 400% 100%;
  border-radius: 6px;
  animation: finance-shimmer 1.4s ease infinite;
}

.finance-metric--up .finance-metric__value,
.finance-metric--up .finance-metric__icon {
  color: var(--finance-up);
}

.finance-metric--down .finance-metric__value,
.finance-metric--down .finance-metric__icon {
  color: var(--finance-down);
}

.finance-metric--flat .finance-metric__value,
.finance-metric--flat .finance-metric__icon {
  color: var(--finance-flat);
}

.finance-metric--info .finance-metric__value,
.finance-metric--info .finance-metric__icon {
  color: var(--finance-info);
}

.finance-metric--warning .finance-metric__value,
.finance-metric--warning .finance-metric__icon {
  color: var(--finance-warning);
}

.finance-metric--ai .finance-metric__value,
.finance-metric--ai .finance-metric__icon {
  color: var(--finance-ai);
}

.finance-metric--accent .finance-metric__value,
.finance-metric--accent .finance-metric__icon {
  color: var(--finance-accent);
}

@keyframes finance-shimmer {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .finance-metric,
  .finance-metric__skeleton {
    transition: none;
    animation: none;
  }
}
</style>
