<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

// Les pétales s'ouvrent quand la fleur entre dans l'écran, une seule fois.
const root = ref<SVGSVGElement | null>(null)
const bloomed = ref(false)
let observer: IntersectionObserver | null = null

onMounted(() => {
  if (!root.value) return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        bloomed.value = true
        observer?.disconnect()
      }
    },
    { threshold: 0.3 },
  )
  observer.observe(root.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <svg
    ref="root"
    class="strelitzia"
    :class="{ bloomed }"
    viewBox="0 0 300 260"
    aria-hidden="true"
  >
    <g class="sway">
      <!-- feuilles qui sortent du coin -->
      <g class="leaf leaf-1">
        <path d="M-10 -10 C 60 8, 150 22, 205 74 C 140 62, 52 52, -10 32 Z" fill="#395A45" />
        <path d="M-6 8 C 70 26, 140 44, 200 72" stroke="#BCDDB1" stroke-width="1.6" fill="none" />
      </g>
      <g class="leaf leaf-2">
        <path d="M-10 40 C 40 70, 102 122, 128 198 C 82 152, 30 112, -10 84 Z" fill="#283D38" />
        <path d="M-6 60 C 46 92, 96 140, 126 196" stroke="#BCDDB1" stroke-width="1.4" fill="none" />
      </g>

      <!-- tige et bractée (le « bec ») -->
      <path d="M-10 232 C 60 216, 112 192, 152 162" stroke="#395A45" stroke-width="7" fill="none" stroke-linecap="round" />
      <path d="M140 168 C 190 180, 252 170, 294 146 C 246 150, 190 152, 145 156 Z" fill="#395A45" />
      <path d="M150 157 C 200 153, 250 150, 292 147" stroke="#B94A3F" stroke-width="2" fill="none" />

      <!-- pétales, de l'arrière vers l'avant -->
      <path class="petal p1" d="M198 154 C 178 115, 162 86, 140 58 C 170 82, 196 112, 206 154 Z" fill="#FE9172" />
      <path class="petal p2" d="M200 154 C 192 110, 196 70, 214 28 C 216 72, 214 112, 210 154 Z" fill="#FE9172" />
      <path class="petal p3" d="M206 154 C 214 105, 236 68, 268 36 C 250 78, 230 114, 214 154 Z" fill="#FF7369" />
      <path class="petal p4" d="M206 152 C 218 118, 240 92, 270 70 C 248 100, 226 126, 212 154 Z" fill="#283D38" />
      <path class="petal p5" d="M204 154 C 222 120, 252 100, 288 88 C 262 108, 236 128, 212 155 Z" fill="#B94A3F" />
    </g>
  </svg>
</template>

<style scoped>
.strelitzia {
  display: block;
  overflow: visible;
}

.sway {
  transform-box: view-box;
  transform-origin: 0 230px;
}
.bloomed .sway {
  animation: sway 7s ease-in-out 1.6s infinite alternate;
}

.leaf {
  transform-box: view-box;
  transform-origin: 0 0;
  transform: rotate(-14deg) scale(0.6);
  opacity: 0;
  transition:
    transform 1.1s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.8s ease;
}
.leaf-2 {
  transition-delay: 0.15s;
}
.bloomed .leaf {
  transform: none;
  opacity: 1;
}

.petal {
  transform-box: view-box;
  transform-origin: 206px 154px;
  transform: scale(0) rotate(-25deg);
  opacity: 0;
  transition:
    transform 0.9s cubic-bezier(0.3, 1.4, 0.5, 1),
    opacity 0.4s ease;
}
.bloomed .petal {
  transform: none;
  opacity: 1;
}
.bloomed .p1 { transition-delay: 0.5s; }
.bloomed .p2 { transition-delay: 0.65s; }
.bloomed .p3 { transition-delay: 0.8s; }
.bloomed .p4 { transition-delay: 0.95s; }
.bloomed .p5 { transition-delay: 1.1s; }

@keyframes sway {
  from { transform: rotate(-1.5deg); }
  to { transform: rotate(2deg); }
}

@media (prefers-reduced-motion: reduce) {
  .leaf,
  .petal {
    transform: none;
    opacity: 1;
    transition: none;
  }
  .bloomed .sway {
    animation: none;
  }
}
</style>
