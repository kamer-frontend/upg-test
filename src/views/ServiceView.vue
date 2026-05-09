<script setup lang="ts">
import { computed, ref } from 'vue'
import ServiceFormModal from '@/components/forms/ServiceFormModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { formatDateTime } from '@/lib/format'
import { SERVICE_STATUS_LABELS } from '@/lib/labels'
import { useServiceStore } from '@/stores/service'
import { useUiStore } from '@/stores/ui'
import type { ServiceRecord, ServiceStatus } from '@/types/domain'

const service = useServiceStore()
const ui = useUiStore()

const q = ref('')
const st = ref<string>('__all')

const modalOpen = ref(false)
const editRow = ref<ServiceRecord | null>(null)

const stOpts = [
  { value: '__all', label: 'All statuses' },
  ...(Object.keys(SERVICE_STATUS_LABELS) as ServiceStatus[]).map((v) => ({
    value: v,
    label: SERVICE_STATUS_LABELS[v],
  })),
]

const filtered = computed(() => {
  const qq = q.value.trim().toLowerCase()
  return service.items.filter((r) => {
    if (st.value !== '__all' && r.status !== st.value) return false
    if (!qq) return true
    return (
      r.id.toLowerCase().includes(qq) ||
      r.clientName.toLowerCase().includes(qq) ||
      r.phone.toLowerCase().includes(qq) ||
      r.takenBy.toLowerCase().includes(qq) ||
      r.problemDescription.toLowerCase().includes(qq)
    )
  })
})

function openNew() {
  editRow.value = null
  modalOpen.value = true
}

function openEdit(row: ServiceRecord) {
  editRow.value = row
  modalOpen.value = true
}

function onSaveNew(
  payload: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>,
) {
  service.add(payload)
  ui.toast('Repair ticket logged.', 'success')
}

async function onSaveEdit(id: string, patch: Partial<ServiceRecord>) {
  await service.update(id, patch)
  ui.toast('Ticket updated.', 'success')
}

async function remove(row: ServiceRecord) {
  const ok = await ui.confirm({
    title: 'Delete service ticket?',
    message: `Remove ${row.id} for ${row.clientName}?`,
  })
  if (!ok) return
  await service.remove(row.id)
  ui.toast('Ticket removed.', 'info')
}

function pill(st: ServiceStatus) {
  if (st === 'given_back') return 'ok'
  if (st === 'done') return 'win'
  if (st === 'in_repair') return 'busy'
  return 'idle'
}
</script>

<template>
  <section>
    <header class="toolbar">
      <div>
        <h1 class="ttl">Service & repairs</h1>
        <p class="muted sub">Intake desk + bench workflow with clear status checkpoints.</p>
      </div>
      <BaseButton @click="openNew">+ Add repair</BaseButton>
    </header>

    <div class="filters">
      <BaseInput v-model="q" class="grow" placeholder="Search ticket, client, worker, notes…" />
      <BaseSelect v-model="st" label="Status" :options="stOpts" />
    </div>

    <div class="sheet">
      <div class="row head sticky">
        <span>Ticket</span>
        <span>Client</span>
        <span>Problem</span>
        <span>Device</span>
        <span>Taken by</span>
        <span>Status</span>
        <span>Updated</span>
        <span class="act">Actions</span>
      </div>
      <TransitionGroup name="list" tag="div">
        <div v-for="r in filtered" :key="r.id" class="row body">
          <span class="mono">{{ r.id }}</span>
          <span>
            <strong>{{ r.clientName }}</strong><br /><span class="muted small">{{ r.phone }}</span>
          </span>
          <span class="clip">{{ r.problemDescription }}</span>
          <span class="clip muted">{{ r.deviceDetails }}</span>
          <span>{{ r.takenBy }}</span>
          <span>
            <span class="pill" :class="pill(r.status)">{{ SERVICE_STATUS_LABELS[r.status] }}</span>
          </span>
          <span class="muted small">{{ formatDateTime(r.updatedAt) }}</span>
          <span class="acts">
            <BaseButton type="button" variant="quiet" @click="openEdit(r)">Edit</BaseButton>
            <BaseButton type="button" variant="danger" @click="remove(r)">Delete</BaseButton>
          </span>
        </div>
      </TransitionGroup>
      <p v-if="filtered.length === 0" class="empty muted">No repairs match filters.</p>
    </div>

    <ServiceFormModal
      :open="modalOpen"
      :edit="editRow"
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

.sheet {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  background: rgba(8, 14, 28, 0.45);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr 0.95fr 0.72fr 0.85fr 0.92fr auto;
  gap: 0.65rem;
  padding: 0.72rem 0.85rem;
  align-items: start;
  font-size: 0.88rem;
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
}

.body:hover {
  background: rgba(255, 255, 255, 0.035);
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.82rem;
}

.clip {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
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

.busy {
  background: rgba(255, 200, 120, 0.14);
}

.win {
  background: rgba(200, 160, 255, 0.14);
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

.small {
  font-size: 0.82rem;
}
</style>
