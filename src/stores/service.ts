import { defineStore } from 'pinia'
import { ref } from 'vue'
import { idbGet, idbSet } from '@/lib/idb'
import { createId } from '@/lib/ids'
import type { ServiceRecord, ServiceStatus } from '@/types/domain'
import { KEY_SERVICES } from './persistenceKeys'

export const useServiceStore = defineStore('service', () => {
  const items = ref<ServiceRecord[]>([])

  async function hydrate() {
    const data = await idbGet<ServiceRecord[]>(KEY_SERVICES)
    items.value = Array.isArray(data) ? data : []
  }

  async function persist() {
    await idbSet(KEY_SERVICES, items.value)
  }

  function add(input: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date().toISOString()
    const row: ServiceRecord = {
      ...input,
      id: createId('SRV'),
      createdAt: now,
      updatedAt: now,
    }
    items.value = [row, ...items.value]
    void persist()
    return row
  }

  async function update(
    id: string,
    patch: Partial<Omit<ServiceRecord, 'id'>>,
  ) {
    const i = items.value.findIndex((x) => x.id === id)
    if (i === -1) return
    const prev = items.value[i]!
    const next: ServiceRecord = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    items.value[i] = next
    await persist()
  }

  async function setStatus(id: string, status: ServiceStatus) {
    await update(id, { status })
  }

  async function remove(id: string) {
    items.value = items.value.filter((x) => x.id !== id)
    await persist()
  }

  function replaceAll(next: ServiceRecord[]) {
    items.value = next
    void persist()
  }

  function inProgressCount() {
    return items.value.filter(
      (x) => x.status === 'accepted' || x.status === 'in_repair',
    ).length
  }

  return {
    items,
    hydrate,
    persist,
    add,
    update,
    setStatus,
    remove,
    replaceAll,
    inProgressCount,
  }
})
