import { ref, toRaw, watch, type Ref } from 'vue'

const STORAGE_PREFIX = 'finance:stock:'

/** 读取 JSON 持久化的本地偏好，异常或校验失败时回退默认值 */
export const readStoredValue = <T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => value is T
): T => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key)
    if (raw === null || raw === '') return fallback
    const parsed: unknown = JSON.parse(raw)
    if (isValid && !isValid(parsed)) return fallback
    return parsed as T
  } catch {
    return fallback
  }
}

/** 写入 JSON 持久化的本地偏好，忽略隐私模式或配额异常 */
export const writeStoredValue = (key: string, value: unknown): void => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(toRaw(value)))
  } catch {
    // 存储不可用时静默降级为内存状态
  }
}

/**
 * 创建会自动持久化到 localStorage 的响应式偏好状态。
 * 仅用于页面视图偏好（页签、筛选展开、视图模式等），不要保存敏感数据。
 */
export const useStoredState = <T>(
  key: string,
  defaultValue: T,
  isValid?: (value: unknown) => value is T
): Ref<T> => {
  const state = ref(readStoredValue(key, defaultValue, isValid)) as Ref<T>
  watch(
    state,
    (value) => {
      writeStoredValue(key, value)
    },
    { deep: true }
  )
  return state
}
