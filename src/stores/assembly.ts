import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { idbGet, idbSet } from '@/lib/idb'
import { createId } from '@/lib/ids'
import type { Assembly, AssemblyStatus } from '@/types/domain'
import { KEY_ASSEMBLIES } from './persistenceKeys'

export const useAssemblyStore = defineStore('assembly', () => {
  const items = ref<Assembly[]>([])

  const bySaleId = computed(() => {
    const m = new Map<string, Assembly>()
    for (const a of items.value) m.set(a.saleId, a)
    return m
  })

  async function hydrate() {
    const data = await idbGet<Assembly[]>(KEY_ASSEMBLIES)
    items.value = Array.isArray(data) ? data : []
  }

  async function persist() {
    await idbSet(KEY_ASSEMBLIES, items.value)
  }

  /** Ensures assembly row exists when sale is sent to SBORKA */
  async function ensureForSale(saleId: string) {
    const existing = items.value.some((x) => x.saleId === saleId)
    if (existing) return
    const { useSalesStore } = await import('./sales')
    const sale = useSalesStore().byId.get(saleId)
    const fromSeller = sale?.assignedAssemblerName?.trim()
    const row: Assembly = {
      id: createId('ASM'),
      saleId,
      assemblerName: fromSeller && fromSeller.length > 0 ? fromSeller : null,
      status: 'in_progress',
      updatedAt: new Date().toISOString(),
    }
    items.value = [row, ...items.value]
    await persist()
  }

  async function assignAssembler(saleId: string, name: string) {
    const i = items.value.findIndex((x) => x.saleId === saleId)
    if (i === -1) return
    const prev = items.value[i]!
    const n = name.trim()
    const next: Assembly = {
      ...prev,
      assemblerName: n === '' ? null : n,
      updatedAt: new Date().toISOString(),
    }
    items.value[i] = next
    await persist()
  }

  async function setStatus(saleId: string, status: AssemblyStatus) {
    const i = items.value.findIndex((x) => x.saleId === saleId)
    if (i === -1) return
    const prev = items.value[i]!
    const next: Assembly = {
      ...prev,
      status,
      updatedAt: new Date().toISOString(),
    }
    items.value[i] = next
    await persist()
    if (status === 'ready') {
      const { useSalesStore } = await import('./sales')
      const sale = useSalesStore()
      const s = sale.byId.get(saleId)
      if (s && s.status === 'sent_to_assembly') {
        await sale.updateSale(saleId, { status: 'completed' })
      }
    }
  }

  async function removeBySaleId(saleId: string) {
    items.value = items.value.filter((x) => x.saleId !== saleId)
    await persist()
  }

  async function removeAssembly(id: string) {
    items.value = items.value.filter((x) => x.id !== id)
    await persist()
  }

  function replaceAll(next: Assembly[]) {
    items.value = next
    void persist()
  }

  /** Active workflow: assembly not marked ready yet */
  function activeCount() {
    return items.value.filter((a) => a.status !== 'ready').length
  }

  return {
    items,
    bySaleId,
    hydrate,
    persist,
    ensureForSale,
    assignAssembler,
    setStatus,
    removeBySaleId,
    removeAssembly,
    replaceAll,
    activeCount,
  }
})
