<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'button' | 'submit'
    variant?: 'primary' | 'ghost' | 'danger' | 'quiet'
    disabled?: boolean
    block?: boolean
  }>(),
  {
    type: 'button',
    variant: 'primary',
    disabled: false,
    block: false,
  },
)
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[variant, { block }]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn {
  font: inherit;
  cursor: pointer;
  border: none;
  border-radius: 10px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    background 0.2s ease,
    color 0.2s ease,
    opacity 0.2s ease;
}

.btn:active:not(:disabled) {
  transform: translateY(1px);
}

.btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.primary {
  color: #061018;
  background: linear-gradient(135deg, #e8f1ff 0%, #b8dbff 40%, var(--accent) 120%);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.15) inset,
    0 10px 28px rgba(64, 150, 255, 0.28);
}

.primary:hover:not(:disabled) {
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.22) inset,
    0 14px 36px rgba(64, 150, 255, 0.38);
}

.ghost {
  color: rgba(226, 234, 255, 0.92);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
}

.ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.13);
}

.danger {
  color: #ffd8dc;
  background: linear-gradient(135deg, rgba(210, 60, 80, 0.85), rgba(140, 30, 45, 0.95));
  box-shadow: 0 12px 28px rgba(200, 40, 70, 0.25);
}

.quiet {
  color: rgba(220, 230, 252, 0.78);
  background: transparent;
  box-shadow: none;
  padding-inline: 0.55rem;
}

.quiet:hover:not(:disabled) {
  color: var(--text-strong);
  background: rgba(255, 255, 255, 0.06);
}

.block {
  width: 100%;
  justify-content: center;
}
</style>
