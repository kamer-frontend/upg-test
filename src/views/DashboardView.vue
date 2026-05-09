<script setup lang="ts">
import { computed } from 'vue'
import ChartBars from '@/components/ui/ChartBars.vue'
import { formatMoney } from '@/lib/format'
import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useServiceStore } from '@/stores/service'

const sales = useSalesStore()
const assembly = useAssemblyStore()
const service = useServiceStore()

const today = new Date()
const salesToday = computed(() => sales.salesCountForLocalDay(today))
const assembliesActive = computed(() => assembly.activeCount())
const serviceActive = computed(() => service.inProgressCount())

const weekSeries = computed(() => {
  const labels: string[] = []
  const values: number[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    labels.push(`${d.getMonth() + 1}/${d.getDate()}`)
    values.push(sales.salesCountForLocalDay(d))
  }
  return { labels, values }
})

const revenueToday = computed(() => {
  const y = today.getFullYear()
  const m = today.getMonth()
  const day = today.getDate()
  return sales.items
    .filter((s) => {
      const t = new Date(s.createdAt)
      return t.getFullYear() === y && t.getMonth() === m && t.getDate() === day
    })
    .reduce((a, x) => a + x.totalPrice, 0)
})
</script>

<template>
  <section>
    <header class="hero">
      <div>
        <h1 class="hero-title">Operations overview</h1>
        <p class="hero-sub muted">Local-first snapshot — swaps to API later without UI churn.</p>
      </div>
    </header>

    <div class="cards">
      <article class="card rise">
        <p class="label">Sales today</p>
        <p class="stat">{{ salesToday }}</p>
        <p class="hint muted">{{ formatMoney(revenueToday) }} recorded</p>
      </article>
      <article class="card rise d2">
        <p class="label">Active assemblies</p>
        <p class="stat">{{ assembliesActive }}</p>
        <p class="hint muted">SBORKA not marked ready</p>
      </article>
      <article class="card rise d3">
        <p class="label">Repair in progress</p>
        <p class="stat">{{ serviceActive }}</p>
        <p class="hint muted">Accepted + In repair</p>
      </article>
    </div>

    <div class="pane rise">
      <ChartBars title="Sales count · last 7 days" :labels="weekSeries.labels" :values="weekSeries.values" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  margin-bottom: 1.25rem;
}

.hero-title {
  font-size: clamp(1.45rem, 2.8vw, 1.85rem);
  font-weight: 780;
  letter-spacing: -0.02em;
}

.hero-sub {
  margin-top: 0.35rem;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.85rem;
  margin-bottom: 1rem;
}

.card {
  border-radius: 14px;
  padding: 1rem 1.05rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(
    155deg,
    rgba(22, 36, 64, 0.88) 0%,
    rgba(8, 12, 24, 0.72) 100%
  );
  box-shadow: 0 24px 40px rgba(0, 0, 0, 0.25);
}

.d2 {
  background: linear-gradient(
    155deg,
    rgba(28, 40, 70, 0.9) 0%,
    rgba(10, 18, 40, 0.75) 100%
  );
}

.d3 {
  background: linear-gradient(
    155deg,
    rgba(30, 36, 66, 0.9) 0%,
    rgba(14, 12, 32, 0.78) 100%
  );
}

.label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(200, 214, 245, 0.55);
  margin-bottom: 0.55rem;
}

.stat {
  font-size: clamp(2rem, 4vw, 2.65rem);
  font-weight: 820;
  letter-spacing: -0.03em;
}

.hint {
  margin-top: 0.55rem;
  font-size: 0.82rem;
}

.pane {
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 0.85rem;
  background: rgba(10, 16, 32, 0.55);
}

.rise {
  animation: rise 0.55s ease both;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
</style>
