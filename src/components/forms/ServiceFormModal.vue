<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { ServiceRecord, ServiceStatus } from '@/types/domain'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

const props = defineProps<{
  open: boolean
  edit?: ServiceRecord | null
}>()

const emit = defineEmits<{
  close: []
  saveNew: [
    payload: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ]
  saveEdit: [id: string, patch: Partial<ServiceRecord>]
}>()

const form = reactive({
  clientName: '',
  phone: '',
  problemDescription: '',
  takenBy: '',
  deviceDetails: '',
  status: 'accepted' as ServiceStatus,
})

watch(
  () => [props.open, props.edit] as const,
  ([open, row]) => {
    if (!open) return
    if (!row) {
      form.clientName = ''
      form.phone = ''
      form.problemDescription = ''
      form.takenBy = ''
      form.deviceDetails = ''
      form.status = 'accepted'
      return
    }
    form.clientName = row.clientName
    form.phone = row.phone
    form.problemDescription = row.problemDescription
    form.takenBy = row.takenBy
    form.deviceDetails = row.deviceDetails
    form.status = row.status
  },
  { immediate: true },
)

const stOpts = [
  { value: 'accepted', label: 'Accepted' },
  { value: 'in_repair', label: 'In Repair' },
  { value: 'done', label: 'Done' },
  { value: 'given_back', label: 'Given back' },
]

function submit() {
  if (
    !form.clientName.trim() ||
    !form.phone.trim() ||
    !form.takenBy.trim() ||
    !form.problemDescription.trim()
  ) {
    ui.toast('Fill in client, phone, problem, and taken by.', 'error')
    return
  }

  const base = {
    clientName: form.clientName.trim(),
    phone: form.phone.trim(),
    problemDescription: form.problemDescription.trim(),
    takenBy: form.takenBy.trim(),
    deviceDetails: form.deviceDetails.trim(),
    status: form.status,
  }

  if (props.edit) {
    emit('saveEdit', props.edit.id, base)
  } else {
    emit('saveNew', base)
  }
  emit('close')
}
</script>

<template>
  <BaseModal :open="open" :title="edit ? 'Edit repair ticket' : 'Incoming repair'" @close="emit('close')">
    <div class="grid">
      <BaseInput id="srv-client" v-model="form.clientName" label="Client name" />
      <BaseInput id="srv-phone" v-model="form.phone" label="Phone" type="tel" />
      <BaseInput id="srv-by" v-model="form.takenBy" label="Taken by (worker)" />
      <BaseSelect v-if="edit" id="srv-st" v-model="form.status" label="Status" :options="stOpts" />
      <BaseTextarea
        id="srv-prob"
        v-model="form.problemDescription"
        class="full"
        label="Problem description"
        :rows="4"
      />
      <BaseTextarea
        id="srv-dev"
        v-model="form.deviceDetails"
        class="full"
        label="Device details"
        :rows="3"
      />
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancel</BaseButton>
      <BaseButton @click="submit">{{ edit ? 'Save' : 'Add ticket' }}</BaseButton>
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

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
