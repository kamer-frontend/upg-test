<script setup lang="ts">
defineProps<{
  modelValue: string
  label?: string
  placeholder?: string
  id?: string
  rows?: number
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [v: string]
}>()
</script>

<template>
  <label class="field" :for="id">
    <span v-if="label" class="lab">{{ label }}</span>
    <textarea
      :id="id"
      class="ta"
      :rows="rows ?? 4"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
  </label>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.lab {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(210, 222, 250, 0.65);
}

.ta {
  width: 100%;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(8, 14, 28, 0.65);
  color: var(--text-strong);
  padding: 0.62rem 0.75rem;
  font: inherit;
  resize: vertical;
  min-height: 88px;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.ta::placeholder {
  color: rgba(200, 210, 235, 0.35);
}

.ta:focus {
  border-color: rgba(120, 180, 255, 0.55);
  box-shadow: 0 0 0 3px rgba(74, 144, 255, 0.18);
}
</style>
