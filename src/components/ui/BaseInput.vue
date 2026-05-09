<script setup lang="ts">
defineProps<{
  modelValue: string | number | null | undefined
  label?: string
  type?: string
  placeholder?: string
  id?: string
  autocomplete?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [v: string]
}>()
</script>

<template>
  <label class="field" :for="id">
    <span v-if="label" class="lab">{{ label }}</span>
    <input
      :id="id"
      class="inp"
      :type="type ?? 'text'"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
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

.inp {
  width: 100%;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(8, 14, 28, 0.65);
  color: var(--text-strong);
  padding: 0.62rem 0.75rem;
  font: inherit;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.inp::placeholder {
  color: rgba(200, 210, 235, 0.35);
}

.inp:focus {
  border-color: rgba(120, 180, 255, 0.55);
  box-shadow: 0 0 0 3px rgba(74, 144, 255, 0.18);
}

.inp:disabled {
  opacity: 0.45;
}
</style>
