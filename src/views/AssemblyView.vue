<script setup lang="ts">
import { computed, ref } from 'vue'
import AssemblyFormModal from '@/components/forms/AssemblyFormModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { formatDateTime } from '@/lib/format'
import { ASSEMBLY_STATUS_LABELS, SALE_STATUS_LABELS } from '@/lib/labels'
import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useUiStore } from '@/stores/ui'
import type { Assembly, Sale } from '@/types/domain'

const sales = useSalesStore()
const asm = useAssemblyStore()
const ui = useUiStore()

const q = ref('')
const st = ref<string>('__all')

const modalOpen = ref(false)
const activeAsm = ref<Assembly | null>(null)

const stOpts = [
  { value: '__all', label: 'All' },
  ...(Object.keys(ASSEMBLY_STATUS_LABELS) as Array<keyof typeof ASSEMBLY_STATUS_LABELS>).map(
    (k) => ({
      value: k,
      label: ASSEMBLY_STATUS_LABELS[k],
    }),
  ),
]

const rows = computed(() => {
  const qq = q.value.trim().toLowerCase()
  return asm.items
    .map((a) => ({ a, s: sales.byId.get(a.saleId) }))
    .filter(({ a, s }) => {
      if (!s) return false
      if (st.value !== '__all' && a.status !== st.value) return false
      if (!qq) return true
      return (
        s.id.toLowerCase().includes(qq) ||
        s.clientName.toLowerCase().includes(qq) ||
        (a.assemblerName ?? '').toLowerCase().includes(qq) ||
        s.phone.toLowerCase().includes(qq)
      )
    })
})

const activeSale = computed(() => {
  if (!activeAsm.value) return null
  return sales.byId.get(activeAsm.value.saleId) ?? null
})

function openRow(a: Assembly) {
  activeAsm.value = a
  modalOpen.value = true
}

async function savePayload(payload: { assemblerName: string; status: Assembly['status'] }) {
  if (!activeAsm.value) return
  await asm.assignAssembler(activeAsm.value.saleId, payload.assemblerName)
  await asm.setStatus(activeAsm.value.saleId, payload.status)
  ui.toast('Assembly updated.', 'success')
}

function salePill(st: Sale['status']) {
  if (st === 'completed') return 'ready'
  if (st === 'sent_to_assembly') return 'win'
  return 'busy'
}

function asmPill(st: Assembly['status']) {
  if (st === 'ready') return 'ready'
  if (st === 'windows_installed') return 'win'
  return 'busy'
}

async function removeOrphan(asmb: Assembly) {
  const s = sales.byId.get(asmb.saleId)
  const ok = await ui.confirm({
    title: 'Remove assembly row?',
    message: `Remove SBORKA link for ${asmb.saleId}${s ? ' (' + s.clientName + ')' : ''}?`,
  })
  if (!ok) return
  await asm.removeAssembly(asmb.id)
  ui.toast('Assembly row removed.', 'info')
}
</script>

<template>
  <section>
    <header class="toolbar">
      <div>
        <h1 class="ttl">Assembly (SBORKA)</h1>
        <p class="muted sub">
          Orders that reached assembly — synced with sales status (“Sent to Assembly”).
        </p>
      </div>
    </header>

    <div class="filters">
      <BaseInput v-model="q" class="grow" placeholder="Search order, client, assembler…" />
      <BaseSelect v-model="st" label="Assembly status" :options="stOpts" />
    </div>

    <div class="sheet">
      <div class="row head sticky">
        <span>Sale ID</span>
        <span>Client</span>
        <span>Seller</span>
        <span>Sale status</span>
        <span>Assembler</span>
        <span>Assembly</span>
        <span>Updated</span>
        <span class="act">Manage</span>
      </div>
      <TransitionGroup name="list" tag="div">
        <div v-for="{ a, s } in rows" :key="a.id" class="row body">
          <span class="mono">{{ s?.id }}</span>
          <span>
            <strong>{{ s?.clientName }}</strong>
            <br />
            <span class="muted small">{{ s?.phone }}</span>
          </span>
          <span>{{ s?.sellerName }}</span>
          <span>
            <span v-if="s" class="pill" :class="salePill(s.status)">{{ SALE_STATUS_LABELS[s.status] }}</span>
          </span>
          <span>{{ a.assemblerName ?? '—' }}</span>
          <span>
            <span class="pill" :class="asmPill(a.status)">{{ ASSEMBLY_STATUS_LABELS[a.status] }}</span>
          </span>
          <span class="muted small">{{ formatDateTime(a.updatedAt) }}</span>
          <span class="acts">
            <BaseButton type="button" variant="ghost" @click="openRow(a)">Assign / Status</BaseButton>
            <BaseButton type="button" variant="quiet" @click="removeOrphan(a)">Remove row</BaseButton>
          </span>
        </div>
      </TransitionGroup>
      <p v-if="rows.length === 0" class="empty muted">No assembly jobs match filters.</p>
    </div>

    <AssemblyFormModal
      :open="modalOpen"
      :sale="activeSale"
      :assembly="activeAsm"
      @close="modalOpen = false"
      @save="savePayload"
    />
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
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

.sheet {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  background: rgba(8, 14, 28, 0.45);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1.1fr 0.75fr 0.95fr 0.9fr 0.95fr 0.95fr auto;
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

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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

.busy {
  background: rgba(120, 180, 255, 0.12);
}

.win {
  background: rgba(200, 160, 255, 0.14);
}

.ready {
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
