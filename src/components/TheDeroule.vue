<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import StrelitziaFlower from './StrelitziaFlower.vue'
import ChapiteauScene from './ChapiteauScene.vue'
import { PLANE_PATH } from './planeShape'

interface Step {
  time: string
  title: string
  place: string
  address: string
  final?: boolean
}

const steps: Step[] = [
  {
    time: '13h30',
    title: 'Cérémonie civile',
    place: 'Mairie',
    address: '2 Rue Fortune Hoarau, Entre-Deux',
  },
  {
    time: '14h30',
    title: 'Cérémonie religieuse',
    place: 'Église Saint-Vincent de Paul',
    address: 'D26, Entre-Deux',
  },
  {
    time: '17h00',
    title: 'Réception',
    place: 'Ô Jardin',
    address: "81 route de l'Entre-Deux, Saint-Pierre",
    final: true,
  },
]

function mapLinks(step: Step) {
  const q = encodeURIComponent(`${step.place}, ${step.address}, La Réunion`)
  return [
    { label: 'Google Maps', href: `https://www.google.com/maps/search/?api=1&query=${q}` },
    { label: 'Waze', href: `https://waze.com/ul?q=${q}&navigate=yes` },
    { label: 'Plans', href: `https://maps.apple.com/?q=${q}` },
  ]
}

// ── Avion au centre de l'écran : c'est le parcours qui défile dessous ──────────
const TOPBAR = 56 // hauteur de la barre fixe du site

const APPEAR = 60 // distance (px) sur laquelle l'avion apparaît sous « Embarquement »
const HALF_PLANE = 34 // demi-avion (30 px) et un peu d'air

const track = ref<HTMLElement | null>(null)
const departure = ref<HTMLElement | null>(null)
const goingUp = ref(false) // le nez suit le sens du défilement
const dots = ref<HTMLElement[]>([])
const planeY = ref(-200)
const planeOpacity = ref(0)
const landing = ref(false) // l'avion de la scène d'arrivée a pris le relais
const traveled = ref(0)
const reached = ref<boolean[]>(steps.map(() => false))

let frame = 0
let lastScrollY = 0
function update() {
  frame = 0
  const el = track.value
  if (!el || !departure.value) return
  if (window.scrollY !== lastScrollY) {
    goingUp.value = window.scrollY < lastScrollY
    lastScrollY = window.scrollY
  }
  const r = el.getBoundingClientRect()
  const center = TOPBAR + (window.innerHeight - TOPBAR) / 2
  // L'avion reste au centre, puis attend au bout de la ligne avant d'atterrir.
  const y = Math.min(Math.max(center, r.top), r.bottom)
  planeY.value = y
  traveled.value = Math.max(0, Math.min(y - r.top, r.height))
  // Invisible tant qu'il chevaucherait « Embarquement ».
  const fromStart = (y - departure.value.getBoundingClientRect().bottom - HALF_PLANE) / APPEAR
  planeOpacity.value = Math.max(0, Math.min(1, fromStart))
  reached.value = dots.value.map((d) => {
    const b = d.getBoundingClientRect()
    return b.top + b.height / 2 <= y + 1
  })
}
function onScroll() {
  if (!frame) frame = requestAnimationFrame(update)
}

onMounted(() => {
  lastScrollY = window.scrollY
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  update()
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (frame) cancelAnimationFrame(frame)
})

function setDot(el: unknown, i: number) {
  if (el instanceof HTMLElement) dots.value[i] = el
}
</script>

