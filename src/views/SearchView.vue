<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { digitsOnly, formatDateTime, formatMoney } from '@/lib/format'
import {
  ASSEMBLY_STATUS_LABELS,
  SALE_STATUS_LABELS,
  SERVICE_STATUS_LABELS,
} from '@/lib/labels'
import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useServiceStore } from '@/stores/service'
import type { HistoryEvent, Sale, ServiceRecord } from '@/types/domain'

const sales = useSalesStore()
const assembly = useAssemblyStore()
const service = useServiceStore()

const q = ref('')

function normPhone(p: string) {
  const d = digitsOnly(p)
  return d.slice(-10) || d
}

function matchesHaystack(hay: string[]) {
  const raw = q.value.trim()
  if (!raw) return false
  const low = raw.toLowerCase()
  const dig = digitsOnly(raw)
  return hay.some((h) => {
    const hl = h.toLowerCase()
    if (dig && digitsOnly(h).includes(dig)) return true
    return hl.includes(low)
  })
}

const matchedSales = computed(() =>
  sales.items.filter((s) =>
    matchesHaystack([
      s.id,
      s.clientName,
      s.phone,
      s.sellerName,
      s.assignedAssemblerName ?? '',
      s.specs.map((x) => x.label + x.value).join(' '),
    ]),
  ),
)

const matchedTickets = computed(() =>
  service.items.filter((x) =>
    matchesHaystack([x.id, x.clientName, x.phone, x.takenBy, x.problemDescription, x.deviceDetails]),
  ),
)

const hasHits = computed(
  () => matchedSales.value.length + matchedTickets.value.length > 0 && q.value.trim().length > 0,
)

function asmForSale(saleId: string) {
  return assembly.items.find((a) => a.saleId === saleId)
}

function servicesForSalePhone(phone: string) {
  const n = normPhone(phone)
  return service.items.filter((t) => normPhone(t.phone) === n)
}

function timelineForSale(s: Sale): HistoryEvent[] {
  const rows: HistoryEvent[] = []
  const assignTxt = s.assignedAssemblerName
    ? ` · topshirildi: ${s.assignedAssemblerName}`
    : ''
  rows.push({
    type: 'sale',
    at: s.createdAt,
    title: `Sold by ${s.sellerName}`,
    detail: `${SALE_STATUS_LABELS[s.status]} · ${formatMoney(s.totalPrice)}${assignTxt}`,
  })
  const a = asmForSale(s.id)
  if (a) {
    rows.push({
      type: 'assembly',
      at: a.updatedAt,
      title: a.assemblerName
        ? `Assembler ${a.assemblerName}`
        : 'Assembler pending',
      detail: ASSEMBLY_STATUS_LABELS[a.status],
    })
  }
  const repairs = servicesForSalePhone(s.phone)
  for (const t of repairs) {
    rows.push({
      type: 'service',
      at: t.updatedAt,
      title: `Repair by ${t.takenBy}`,
      detail: `${SERVICE_STATUS_LABELS[t.status]} — ${t.problemDescription}`,
    })
  }
  return rows.sort((x, y) => new Date(y.at).getTime() - new Date(x.at).getTime())
}

function timelineForTicket(t: ServiceRecord): HistoryEvent[] {
  const rows: HistoryEvent[] = []
  rows.push({
    type: 'service',
    at: t.createdAt,
    title: `Ticket opened (${t.takenBy})`,
    detail: t.problemDescription,
  })
  rows.push({
    type: 'service',
    at: t.updatedAt,
    title: 'Latest status',
    detail: SERVICE_STATUS_LABELS[t.status],
  })
  const relatedSales = sales.items.filter((s) => normPhone(s.phone) === normPhone(t.phone))
  for (const s of relatedSales) {
    rows.push({
      type: 'sale',
      at: s.createdAt,
      title: `Linked sale (${s.id})`,
      detail: `${SALE_STATUS_LABELS[s.status]} · sold by ${s.sellerName}${
        s.assignedAssemblerName ? ` · assignee ${s.assignedAssemblerName}` : ''
      }`,
    })
    const a = asmForSale(s.id)
    if (a) {
      rows.push({
        type: 'assembly',
        at: a.updatedAt,
        title: `Assembly (${a.assemblerName ?? 'unassigned'})`,
        detail: ASSEMBLY_STATUS_LABELS[a.status],
      })
    }
  }
  return rows.sort((x, y) => new Date(y.at).getTime() - new Date(x.at).getTime())
}

function typeLabel(ev: HistoryEvent['type']) {
  if (ev === 'sale') return 'Sale'
  if (ev === 'assembly') return 'Assembly'
  return 'Service'
}
</script>

