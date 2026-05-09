<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Assembly, AssemblyStatus, Sale } from '@/types/domain'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
const props = defineProps<{
  open: boolean
  sale: Sale | null
  assembly: Assembly | null
}>()

const emit = defineEmits<{
  close: []
  save: [payload: { assemblerName: string; status: AssemblyStatus }]
}>()

const form = reactive({
  assemblerName: '',
  status: 'in_progress' as AssemblyStatus,
})

watch(
  () => [props.open, props.assembly] as const,
  ([open, asm]) => {
    if (!open || !asm) return
    form.assemblerName = asm.assemblerName ?? ''
    form.status = asm.status
  },
  { immediate: true },
)

const asmOpts = [
  { value: 'in_progress', label: 'In Progress' },
  { value: 'windows_installed', label: 'Windows Installed' },
  { value: 'ready', label: 'Ready' },
]

function specsSummary(specs: { label: string; value: string }[]) {
  return specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`).join(' · ')
}

function submit() {
  emit('save', {
    assemblerName: form.assemblerName.trim(),
    status: form.status,
  })
  emit('close')
}
</script>

<template>
  <BaseModal :open="open" title="Assembly (SBORKA)" @close="emit('close')">
    <div v-if="sale && assembly" class="sum">
      <p class="id"><span class="k">Order</span> {{ sale.id }}</p>
      <p class="kline">{{ sale.clientName }} · {{ sale.phone }}</p>
      <p class="muted small">{{ specsSummary(sale.specs) }}</p>
    </div>
    <div v-else class="muted">No order selected.</div>

    <div class="fields">
      <BaseInput id="asm-name" v-model="form.assemblerName" label="Assembler name" />
      <BaseSelect id="asm-st" v-model="form.status" label="Status" :options="asmOpts" />
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Close</BaseButton>
      <BaseButton :disabled="!assembly" @click="submit">Save</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.sum {
  margin-bottom: 1rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.id {
  font-weight: 700;
  letter-spacing: 0.03em;
  margin-bottom: 0.35rem;
}

.k {
  display: inline-block;
  margin-right: 0.35rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(200, 214, 245, 0.45);
}

.kline {
  color: rgba(232, 240, 255, 0.88);
}

.small {
  font-size: 0.82rem;
  margin-top: 0.35rem;
}

.fields {
  display: grid;
  gap: 0.85rem;
}
</style>
