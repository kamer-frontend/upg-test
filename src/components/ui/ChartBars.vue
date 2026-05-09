<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
  labels: string[]
  values: number[]
}>()

const heights = computed(() => {
  const m = Math.max(1, ...props.values)
  return props.values.map((v) => {
    const ratio = v / m
    return Math.max(6, Math.round(92 * ratio))
  })
})

const viewWidth = computed(() => Math.max(240, props.labels.length * 52))

function barHeight(i: number) {
  return heights.value[i] ?? 6
}
</script>

<template>
  <div class="chart">
    <div class="head">
      <h3>{{ title }}</h3>
    </div>
    <svg
      class="svg"
      :viewBox="`0 0 ${viewWidth} 140`"
      preserveAspectRatio="none"
      role="img"
      :aria-label="title"
    >
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(200,230,255,0.92)" />
          <stop offset="100%" stop-color="rgba(64,152,255,0.65)" />
        </linearGradient>
      </defs>
      <g v-for="(lab, i) in labels" :key="lab + '-' + i" class="bar-group">
        <title>{{ lab }}: {{ values[i] ?? 0 }}</title>
        <rect
          class="track"
          :x="14 + i * 52"
          y="28"
          width="38"
          height="92"
          rx="8"
        />
        <rect
          class="fill"
          :x="14 + i * 52"
          :y="28 + 92 - barHeight(i)"
          width="38"
          :height="barHeight(i)"
          rx="8"
          fill="url(#barGrad)"
        />
      </g>
      <g v-for="(lab, i) in labels" :key="'t-' + lab + '-' + i">
        <text class="cap" :x="14 + i * 52 + 19" y="16" text-anchor="middle">
          {{ values[i] ?? 0 }}
        </text>
        <text class="lab" :x="14 + i * 52 + 19" y="134" text-anchor="middle">
          {{ lab }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.chart {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(8, 14, 28, 0.45);
  padding: 0.75rem 0.5rem 0.25rem;
  overflow: hidden;
}

.head h3 {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: rgba(210, 222, 250, 0.65);
  padding: 0 0.6rem 0.45rem;
}

.svg {
  width: 100%;
  height: 160px;
  display: block;
}

.track {
  fill: rgba(255, 255, 255, 0.06);
}

.fill {
  transition:
    y 0.45s ease,
    height 0.45s ease;
}

.cap {
  fill: rgba(236, 244, 255, 0.9);
  font-size: 11px;
  font-weight: 700;
}

.lab {
  fill: rgba(200, 214, 245, 0.45);
  font-size: 10px;
}
</style>