<template>
  <section>
    <header class="toolbar">
      <div>
        <h1 class="ttl">Search & unified history</h1>
        <p class="muted sub">
          Match orders and tickets by name, digits in phone, or full ID · timeline merges sales · assembly ·
          repairs when phones align.
        </p>
      </div>
    </header>

    <BaseInput v-model="q" class="full" placeholder="Try ORD‑… , SRV‑… , Alex, phone fragment…" />

    <div v-if="q.trim() && !hasHits" class="empty muted pane">No hits for “{{ q.trim() }}”.</div>

    <div v-if="hasHits" class="grid">
      <article v-for="s in matchedSales" :key="s.id + '-hit'" class="card">
        <header class="ch">
          <div>
            <p class="eyebrow">Sale</p>
            <h2 class="cid">{{ s.id }}</h2>
            <p class="muted">{{ s.clientName }} · {{ s.phone }}</p>
          </div>
          <span class="tag">{{ SALE_STATUS_LABELS[s.status] }}</span>
        </header>
        <p class="spec">{{ s.specs.map((x) => x.label + ': ' + x.value).join(' · ') }}</p>
        <h3 class="subh">Timeline</h3>
        <ol class="tl">
          <li v-for="(ev, i) in timelineForSale(s)" :key="i" class="tli">
            <div class="dot" />
            <div>
              <div class="t-top">
                <span class="chip">{{ typeLabel(ev.type) }}</span>
                <span class="muted dt">{{ formatDateTime(ev.at) }}</span>
              </div>
              <p class="t-title">{{ ev.title }}</p>
              <p class="muted">{{ ev.detail }}</p>
            </div>
          </li>
        </ol>
      </article>

      <article v-for="t in matchedTickets" :key="t.id + '-srv'" class="card alt">
        <header class="ch">
          <div>
            <p class="eyebrow">Service</p>
            <h2 class="cid">{{ t.id }}</h2>
            <p class="muted">{{ t.clientName }} · {{ t.phone }}</p>
          </div>
          <span class="tag srv">{{ SERVICE_STATUS_LABELS[t.status] }}</span>
        </header>
        <p class="spec muted">{{ t.deviceDetails }}</p>
        <h3 class="subh">Timeline</h3>
        <ol class="tl">
          <li v-for="(ev, i) in timelineForTicket(t)" :key="i" class="tli">
            <div class="dot" />
            <div>
              <div class="t-top">
                <span class="chip">{{ typeLabel(ev.type) }}</span>
                <span class="muted dt">{{ formatDateTime(ev.at) }}</span>
              </div>
              <p class="t-title">{{ ev.title }}</p>
              <p class="muted">{{ ev.detail }}</p>
            </div>
          </li>
        </ol>
      </article>
    </div>

    <p v-if="!q.trim()" class="muted hint pane">Enter a query to cross-link siloed histories.</p>
  </section>
</template>

<style scoped>
.toolbar {
  margin-bottom: 1rem;
}

.ttl {
  font-size: clamp(1.35rem, 2.5vw, 1.72rem);
  font-weight: 760;
}

.sub {
  margin-top: 0.25rem;
}

.full {
  margin-bottom: 1rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 0.95rem;
  margin-top: 0.5rem;
}

.card {
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: linear-gradient(
    160deg,
    rgba(22, 38, 66, 0.95) 0%,
    rgba(8, 12, 24, 0.88) 100%
  );
  padding: 1rem 1.05rem;
  box-shadow: 0 26px 50px rgba(0, 0, 0, 0.32);
}

.card.alt {
  background: linear-gradient(
    165deg,
    rgba(26, 32, 58, 0.95) 0%,
    rgba(12, 10, 28, 0.9) 100%
  );
}

.ch {
  display: flex;
  justify-content: space-between;
  gap: 0.85rem;
  align-items: flex-start;
}

.eyebrow {
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(210, 222, 250, 0.45);
}

.cid {
  font-size: 1.05rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.03em;
  margin-top: 0.2rem;
}

.tag {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.25rem 0.58rem;
  border-radius: 999px;
  background: rgba(120, 180, 255, 0.14);
}

.tag.srv {
  background: rgba(200, 160, 255, 0.16);
}

.spec {
  margin: 0.75rem 0 0;
  font-size: 0.88rem;
  line-height: 1.45;
}

.subh {
  margin: 1rem 0 0.45rem;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(210, 222, 250, 0.5);
}

.tl {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.tli {
  display: grid;
  grid-template-columns: 14px 1fr;
  gap: 0.65rem;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-top: 0.38rem;
  background: radial-gradient(circle at 30% 30%, #fff 0%, var(--accent) 70%);
  box-shadow: 0 0 0 6px rgba(74, 144, 255, 0.12);
}

.t-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.chip {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.12rem 0.42rem;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
}

.dt {
  font-size: 0.78rem;
}

.t-title {
  font-weight: 650;
  margin-top: 0.35rem;
}

.pane {
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.12);
  padding: 1rem;
  margin-top: 0.5rem;
}

.empty {
  text-align: center;
}

.hint {
  margin-top: 0.85rem;
}
</style>
