<script setup lang="ts">
import { computed, ref } from 'vue'
import SaleFormModal from '@/components/forms/SaleFormModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { formatDateTime, formatMoney } from '@/lib/format'
import { SALE_STATUS_LABELS } from '@/lib/labels'
import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useUiStore } from '@/stores/ui'
import type { Sale, SaleStatus } from '@/types/domain'

const sales = useSalesStore()
const assembly = useAssemblyStore()
const ui = useUiStore()

const q = ref('')
const statusFilter = ref<string>('__all')

const modalOpen = ref(false)
const editTarget = ref<Sale | null>(null)

const statusOpts = [
  { value: '__all', label: 'All statuses' },
  ...(['created', 'sent_to_assembly', 'completed'] as SaleStatus[]).map((v) => ({
    value: v,
    label: SALE_STATUS_LABELS[v],
  })),
]

const filtered = computed(() => {
  const qq = q.value.trim().toLowerCase()
  return sales.items.filter((s) => {
    if (statusFilter.value !== '__all' && s.status !== statusFilter.value) return false
    if (!qq) return true
    return (
      s.id.toLowerCase().includes(qq) ||
      s.clientName.toLowerCase().includes(qq) ||
      s.phone.toLowerCase().includes(qq) ||
      s.sellerName.toLowerCase().includes(qq) ||
      (s.assignedAssemblerName ?? '').toLowerCase().includes(qq)
    )
  })
})

function openNew() {
  editTarget.value = null
  modalOpen.value = true
}

function openEdit(row: Sale) {
  editTarget.value = row
  modalOpen.value = true
}

async function sendAsm(row: Sale) {
  if (row.status !== 'created') return
  await sales.sendToAssembly(row.id)
  ui.toast('Order sent to assembly queue.', 'success')
}

async function onSaveNew(payload: Omit<Sale, 'id' | 'createdAt' | 'status'>) {
  sales.addSale(payload)
  ui.toast('Sale created.', 'success')
}

async function onSaveEdit(id: string, patch: Partial<Sale>) {
  const prev = sales.byId.get(id)
  await sales.updateSale(id, patch)
  if (
    patch.status === 'sent_to_assembly' &&
    prev &&
    prev.status === 'created'
  ) {
    await assembly.ensureForSale(id)
  }
  if (patch.status === 'sent_to_assembly' || patch.status === 'completed') {
    /* no-op — assembly completion handled in assembly module */
  }
  ui.toast('Sale updated.', 'success')
}

async function remove(row: Sale) {
  const ok = await ui.confirm({
    title: 'Delete sale?',
    message: `Permanently remove ${row.id} for ${row.clientName}? Linked assembly rows are removed.`,
  })
  if (!ok) return
  await sales.removeSale(row.id)
  ui.toast('Sale deleted.', 'info')
}

function badgeCls(st: SaleStatus) {
  if (st === 'completed') return 'ok'
  if (st === 'sent_to_assembly') return 'warm'
  return 'idle'
}
</script>

<template>
  <section>
    <header class="toolbar">
      <div>
        <h1 class="ttl">Sales</h1>
        <p class="muted sub">Paperless intake with assembly handoff.</p>
      </div>
      <BaseButton @click="openNew">+ New sale</BaseButton>
    </header>

    <div class="filters">
      <BaseInput
        v-model="q"
        class="grow"
        placeholder="Search client, phone, seller, assembler, ID…"
      />
      <BaseSelect v-model="statusFilter" label="Filter" class="narrow" :options="statusOpts" />
    </div>

    <div class="sheet">
      <div class="row head sticky">
        <span>Order</span>
        <span>Client</span>
        <span>Specs</span>
        <span>Total</span>
        <span>Seller</span>
        <span>Assembler</span>
        <span>When</span>
        <span>Status</span>
        <span class="act">Actions</span>
      </div>
      <TransitionGroup name="list" tag="div">
        <div v-for="s in filtered" :key="s.id" class="row body">
          <span class="mono">{{ s.id }}</span>
          <span>
            <strong>{{ s.clientName }}</strong>
            <br />
            <span class="muted small">{{ s.phone }}</span>
          </span>
          <span class="spec">{{ s.specs.map((x) => x.label + ': ' + x.value).join(' · ') }}</span>
          <span>{{ formatMoney(s.totalPrice) }}</span>
          <span>{{ s.sellerName }}</span>
          <span class="muted">{{ s.assignedAssemblerName ?? '—' }}</span>
          <span class="muted small">{{ formatDateTime(s.createdAt) }}</span>
          <span>
            <span class="pill" :class="badgeCls(s.status)">{{ SALE_STATUS_LABELS[s.status] }}</span>
          </span>
          <span class="acts">
            <BaseButton variant="quiet" type="button" @click="openEdit(s)">Edit</BaseButton>
            <BaseButton
              v-if="s.status === 'created'"
              type="button"
              variant="ghost"
              @click="sendAsm(s)"
            >
              → Assembly
            </BaseButton>
            <BaseButton variant="danger" type="button" @click="remove(s)">Delete</BaseButton>
          </span>
        </div>
      </TransitionGroup>
      <p v-if="filtered.length === 0" class="empty muted">No sales match filters.</p>
    </div>

    <SaleFormModal
      :open="modalOpen"
      :edit="editTarget"
      @close="modalOpen = false"
      @save-new="onSaveNew"
      @save-edit="onSaveEdit"
    />
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.ttl {
  font-size: clamp(1.35rem, 2.5vw, 1.72rem);
  font-weight: 760;
}

.sub {
  margin-top: 0.25rem;
}

.filters {
  display: flex;
  gap: 0.85rem;
  flex-wrap: wrap;
  align-items: end;
  margin-bottom: 0.85rem;
}

.grow {
  flex: 2;
  min-width: 220px;
}

.narrow :deep(.field) {
  min-width: 180px;
}

.sheet {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  background: rgba(8, 14, 28, 0.45);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1.1fr 1.35fr 0.72fr 0.78fr 0.78fr 1fr 0.92fr auto;
  gap: 0.65rem;
  padding: 0.72rem 0.85rem;
  align-items: start;
  font-size: 0.9rem;
}

@media (max-width: 1100px) {
  .row {
    grid-template-columns: 1fr 1fr;
  }

  .row.head {
    display: none;
  }

  .row.body {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  .acts {
    grid-column: 1 / -1;
  }
}

.head {
  background: rgba(255, 255, 255, 0.05);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(200, 214, 245, 0.55);
}

.sticky {
  position: sticky;
  top: 0;
  backdrop-filter: blur(8px);
  z-index: 1;
}

.body:hover {
  background: rgba(255, 255, 255, 0.035);
}

.spec {
  color: rgba(220, 230, 252, 0.75);
}

.mono {
  font-family:
    ui-monospace,
    SFMono-Regular,
    Menlo,
    Monaco,
    Consolas,
    monospace;
  font-size: 0.82rem;
  color: rgba(180, 210, 255, 0.92);
}

.pill {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 650;
}

.idle {
  background: rgba(120, 180, 255, 0.12);
}

.warm {
  background: rgba(255, 200, 120, 0.14);
}

.ok {
  background: rgba(100, 220, 160, 0.14);
}

.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  justify-content: flex-end;
}

.empty {
  padding: 1.25rem;
  text-align: center;
}

.list-move,
.list-enter-active,
.list-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.small {
  font-size: 0.82rem;
}
</style>
