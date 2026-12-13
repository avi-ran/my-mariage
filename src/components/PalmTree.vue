<script setup lang="ts">
// Cocotier en SVG, à placer dans un <svg> : (x, y) est le pied du tronc.
const props = defineProps<{
  x: number
  y: number
  height: number
  lean: number // décalage horizontal de la tête par rapport au pied
  delay?: number // secondes, pour que les arbres ne bougent pas en même temps
}>()

type Point = [number, number]

const h = props.height
const w = h * 0.085
const n = (v: number) => Math.round(v * 10) / 10

function bezier(a: Point, c: Point, b: Point, t: number): Point {
  const u = 1 - t
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
  ]
}

const trunk = `M${n(-w / 2)} 0 Q${n(-w / 2)} ${n(-h * 0.55)} ${n(props.lean - w * 0.28)} ${n(-h)}
  L${n(props.lean + w * 0.28)} ${n(-h)} Q${n(w / 2)} ${n(-h * 0.55)} ${n(w / 2)} 0 Z`

// anneaux de l'écorce, le long de l'axe du tronc
const rings = Array.from({ length: 9 }, (_, i) => {
  const t = (i + 1) / 10
  const [px, py] = bezier([0, 0], [0, -h * 0.55], [props.lean, -h], t)
  const half = (w / 2) * (1 - 0.45 * t)
  return `M${n(px - half)} ${n(py)} q${n(half)} ${n(half * 0.7)} ${n(half * 2)} 0`
}).join(' ')

// Une palme : une nervure courbe qui retombe, bordée de folioles effilées.
function frond(dx: number, dy: number, lift: number) {
  const size = h * 0.42
  const ctrl: Point = [dx * size * 0.5, (dy - lift) * size]
  const tip: Point = [dx * size, dy * size]
  let leaves = ''
  for (let i = 1; i <= 9; i++) {
    const t = i / 10
    const p = bezier([0, 0], ctrl, tip, t)
    const q = bezier([0, 0], ctrl, tip, t + 0.02)
    const angle = Math.atan2(q[1] - p[1], q[0] - p[0])
    const len = size * 0.34 * Math.sin(Math.PI * (0.15 + 0.75 * t))
    for (const side of [-1, 1]) {
      const a = angle + side * 0.85
      // la pointe pend un peu sous son propre poids
      const end: Point = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len + len * 0.35]
      const mid: Point = [p[0] + Math.cos(a) * len * 0.55, p[1] + Math.sin(a) * len * 0.55]
      leaves += `M${n(p[0])} ${n(p[1])} Q${n(mid[0])} ${n(mid[1] - len * 0.1)} ${n(end[0])} ${n(end[1])}
        Q${n(mid[0])} ${n(mid[1] + len * 0.18)} ${n(p[0])} ${n(p[1])}Z `
    }
  }
  return {
    spine: `M0 0 Q${n(ctrl[0])} ${n(ctrl[1])} ${n(tip[0])} ${n(tip[1])}`,
    leaves,
  }
}

// les palmes sombres sont dessinées en premier : elles forment l'arrière
const fronds = [
  { ...frond(-0.55, -0.55, 0.45), fill: '#395A45' },
  { ...frond(0.6, -0.5, 0.45), fill: '#395A45' },
  { ...frond(0.05, -0.75, 0.2), fill: '#395A45' },
  { ...frond(-1, 0.28, 0.75), fill: '#5C8A5E' },
  { ...frond(1, 0.32, 0.75), fill: '#5C8A5E' },
  { ...frond(-0.95, -0.2, 0.6), fill: '#6FA06B' },
  { ...frond(0.95, -0.15, 0.6), fill: '#6FA06B' },
]
</script>

<template>
  <g :transform="`translate(${x} ${y})`">
    <path :d="trunk" fill="#CDA77C" stroke="#A67F55" stroke-width="1" stroke-linejoin="round" />
    <path :d="rings" fill="none" stroke="#A67F55" stroke-width="1" stroke-linecap="round" />
    <g :transform="`translate(${lean} ${-height})`">
      <g class="crown" :style="{ animationDelay: `${-(delay ?? 0)}s` }">
        <g
          v-for="(f, i) in fronds"
          :key="i"
          class="frond"
          :style="{ animationDelay: `${-((delay ?? 0) + i * 0.45)}s` }"
        >
          <path :d="f.leaves" :fill="f.fill" />
          <path :d="f.spine" fill="none" stroke="#2F4A39" stroke-width="1.2" stroke-linecap="round" />
        </g>
      </g>
      <g fill="#9A6B41" stroke="#7A5232" stroke-width="0.8">
        <circle :cx="-w * 0.45" :cy="w * 0.35" :r="w * 0.42" />
        <circle :cx="w * 0.45" :cy="w * 0.35" :r="w * 0.42" />
        <circle cx="0" :cy="w * 0.7" :r="w * 0.42" />
      </g>
    </g>
  </g>
</template>

<style scoped>
.crown {
  animation: sway 5s ease-in-out infinite alternate;
}
.frond {
  animation: flutter 2.6s ease-in-out infinite alternate;
}
@keyframes sway {
  from { transform: rotate(-3deg); }
  to { transform: rotate(3deg); }
}
@keyframes flutter {
  from { transform: rotate(-3.5deg); }
  to { transform: rotate(3.5deg); }
}

@media (prefers-reduced-motion: reduce) {
  .crown,
  .frond {
    animation: none;
  }
}
</style>
