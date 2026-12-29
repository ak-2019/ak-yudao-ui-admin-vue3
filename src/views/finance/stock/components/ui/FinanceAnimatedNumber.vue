<template>
  <span class="finance-animated-number">{{ displayText }}</span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

defineOptions({ name: 'FinanceAnimatedNumber' })

const props = withDefaults(
  defineProps<{
    value?: number | null
    formatter?: (value: number | null | undefined) => string
    duration?: number
  }>(),
  { value: undefined, formatter: undefined, duration: 420 }
)

const current = ref<number | null | undefined>(props.value)
let animationFrame = 0

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const displayText = computed(() => {
  if (props.formatter) {
    return props.formatter(current.value)
  }
  return current.value === null || current.value === undefined ? '--' : String(current.value)
})

const stopAnimation = () => {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame)
    animationFrame = 0
  }
}

watch(
  () => props.value,
  (next, previous) => {
    stopAnimation()
    const target = typeof next === 'number' ? next : null
    if (target === null || !Number.isFinite(target) || prefersReducedMotion() || props.duration <= 0) {
      current.value = next
      return
    }
    const startValue = typeof previous === 'number' && Number.isFinite(previous) ? previous : target
    if (startValue === target) {
      current.value = target
      return
    }
    if (typeof requestAnimationFrame !== 'function') {
      current.value = target
      return
    }
    const startedAt = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / props.duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      current.value = startValue + (target - startValue) * eased
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step)
      } else {
        current.value = target
        animationFrame = 0
      }
    }
    animationFrame = requestAnimationFrame(step)
  }
)

onBeforeUnmount(stopAnimation)
</script>

<style scoped>
.finance-animated-number {
  font-variant-numeric: tabular-nums;
}
</style>
