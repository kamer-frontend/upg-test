<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
</script>

<template>
  <div class="shell">
    <AppSidebar />
    <div class="main-wrap">
      <main class="main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
}

.main-wrap {
  flex: 1;
  min-width: 0;
  background: radial-gradient(
      1200px 600px at 10% -10%,
      rgba(60, 120, 240, 0.12),
      transparent 55%
    ),
    var(--bg-root);
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(1rem, 2.5vw, 2rem);
  width: 100%;
  animation: pageIn 0.45s ease both;
}

@keyframes pageIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (max-width: 900px) {
  .shell {
    flex-direction: column;
  }
}
</style>
