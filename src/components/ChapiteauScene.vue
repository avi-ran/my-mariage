<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import PalmTree from './PalmTree.vue'
import { PLANE_PATH } from './planeShape'

// Atterrissage : l'avion quitte le bout de la ligne, contourne le chapiteau par la
// gauche, fait une boucle sous la piste puis se pose en remontant.
const emit = defineEmits<{ flying: [value: boolean] }>()

const GAP = 96 // px entre la fin du parcours et la scène (margin-top: 6rem)
const TRIGGER = 0.3 // départ quand le haut de la scène atteint 30 % de l'écran
const LAND_MS = 5000
const RETURN_MS = 1800

const root = ref<HTMLElement | null>(null)
const route = ref<SVGPathElement | null>(null)
const flying = ref(false)
const plane = ref('')
const shadow = ref('')
const startY = ref(-105) // bout de la ligne, en unités du viewBox
const d = computed(
  () => `M200 ${startY.value} C196 -80 185 -62 160 -50 C120 -30 70 20 45 55
    C20 90 10 120 10 160 L10 250 C10 310 40 370 70 410 C105 455 130 495 170 496
    C205 497 205 470 204 430 C203 390 200 350 200 302`,
)

let progress = 0 // 0 = au bout de la ligne, 1 = posé
let target = 0
let heading = 180
let frame = 0
let last = 0
let still = false // animations réduites

function draw(backwards: boolean, dt: number) {
  const path = route.value
  const width = root.value?.clientWidth
  if (!path || !width) return
  const eased = (1 - Math.cos(Math.PI * progress)) / 2
  const length = path.getTotalLength()
  const at = eased * length
  const p = path.getPointAtLength(at)
  const a = path.getPointAtLength(Math.max(0, at - 2))
  const b = path.getPointAtLength(Math.min(length, at + 2))
  // nez vers le haut = 0° ; en marche arrière, l'avion fait demi-tour
  const wanted = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90 + (backwards ? 180 : 0)
  const turn = ((((wanted - heading) % 360) + 540) % 360) - 180
  heading += turn * Math.min(1, dt / 90)
  // même taille que l'avion du défilement (60 px) au départ
  const from = (60 / 64) * (400 / width)
  const scale = from + (0.55 - from) * eased
  const offset = 2 + 30 * Math.sin(Math.PI * eased) // ombre : altitude
  plane.value = `translate(${p.x} ${p.y}) rotate(${heading}) scale(${scale})`
  shadow.value = `translate(${p.x + offset * 0.6} ${p.y + offset}) rotate(${heading}) scale(${scale})`
}

function tick(now: number) {
  const dt = Math.min(64, now - last)
  last = now
  const backwards = target < progress
  if (still) progress = target
  else if (backwards) progress = Math.max(target, progress - dt / RETURN_MS)
  else progress = Math.min(target, progress + dt / LAND_MS)
  draw(backwards, dt)
  if (progress === 0) {
    // rendu à l'avion du défilement
    flying.value = false
    emit('flying', false)
  }
  frame = progress === target ? 0 : requestAnimationFrame(tick)
}

function check() {
  const el = root.value
  if (!el) return
  const top = el.getBoundingClientRect().top
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const line = window.innerHeight * TRIGGER
  if (atBottom || top <= line) target = 1
  else if (top > line + 40) target = 0
  startY.value = (-GAP * 400) / el.clientWidth
  if (frame || progress === target) return
  if (progress === 0) {
    heading = 180
    flying.value = true
    emit('flying', true)
  }
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.addEventListener('scroll', check, { passive: true })
  window.addEventListener('resize', check)
  check()
})
onUnmounted(() => {
  window.removeEventListener('scroll', check)
  window.removeEventListener('resize', check)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="root" class="arrival">
    <svg
      class="scene"
      viewBox="0 0 400 380"
      role="img"
      aria-label="Chapiteau hexagonal de la réception, l'avion se pose sur la piste devant l'entrée"
    >
      <!-- cocotiers derrière le chapiteau -->
      <PalmTree :x="20" :y="270" :height="100" :lean="-6" :delay="1.3" />
      <PalmTree :x="380" :y="272" :height="108" :lean="6" :delay="2.1" />
      <PalmTree :x="44" :y="286" :height="160" :lean="10" />
      <PalmTree :x="358" :y="290" :height="146" :lean="-10" :delay="0.7" />

      <!-- toit hexagonal : trois pans visibles -->
      <g stroke="#283D38" stroke-width="2" stroke-linejoin="round">
        <path d="M200 40 L60 150 L140 175 Z" fill="#EEF5EA" />
        <path d="M200 40 L140 175 L260 175 Z" fill="#FFFDF8" />
        <path d="M200 40 L260 175 L340 150 Z" fill="#EEF5EA" />
        <!-- coutures des pans -->
        <path d="M200 40 L100 162 M200 40 L170 175 M200 40 L230 175 M200 40 L300 162" stroke-width="1" opacity="0.45" fill="none" />
      </g>
      <!-- murs -->
      <g stroke="#283D38" stroke-width="2" fill="none">
        <path d="M60 150 L60 246 L140 270 L260 270 L340 246 L340 150" />
        <path d="M140 175 L140 270 M260 175 L260 270" />
      </g>
      <!-- guirlande lumineuse -->
      <path d="M60 156 C 100 186, 120 196, 140 192" stroke="#395A45" stroke-width="1" fill="none" stroke-dasharray="2 5" />
      <path d="M260 192 C 280 196, 300 186, 340 156" stroke="#395A45" stroke-width="1" fill="none" stroke-dasharray="2 5" />
      <g fill="#FE9172">
        <circle cx="80" cy="170" r="2.4" /><circle cx="104" cy="184" r="2.4" /><circle cx="126" cy="191" r="2.4" />
        <circle cx="274" cy="191" r="2.4" /><circle cx="296" cy="184" r="2.4" /><circle cx="320" cy="170" r="2.4" />
      </g>

      <!-- petits cocotiers au premier plan -->
      <PalmTree :x="66" :y="362" :height="78" :lean="-8" :delay="3.2" />
      <PalmTree :x="338" :y="368" :height="86" :lean="8" :delay="1.8" />

      <!-- piste -->
      <path d="M150 380 L250 380 L226 282 L174 282 Z" fill="#EDE7DA" />
      <path d="M200 374 L200 288" stroke="#FFFDF8" stroke-width="3" stroke-dasharray="10 9" />

      <!-- trajectoire d'atterrissage (invisible) puis avion -->
      <path ref="route" :d="d" fill="none" />
      <g v-show="flying">
        <g :transform="shadow">
          <path :d="PLANE_PATH" transform="translate(-32 -32)" fill="#283D38" opacity="0.18" />
        </g>
        <g :transform="plane">
          <path :d="PLANE_PATH" transform="translate(-32 -32)" fill="#B94A3F" stroke="#FFFDF8" stroke-width="1.5" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.arrival {
  position: relative;
  z-index: 2; /* l'avion passe par-dessus le texte de fin */
  width: min(460px, 92vw);
  margin: 0 auto;
  pointer-events: none;
}
.scene {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
</style>
