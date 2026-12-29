<template>
  <header class="stock-page-header">
    <div class="stock-page-header__main">
      <span v-if="icon" class="stock-page-header__icon">
        <Icon :icon="icon" />
      </span>
      <div class="stock-page-header__text">
        <span v-if="eyebrow" class="stock-page-header__eyebrow">{{ eyebrow }}</span>
        <h1 class="stock-page-header__title">{{ title }}</h1>
        <p v-if="subtitle" class="stock-page-header__subtitle">{{ subtitle }}</p>
        <div v-if="$slots.meta" class="stock-page-header__meta">
          <slot name="meta" />
        </div>
      </div>
    </div>
    <div v-if="$slots.actions" class="stock-page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
defineOptions({ name: 'StockPageHeader' })

withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    eyebrow?: string
    icon?: string
  }>(),
  { subtitle: undefined, eyebrow: undefined, icon: undefined }
)
</script>

<style scoped>
.stock-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.stock-page-header__main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.stock-page-header__icon {
  display: grid;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  font-size: 20px;
  color: var(--finance-accent);
  background: var(--finance-accent-soft);
  border: 1px solid var(--finance-accent-border);
  border-radius: 10px;
  place-items: center;
}

.stock-page-header__text {
  min-width: 0;
}

.stock-page-header__eyebrow {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--finance-info);
  letter-spacing: 0.02em;
}

.stock-page-header__title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--el-text-color-primary);
  letter-spacing: 0;
}

.stock-page-header__subtitle {
  max-width: 780px;
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--finance-text-secondary);
}

.stock-page-header__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 12px;
  color: var(--finance-text-secondary);
}

.stock-page-header__actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.stock-page-header__actions :deep(.el-button + .el-button) {
  margin-left: 0;
}

@media (max-width: 768px) {
  .stock-page-header {
    flex-direction: column;
    gap: 12px;
  }

  .stock-page-header__actions {
    width: 100%;
    justify-content: flex-start;
  }

  .stock-page-header__subtitle {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .stock-page-header__actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .stock-page-header__actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }
}
</style>
