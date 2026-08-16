import { defineStore } from 'pinia'
import { markRaw } from 'vue'
import type { Component } from 'vue'

export interface ModalOptions {
  title?: string
  width?: string
  props?: Record<string, unknown>
  onClose?: () => void
}

export interface ModalEntry extends ModalOptions {
  id: number
  component: Component
}

let nextId = 1

export const useModalStore = defineStore('modal', {
  state: () => ({
    modals: [] as ModalEntry[]
  }),
  actions: {
    openModal(component: Component, options: ModalOptions = {}): number {
      const id = nextId++
      this.modals.push({
        id,
        component: markRaw(component),
        title: options.title,
        width: options.width,
        props: options.props,
        onClose: options.onClose
      })
      return id
    },
    closeModal(id: number) {
      const idx = this.modals.findIndex((m) => m.id === id)
      if (idx >= 0) {
        const [entry] = this.modals.splice(idx, 1)
        entry.onClose?.()
      }
    },
    closeAllModals() {
      for (const m of [...this.modals]) this.closeModal(m.id)
    }
  }
})

export function openModal(component: Component, options: ModalOptions = {}): number {
  return useModalStore().openModal(component, options)
}

export function closeModal() {
  useModalStore().closeAllModals()
}
