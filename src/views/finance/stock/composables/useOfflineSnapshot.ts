import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useUserStore } from '@/store/modules/user'

export interface OfflineSnapshot<T> {
  savedAt: number
  data: T
}

const STORAGE_PREFIX = 'stock-offline-snapshot:'

// 按当前登录用户隔离离线快照，避免同一浏览器切换账号后看到上一用户的数据
const resolveStorageKey = (key: string): string => {
  let userId: number | undefined
  try {
    userId = useUserStore().user?.id
  } catch {
    userId = undefined
  }
  return `${STORAGE_PREFIX}${userId ? userId : 'anonymous'}:${key}`
}

export const saveOfflineSnapshot = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(
      resolveStorageKey(key),
      JSON.stringify({ savedAt: Date.now(), data } satisfies OfflineSnapshot<T>)
    )
  } catch {
    // 本地存储不可用或超限时忽略，不影响在线功能
  }
}

export const readOfflineSnapshot = <T>(key: string): OfflineSnapshot<T> | null => {
  try {
    const raw = localStorage.getItem(resolveStorageKey(key))
    if (!raw) return null
    const parsed = JSON.parse(raw) as OfflineSnapshot<T>
    if (!parsed || typeof parsed.savedAt !== 'number' || parsed.data === undefined) return null
    return parsed
  } catch {
    return null
  }
}

export const useOnlineStatus = () => {
  const online = ref(typeof navigator === 'undefined' ? true : navigator.onLine)
  const update = () => {
    online.value = navigator.onLine
  }
  onMounted(() => {
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('online', update)
    window.removeEventListener('offline', update)
  })
  return { online }
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const canInstall = ref(false)
let deferredPrompt: InstallPromptEvent | null = null
let installPromptInitialized = false

const initInstallPrompt = () => {
  if (installPromptInitialized || typeof window === 'undefined') return
  installPromptInitialized = true
  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault()
    deferredPrompt = event as InstallPromptEvent
    canInstall.value = true
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    canInstall.value = false
  })
}

initInstallPrompt()

export const usePwaInstall = () => {
  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice.catch(() => null)
    deferredPrompt = null
    canInstall.value = false
    return choice?.outcome === 'accepted'
  }
  return { canInstall, install }
}
