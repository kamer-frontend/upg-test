import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { idbGet, idbSet } from '@/lib/idb'
import { createId } from '@/lib/ids'
import type { PcSpec, Sale, SaleStatus } from '@/types/domain'
import { KEY_SALES } from './persistenceKeys'

function normalizeAssignedAssembler(v: unknown): string | null {
  if (v == null) return null
  const t = String(v).trim()
  return t === '' ? null : t
}

export const useSalesStore = defineStore('sales', () => {
  const items = ref<Sale[]>([])

  const byId = computed(() => {
    const m = new Map<string, Sale>()
    for (const s of items.value) m.set(s.id, s)
    return m
  })

  async function hydrate() {
    const data = await idbGet<Sale[]>(KEY_SALES)
    const list = Array.isArray(data) ? data : []
    items.value = list.map((row) => {
      const s = row as Sale
      return {
        ...s,
        assignedAssemblerName: normalizeAssignedAssembler(s.assignedAssemblerName),
      }
    })
  }

  async function persist() {
    await idbSet(KEY_SALES, items.value)
  }

  function addSale(input: Omit<Sale, 'id' | 'createdAt' | 'status'>) {
    const sale: Sale = {
      ...input,
      assignedAssemblerName: normalizeAssignedAssembler(input.assignedAssemblerName),
      id: createId('ORD'),
      createdAt: new Date().toISOString(),
      status: 'created',
    }
    items.value = [sale, ...items.value]
    void persist()
    return sale
  }

  async function updateSale(id: string, patch: Partial<Sale>) {
    const i = items.value.findIndex((s) => s.id === id)
    if (i === -1) return
    const prev = items.value[i]!
    const merged = { ...prev, ...patch }
    const next: Sale = {
      ...merged,
      assignedAssemblerName:
        patch.assignedAssemblerName !== undefined
          ? normalizeAssignedAssembler(patch.assignedAssemblerName)
          : merged.assignedAssemblerName,
    }
    items.value[i] = next
    await persist()

    if (Object.prototype.hasOwnProperty.call(patch, 'assignedAssemblerName')) {
      const { useAssemblyStore } = await import('./assembly')
      const asm = useAssemblyStore()
      if (asm.bySaleId.has(id)) {
        await asm.assignAssembler(id, next.assignedAssemblerName ?? '')
      }
    }
  }

  async function updateSpecs(id: string, specs: PcSpec[]) {
    await updateSale(id, { specs })
  }

  async function setSaleStatus(id: string, status: SaleStatus) {
    await updateSale(id, { status })
  }

  async function sendToAssembly(saleId: string) {
    const sale = byId.value.get(saleId)
    if (!sale || sale.status !== 'created') return
    await updateSale(saleId, { status: 'sent_to_assembly' })
    const { useAssemblyStore } = await import('./assembly')
    await useAssemblyStore().ensureForSale(saleId)
  }

  async function removeSale(id: string) {
    const { useAssemblyStore } = await import('./assembly')
    await useAssemblyStore().removeBySaleId(id)
    items.value = items.value.filter((s) => s.id !== id)
    await persist()
  }

  function replaceAll(next: Sale[]) {
    items.value = next
    void persist()
  }

  function salesCountForLocalDay(d: Date) {
    const y = d.getFullYear()
    const m = d.getMonth()
    const day = d.getDate()
    return items.value.filter((s) => {
      const t = new Date(s.createdAt)
      return (
        t.getFullYear() === y && t.getMonth() === m && t.getDate() === day
      )
    }).length
  }

  return {
    items,
    byId,
    hydrate,
    persist,
    addSale,
    updateSale,
    updateSpecs,
    setSaleStatus,
    sendToAssembly,
    removeSale,
    replaceAll,
    salesCountForLocalDay,
  }
})
