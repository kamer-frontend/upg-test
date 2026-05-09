<script setup lang="ts">
import BaseButton from './BaseButton.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="ui.confirmOpen"
        class="overlay"
        role="presentation"
        @click.self="ui.resolveConfirm(false)"
      >
        <div class="card" role="alertdialog" aria-modal="true">
          <h3 class="ttl">{{ ui.confirmTitle }}</h3>
          <p class="msg">{{ ui.confirmMessage }}</p>
          <div class="row">
            <BaseButton variant="ghost" @click="ui.resolveConfirm(false)">Cancel</BaseButton>
            <BaseButton variant="danger" @click="ui.resolveConfirm(true)">Confirm</BaseButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(2, 6, 16, 0.62);
  backdrop-filter: blur(4px);
}

.card {
  width: min(100%, 420px);
  border-radius: 14px;
  padding: 1.2rem 1.15rem 1.05rem;
  background: linear-gradient(
    165deg,
    rgba(28, 44, 76, 0.98) 0%,
    rgba(10, 14, 28, 0.98) 100%
  );
  border: 1px solid rgba(130, 170, 240, 0.22);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.5);
}

.ttl {
  font-size: 1.05rem;
  margin-bottom: 0.55rem;
  color: var(--text-strong);
}

.msg {
  color: rgba(220, 230, 252, 0.78);
  margin-bottom: 1.05rem;
  line-height: 1.5;
}

.row {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
