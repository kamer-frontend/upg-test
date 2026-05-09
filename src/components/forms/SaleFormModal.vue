<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { PcSpec, Sale, SaleStatus } from '@/types/domain'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

const props = defineProps<{
  open: boolean
  edit?: Sale | null
}>()

const emit = defineEmits<{
  close: []
  saveNew: [
    payload: Omit<Sale, 'id' | 'createdAt' | 'status'>,
  ]
  saveEdit: [id: string, patch: Partial<Sale>],
}>()

const form = reactive({
  clientName: '',
  phone: '',
  sellerName: '',
  assignedAssemblerName: '',
  totalPrice: '' as string | number,
  status: 'created' as SaleStatus,
  specs: [{ label: 'CPU', value: '' }] as PcSpec[],
})

watch(
  () => [props.open, props.edit] as const,
  ([open, sale]) => {
    if (!open) return
    if (!sale) {
      form.clientName = ''
      form.phone = ''
      form.sellerName = ''
      form.assignedAssemblerName = ''
      form.totalPrice = ''
      form.status = 'created'
      form.specs = [
        { label: 'CPU', value: '' },
        { label: 'GPU', value: '' },
        { label: 'RAM', value: '' },
        { label: 'SSD', value: '' },
      ]
      return
    }
    form.clientName = sale.clientName
    form.phone = sale.phone
    form.sellerName = sale.sellerName
    form.assignedAssemblerName = sale.assignedAssemblerName ?? ''
    form.totalPrice = sale.totalPrice
    form.status = sale.status
    form.specs = sale.specs.length
      ? sale.specs.map((s) => ({ ...s }))
      : [{ label: 'CPU', value: '' }]
  },
  { immediate: true },
)

function addSpec() {
  form.specs.push({ label: 'Part', value: '' })
}

function removeSpec(i: number) {
  if (form.specs.length <= 1) return
  form.specs.splice(i, 1)
}

function normalizedSpecs(): PcSpec[] {
  return form.specs
    .map((x) => ({ label: x.label.trim(), value: x.value.trim() }))
    .filter((x) => x.label || x.value)
}

function parsePrice(): number {
  const n = Number(String(form.totalPrice).replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

function submit() {
  const payloadBase = {
    clientName: form.clientName.trim(),
    phone: form.phone.trim(),
    specs: normalizedSpecs(),
    totalPrice: parsePrice(),
    sellerName: form.sellerName.trim(),
    assignedAssemblerName: form.assignedAssemblerName.trim()
      ? form.assignedAssemblerName.trim()
      : null,
  } satisfies Omit<Sale, 'id' | 'createdAt' | 'status'>
  if (!payloadBase.clientName || !payloadBase.phone || !payloadBase.sellerName) {
    ui.toast('Fill in client name, phone, and seller.', 'error')
    return
  }
  if (props.edit) {
    emit('saveEdit', props.edit.id, {
      ...payloadBase,
      status: form.status,
    })
    emit('close')
    return
  }
  emit('saveNew', payloadBase)
  emit('close')
}

const saleStatusOpts = [
  { value: 'created', label: 'Created' },
  { value: 'sent_to_assembly', label: 'Sent to Assembly' },
  { value: 'completed', label: 'Completed' },
]
</script>

<template>
  <BaseModal
    :open="open"
    :title="edit ? 'Edit sale' : 'New sale'"
    size="lg"
    @close="emit('close')"
  >
    <div class="grid">
      <BaseInput id="sf-client" v-model="form.clientName" label="Client name" />
      <BaseInput id="sf-phone" v-model="form.phone" label="Phone" type="tel" />
      <BaseInput id="sf-seller" v-model="form.sellerName" label="Seller name" />
      <BaseInput
        id="sf-asm"
        v-model="form.assignedAssemblerName"
        label="Assigned assembler"
        placeholder="Kimga topshiriladi / SBORKA"
      />
      <BaseInput
        id="sf-price"
        v-model="form.totalPrice"
        label="Total price (USD)"
        type="number"
        min="0"
      />
      <div v-if="edit" class="full">
        <BaseSelect id="sf-status" v-model="form.status" label="Status" :options="saleStatusOpts" />
      </div>

      <div class="full specs">
        <div class="row-h">
          <span class="sub">PC specifications</span>
          <BaseButton type="button" variant="ghost" @click="addSpec">+ Add line</BaseButton>
        </div>
        <div class="spec-grid">
          <div v-for="(row, idx) in form.specs" :key="idx" class="spec-row">
            <BaseInput v-model="row.label" placeholder="Label (CPU, GPU…)" />
            <BaseInput v-model="row.value" placeholder="Value" />
            <BaseButton
              type="button"
              variant="quiet"
              :disabled="form.specs.length <= 1"
              @click="removeSpec(idx)"
            >
              Remove
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancel</BaseButton>
      <BaseButton @click="submit">{{ edit ? 'Save' : 'Create sale' }}</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.full {
  grid-column: 1 / -1;
}

.specs {
  margin-top: 0.25rem;
}

.row-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.sub {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(210, 222, 250, 0.55);
}

.spec-grid {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.spec-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 0.55rem;
  align-items: end;
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .spec-row {
    grid-template-columns: 1fr;
  }
}
</style>
