<template>
  <div class="finance-skeleton" :style="{ gap: `${gap}px` }" aria-hidden="true">
    <div
      v-for="index in rows"
      :key="index"
      class="finance-skeleton__row"
      :class="{ 'finance-skeleton__row--short': index === rows && rows > 1 }"
      :style="{ height: `${height}px`, borderRadius: `${radius}px` }"
    />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'FinanceSkeleton' })

withDefaults(
  defineProps<{
    rows?: number
    height?: number
    gap?: number
    radius?: number
  }>(),
  { rows: 3, height: 18, gap: 12, radius: 6 }
)
</script>

<style scoped>
.finance-skeleton {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.finance-skeleton__row {
  width: 100%;
  background: linear-gradient(
    90deg,
    var(--el-fill-color-light) 25%,
    var(--el-fill-color-lighter) 37%,
    var(--el-fill-color-light) 63%
  );
  background-size: 400% 100%;
  animation: finance-skeleton-shimmer 1.4s ease infinite;
}

.finance-skeleton__row--short {
  width: 62%;
}

@keyframes finance-skeleton-shimmer {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .finance-skeleton__row {
    animation: none;
  }
}
</style>
