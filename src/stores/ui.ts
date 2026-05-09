import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  message: string
  type: ToastType
}

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<ToastItem[]>([])
  let toastSeq = 0

  const confirmOpen = ref(false)
  const confirmTitle = ref('')
  const confirmMessage = ref('')
  let confirmResolver: ((v: boolean) => void) | null = null

  function toast(message: string, type: ToastType = 'info') {
    const id = `t-${Date.now()}-${++toastSeq}`
    const item: ToastItem = { id, message, type }
    toasts.value = [...toasts.value, item]
    window.setTimeout(() => dismissToast(id), 4200)
  }

  function dismissToast(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function confirm(opts: { title: string; message: string }) {
    return new Promise<boolean>((resolve) => {
      confirmTitle.value = opts.title
      confirmMessage.value = opts.message
      confirmResolver = resolve
      confirmOpen.value = true
    })
  }

  function resolveConfirm(ok: boolean) {
    confirmOpen.value = false
    confirmResolver?.(ok)
    confirmResolver = null
  }

  return {
    toasts,
    toast,
    dismissToast,
    confirmOpen,
    confirmTitle,
    confirmMessage,
    confirm,
    resolveConfirm,
  }
})
