<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  open: boolean
  title: string
  size?: 'md' | 'lg'
}>()

const emit = defineEmits<{
  close: []
}>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

watch(
  () => props.open,
  (v) => {
    document.body.style.overflow = v ? 'hidden' : ''
  },
)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="overlay" @click.self="emit('close')">
        <Transition name="pop">
          <div
            v-if="open"
            class="panel"
            :class="size ?? 'md'"
            role="dialog"
            aria-modal="true"
            :aria-label="title"
          >
            <header class="hd">
              <h2 class="ttl">{{ title }}</h2>
              <button type="button" class="x" aria-label="Close" @click="emit('close')">
                ×
              </button>
            </header>
            <div class="bd">
              <slot />
            </div>
            <footer v-if="$slots.footer" class="ft">
              <slot name="footer" />
            </footer>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(2, 6, 16, 0.72);
  backdrop-filter: blur(6px);
}

.panel {
  width: min(100%, 520px);
  max-height: min(88vh, 900px);
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: linear-gradient(
    160deg,
    rgba(22, 36, 62, 0.98) 0%,
    rgba(8, 12, 24, 0.98) 100%
  );
  border: 1px solid rgba(130, 170, 240, 0.18);
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  overflow: hidden;
}

.panel.lg {
  width: min(100%, 720px);
}

.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.1rem 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.ttl {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--text-strong);
}

.x {
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(230, 238, 255, 0.85);
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1.35rem;
  line-height: 1;
  transition: background 0.2s ease;
}

.x:hover {
  background: rgba(255, 255, 255, 0.14);
}

.bd {
  padding: 1rem 1.1rem 1.1rem;
  overflow: auto;
}

.ft {
  padding: 0.75rem 1.1rem 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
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

.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}
</style>