<template>
  <section id="deroule" class="deroule">
    <StrelitziaFlower class="deroule-flower" />

    <header class="deroule-head">
      <p class="eyebrow">Votre itinéraire</p>
      <h2 class="script">Le déroulé de la journée</h2>

      <div class="flight" aria-label="De 13h30 à 02h00, avec 2 escales">
        <div class="flight-end">
          <span class="flight-time">13h30</span>
          <span class="flight-place">Entre-Deux</span>
        </div>
        <svg class="flight-line" viewBox="0 0 226 34" fill="none" aria-hidden="true">
          <circle cx="4" cy="17" r="4" fill="#283D38" />
          <line x1="4" y1="17" x2="200" y2="17" stroke="#283D38" stroke-width="1.6" />
          <circle cx="72" cy="17" r="6" fill="#FF7369" />
          <circle cx="126" cy="17" r="6" fill="#FF7369" />
          <path :d="PLANE_PATH" transform="translate(214 17) rotate(90) scale(0.34) translate(-32 -32)" fill="#283D38" />
        </svg>
        <div class="flight-end flight-end--right">
          <span class="flight-time">02h00</span>
          <span class="flight-place">Saint-Pierre</span>
        </div>
      </div>
      <p class="flight-note">12 h 30 de voyage, 2 escales</p>
    </header>

    <div ref="track" class="track" :style="{ '--traveled': `${traveled}px` }">
      <div class="line line--todo" aria-hidden="true"></div>
      <div class="line line--done" aria-hidden="true"></div>

      <p ref="departure" class="departure">Embarquement</p>

      <template v-for="(step, i) in steps" :key="step.time">
        <div
          class="stop"
          :class="[i % 2 ? 'stop--right' : 'stop--left', { reached: reached[i], final: step.final }]"
        >
          <span :ref="(el) => setDot(el, i)" class="dot" aria-hidden="true"></span>
          <article class="card">
            <p v-if="step.final" class="card-final">Destination finale</p>
            <p class="card-time">{{ step.time }}</p>
            <h3 class="card-title">{{ step.title }}</h3>
            <p class="card-place">{{ step.place }}</p>
            <p class="card-address">{{ step.address }}</p>
            <div class="card-links">
              <a
                v-for="link in mapLinks(step)"
                :key="link.label"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                >{{ link.label }}</a
              >
            </div>
          </article>
        </div>
        <p v-if="i < steps.length - 1" class="correspondance">correspondance</p>
      </template>
    </div>

    <!-- avion qui suit le scroll, décoratif -->
    <div
      class="plane"
      aria-hidden="true"
      :style="{ transform: `translate3d(-50%, ${planeY}px, 0)`, opacity: landing ? 0 : planeOpacity }"
    >
      <svg viewBox="0 0 64 64" class="plane-svg">
        <!-- l'ombre reste décalée du même côté quand l'avion fait demi-tour -->
        <g transform="translate(6 8)" opacity="0.15">
          <path class="heading" :class="{ up: goingUp }" :d="PLANE_PATH" fill="#283D38" />
        </g>
        <path
          class="heading"
          :class="{ up: goingUp }"
          :d="PLANE_PATH"
          fill="#B94A3F"
          stroke="#FFFDF8"
          stroke-width="1.5"
        />
      </svg>
    </div>

    <ChapiteauScene class="deroule-arrival" @flying="landing = $event" />

    <footer class="deroule-end">
      <p class="script end-script">Prochaine destination : le bonheur</p>
      <p class="end-note">Fin des festivités vers <strong>02h00</strong></p>
    </footer>
  </section>
</template>

<style scoped>
.deroule {
  --cream: #fbf8f1;
  --paper: #fffdf8;
  --ink: #283d38;
  --green: #395a45;
  --sage: #bcddb1;
  --brick: #b94a3f;
  --coral: #ff7369;
  --blush: #fde7e2;

  position: relative;
  background: var(--cream);
  color: var(--ink);
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-variant-numeric: lining-nums;
  padding: 7rem 1.25rem 6rem;
  scroll-margin-top: 56px;
  overflow-x: clip;
}

.deroule-flower {
  position: absolute;
  top: 0;
  left: 0;
  width: clamp(150px, 26vw, 300px);
  pointer-events: none;
}

/* ── En-tête ─────────────────────────────────────────────── */
.deroule-head {
  max-width: 34rem;
  margin: 0 auto;
  text-align: center;
  position: relative;
}
.eyebrow {
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: var(--brick);
  padding-left: 0.4em;
}
.script {
  font-family: 'Pinyon Script', cursive;
  font-weight: normal;
  font-size: clamp(2.4rem, 7vw, 3.6rem);
  line-height: 1.2;
  margin-top: 0.4rem;
}

.flight {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 2rem;
}
.flight-end {
  display: flex;
  flex-direction: column;
  text-align: left;
}
.flight-end--right {
  text-align: right;
}
.flight-time {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1;
}
.flight-place {
  font-size: 1rem;
  color: var(--green);
}
.flight-line {
  width: min(226px, 40vw);
  height: auto;
  margin-bottom: 0.6rem;
}
.flight-note {
  margin-top: 0.4rem;
  font-style: italic;
  font-size: 1.1rem;
  color: var(--brick);
}

/* ── Parcours ────────────────────────────────────────────── */
.track {
  position: relative;
  max-width: 900px;
  margin: 4rem auto 0;
  padding-bottom: 2rem;
}
.line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 0;
  transform: translateX(-1px);
}
.line--todo {
  bottom: 0;
  border-left: 2px dashed rgba(185, 74, 63, 0.4);
}
.line--done {
  height: var(--traveled, 0px);
  border-left: 2px solid var(--brick);
}

