<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const links = computed(() => [
  { to: '/', label: 'Dashboard', icon: '◉' },
  { to: '/sales', label: 'Sales', icon: '$' },
  { to: '/assembly', label: 'Assembly', icon: '▣' },
  { to: '/service', label: 'Service', icon: '⚙' },
  { to: '/search', label: 'Search', icon: '⌕' },
])

function active(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="sidebar" aria-label="Main navigation">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true"></span>
      <div class="brand-text">
        <span class="brand-name">UPG Workspace</span>
        <span class="brand-tag">Local mode</span>
      </div>
    </div>
    <nav class="nav">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="nav-item"
        :class="{ active: active(l.to) }"
      >
        <span class="ico" aria-hidden="true">{{ l.icon }}</span>
        <span>{{ l.label }}</span>
      </RouterLink>
    </nav>
    <footer class="side-foot muted">
      <p class="fine">Vue 3 · Pinia · IndexedDB</p>
    </footer>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: var(--sidebar-w);
  padding: 1.25rem 0.875rem;
  background: linear-gradient(
    165deg,
    rgba(24, 40, 72, 0.97) 0%,
    rgba(6, 10, 20, 0.98) 100%
  );
  border-right: 1px solid var(--stroke);
  backdrop-filter: blur(12px);
}

.brand {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding: 0.5rem 0.625rem 1.35rem;
  margin-bottom: 0.15rem;
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background:
    radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.95), transparent 52%),
    linear-gradient(135deg, var(--accent-2), var(--accent));
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.12),
    0 12px 32px rgba(35, 120, 255, 0.22);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.brand-name {
  font-weight: 680;
  letter-spacing: 0.02em;
  font-size: 1rem;
  color: var(--text-strong);
}

.brand-tag {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent);
  opacity: 0.9;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.68rem 0.72rem;
  border-radius: 10px;
  color: rgba(226, 234, 255, 0.78);
  text-decoration: none;
  transition:
    transform 0.2s ease,
    background 0.2s ease,
    color 0.2s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--text-strong);
}

.nav-item.active {
  background: rgba(74, 144, 255, 0.16);
  color: var(--text-strong);
  box-shadow: inset 0 0 0 1px rgba(122, 182, 255, 0.35);
}

.ico {
  width: 1.5rem;
  text-align: center;
  opacity: 0.88;
  font-size: 0.95rem;
}

.side-foot {
  padding: 0.75rem 0.6rem 0.25rem;
}

.fine {
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.55;
}

@media (max-width: 900px) {
  .sidebar {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    border-right: none;
    border-bottom: 1px solid var(--stroke);
    padding: 0.75rem 0.75rem 0.5rem;
  }

  .brand {
    padding-bottom: 0.5rem;
    flex: 1 1 100%;
  }

  .nav {
    flex-direction: row;
    flex-wrap: wrap;
    flex: 1;
    gap: 0.35rem;
  }

  .nav-item {
    flex: 1 1 auto;
    min-width: calc(50% - 0.35rem);
    justify-content: center;
  }

  .side-foot {
    display: none;
  }
}
</style>
