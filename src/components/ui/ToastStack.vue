<script setup lang="ts">
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <div class="stack" aria-live="polite">
      <TransitionGroup name="toast">
        <div
          v-for="t in ui.toasts"
          :key="t.id"
          class="toast"
          :class="t.type"
          role="status"
          @click="ui.dismissToast(t.id)"
        >
          <span class="dot" aria-hidden="true" />
          <span>{{ t.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.stack {
  position: fixed;
  z-index: 80;
  right: 1rem;
  bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: min(380px, calc(100vw - 2rem));
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.72rem 0.95rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(14, 22, 42, 0.92);
  color: rgba(238, 244, 255, 0.94);
  font-size: 0.92rem;
  box-shadow:
    0 16px 50px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  cursor: pointer;
}

.success {
  border-color: rgba(90, 220, 160, 0.35);
}

.error {
  border-color: rgba(255, 120, 140, 0.45);
}

.info {
  border-color: rgba(120, 180, 255, 0.35);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 0.35rem;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.45);
}

.success .dot {
  background: #5adca0;
}

.error .dot {
  background: #ff7a8c;
}

.info .dot {
  background: #7ab4ff;
}

.toast-move,
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
