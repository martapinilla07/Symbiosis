<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

defineProps({
  seeds: { type: Array, required: true },
})

const emit = defineEmits(['choose'])
const dialogRef = ref(null)
let previousFocus

function trapTab(event) {
  if (event.key !== 'Tab' || !dialogRef.value) return
  const focusable = dialogRef.value.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) {
    event.preventDefault()
    dialogRef.value.focus()
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  } else if (!dialogRef.value.contains(document.activeElement)) {
    event.preventDefault()
    first.focus()
  }
}

onMounted(async () => {
  previousFocus = document.activeElement
  await nextTick()
  dialogRef.value?.querySelector('button')?.focus()
  document.addEventListener('keydown', trapTab)
})

onUnmounted(() => {
  document.removeEventListener('keydown', trapTab)
  const target = previousFocus?.isConnected && previousFocus !== document.body
    ? previousFocus
    : document.querySelector('#garden-title') || document.querySelector('#main-content')
  if (target) {
    if (!target.matches('a, button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1')
    target.focus()
  }
})
</script>

<template>
  <div class="modal-backdrop" role="presentation">
    <section ref="dialogRef" class="seed-modal" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="welcome-title" aria-describedby="welcome-copy">
      <div class="modal-kicker"><span aria-hidden="true">✳</span> UNA PETITA INVITACIÓ</div>
      <h1 id="welcome-title">Tot comença<br />amb una llavor.</h1>
      <p id="welcome-copy">Tria la companya que t'agradaria cuidar. Cada planta creix a la seva manera.</p>
      <div class="seed-options">
        <button type="button" v-for="seed in seeds" :key="seed.id" class="seed-option" @click="emit('choose', seed)">
          <span class="seed-emoji" aria-hidden="true">{{ seed.emoji }}</span>
          <span class="seed-option-copy"><strong>{{ seed.name }}</strong><small>{{ seed.description }}</small></span>
          <span class="seed-arrow" aria-hidden="true">↗</span>
        </button>
      </div>
      <div class="modal-footnote"><span aria-hidden="true">♡</span> Pots tornar-hi quan vulguis. La teva planta t'esperarà.</div>
    </section>
  </div>
</template>