.departure {
  position: relative;
  z-index: 3;
  width: fit-content;
  margin: 0 auto;
  padding: 0.2rem 1rem;
  background: var(--cream);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--green);
}

.stop {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 56px 1fr;
  align-items: center;
  margin-top: 24vh;
}
.dot {
  grid-column: 2;
  grid-row: 1;
  justify-self: center;
  position: relative;
  z-index: 3;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--brick);
  background: var(--paper);
  transition:
    background-color 0.4s ease,
    transform 0.4s ease,
    box-shadow 0.4s ease;
}
.reached .dot {
  background: var(--coral);
  transform: scale(1.3);
  box-shadow: 0 0 0 6px var(--blush);
}
.final .dot {
  width: 26px;
  height: 26px;
}

.card {
  grid-row: 1;
  position: relative;
  z-index: 4;
  max-width: 340px;
  padding: 1.1rem 1.4rem 1.2rem;
  background: var(--paper);
  border: 1px solid #ede7da;
  border-radius: 14px;
  box-shadow: 0 10px 30px -18px rgba(40, 61, 56, 0.35);
  opacity: 0.45;
  transform: translateY(14px);
  transition:
    opacity 0.6s ease,
    transform 0.6s ease;
}
.reached .card {
  opacity: 1;
  transform: none;
}
.stop--left .card {
  grid-column: 1;
  justify-self: end;
  text-align: right;
}
.stop--right .card {
  grid-column: 3;
  justify-self: start;
}
.stop--left .card-links {
  justify-content: flex-end;
}

.card-final {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--brick);
}
.card-time {
  font-size: 1.7rem;
  font-weight: 600;
  line-height: 1.1;
}
.final .card-time {
  color: var(--brick);
}
.card-title {
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.25;
  margin-top: 0.15rem;
}
.card-place {
  font-size: 1.15rem;
}
.card-address {
  font-size: 1.05rem;
  color: var(--green);
}
.card-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.8rem;
}
.card-links a {
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--brick);
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--brick);
  line-height: 1.2;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}
.card-links a:hover,
.card-links a:focus-visible {
  background: var(--brick);
  color: var(--paper);
}

/* Long séparateur « correspondance » entre deux escales */
.correspondance {
  position: relative;
  z-index: 3;
  width: min(520px, 88%);
  margin: 13vh auto 0;
  padding: 0.4rem 1rem;
  border-radius: 10px;
  background: var(--blush);
  text-align: center;
  font-style: italic;
  font-size: 1.15rem;
  color: var(--brick);
}

/* ── Avion ───────────────────────────────────────────────── */
.plane {
  position: fixed;
  top: 0;
  left: 50%;
  z-index: 2; /* au-dessus de la ligne, sous les cartes */
  width: 60px;
  height: 60px;
  margin-top: -30px;
  pointer-events: none;
  will-change: transform, opacity;
}
.plane-svg {
  width: 100%;
  height: 100%;
  animation: bank 4s ease-in-out infinite alternate;
}
.heading {
  transform-origin: 32px 32px;
  transform: rotate(180deg);
  transition: transform 0.4s ease;
}
.heading.up {
  transform: rotate(0deg);
}
@keyframes bank {
  from { transform: rotate(-5deg) translateX(-3px); }
  to { transform: rotate(5deg) translateX(3px); }
}

/* ── Arrivée ─────────────────────────────────────────────── */
.deroule-arrival {
  margin-top: 6rem;
}
.deroule-end {
  margin-top: 2.5rem;
  text-align: center;
}
.end-script {
  font-family: 'Pinyon Script', cursive;
  font-size: clamp(2rem, 6vw, 2.8rem);
  color: var(--brick);
}
.end-note {
  margin-top: 0.4rem;
  font-size: 1.2rem;
  color: var(--green);
}
.end-note strong {
  font-weight: 600;
  color: var(--ink);
}

/* ── Téléphone : cartes centrées, l'avion passe dessous ──── */
@media (max-width: 720px) {
  .deroule {
    padding-top: 9rem;
  }
  .stop {
    grid-template-columns: 1fr;
    justify-items: center;
    row-gap: 1rem;
    margin-top: 22vh;
  }
  .dot {
    grid-column: 1;
  }
  .stop--left .card,
  .stop--right .card {
    grid-column: 1;
    grid-row: 2;
    justify-self: center;
    text-align: center;
  }
  .stop--left .card-links,
  .stop--right .card-links {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .plane-svg {
    animation: none;
  }
  .heading {
    transition: none;
  }
  .card {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
