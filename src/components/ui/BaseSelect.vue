<script setup lang="ts">
export interface SelectOption {
  value: string
  label: string
}

defineProps<{
  modelValue: string
  label?: string
  options: SelectOption[]
  id?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [v: string]
}>()
</script>

<template>
  <label class="field" :for="id">
    <span v-if="label" class="lab">{{ label }}</span>
    <div class="sel-wrap">
      <select
        :id="id"
        class="sel"
        :value="modelValue"
        :disabled="disabled"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="o in options" :key="o.value" :value="o.value">
          {{ o.label }}
        </option>
      </select>
    </div>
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

.sel-wrap {
  position: relative;
}

.sel {
  width: 100%;
  appearance: none;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(8, 14, 28, 0.65);
  color: var(--text-strong);
  padding: 0.62rem 2.25rem 0.62rem 0.75rem;
  font: inherit;
  outline: none;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.sel:focus {
  border-color: rgba(120, 180, 255, 0.55);
  box-shadow: 0 0 0 3px rgba(74, 144, 255, 0.18);
}

.sel-wrap::after {
  content: '▾';
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 0.75rem;
  opacity: 0.55;
}
</style>
