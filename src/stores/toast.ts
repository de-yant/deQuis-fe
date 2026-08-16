import { defineStore } from 'pinia'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: number
  type: ToastType
  title: string
  message: string
  duration: number
}

let nextId = 1

export const useToastStore = defineStore('toast', {
  state: () => ({
    toasts: [] as ToastItem[]
  }),
  actions: {
    add(t: Partial<ToastItem> & { type: ToastType }): number {
      const id = nextId++
      const item: ToastItem = {
        id,
        type: t.type,
        title: t.title || '',
        message: t.message || '',
        duration: t.duration ?? 3500
      }
      this.toasts.push(item)
      if (item.duration > 0) {
        setTimeout(() => this.remove(id), item.duration)
      }
      return id
    },
    remove(id: number) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },
    clear() {
      this.toasts = []
    }
  }
})

export const toast = {
  success(title?: string, message = '') {
    return useToastStore().add({ type: 'success', title: title || 'Success', message })
  },
  error(title?: string, message = '') {
    return useToastStore().add({ type: 'error', title: title || 'Failed', message })
  },
  info(title?: string, message = '') {
    return useToastStore().add({ type: 'info', title: title || 'Info', message })
  },
  warning(title?: string, message = '') {
    return useToastStore().add({ type: 'warning', title: title || 'Notice', message })
  }
}
