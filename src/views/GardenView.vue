<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { useGarden } from '../composables/useGarden'
import PlantIllustration from '../components/PlantIllustration.vue'

const { plant, water, happiness, life, days, musicOn, motionPaused, weather, weatherLoading, weatherError, loadWeather, stateLabel, advanceGardenTime, resetGardenClock, waterPlant, toggleMusic } = useGarden()
const musicError = ref('')
const careAnnouncement = ref('')
const watering = ref(false)
const plantStageRef = ref(null)
const wateringCanRef = ref(null)
const isDraggingCan = ref(false)
const canDragMoved = ref(false)
const skipCanClick = ref(false)
const dragPosition = ref({ x: 0, y: 0 })
let pointerStart = { x: 0, y: 0 }
let pointerOffset = { x: 0, y: 0 }
let dragPointerId = null
const plantSize = computed(() => Math.min(1.12, 0.86 + (Math.max(1, days.value) - 1) * 0.026))
const waterDisplay = computed(() => Math.round(water.value))
const lifeDisplay = computed(() => Math.round(life.value))
const happinessDisplay = computed(() => Math.round(happiness.value))
const weatherMood = computed(() => {
  const code = weather.value?.weatherCode
  if (code == null) return 'weather-neutral'
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) return 'weather-rain'
  if ([3, 45, 48].includes(code)) return 'weather-cloudy'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'weather-snow'
  if ([0, 1].includes(code)) return 'weather-sunny'
  return 'weather-soft'
})
let motion
let entrance
let growthTimer
let audioContext
let noteTimer
let noteIndex = 0
let announcementTimer
let wateringTimer
const melody = [523.25, 659.25, 783.99, 659.25]

function playGardenNote() {
  if (!audioContext || !musicOn.value) return
  const now = audioContext.currentTime
  const oscillator = audioContext.createOscillator()
  const volume = audioContext.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = melody[noteIndex % melody.length]
  noteIndex += 1
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.exponentialRampToValueAtTime(0.025, now + 0.08)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.62)
  oscillator.connect(volume)
  volume.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + 0.65)
  noteTimer = window.setTimeout(playGardenNote, 820)
}

function stopGardenMusic() {
  window.clearTimeout(noteTimer)
  const context = audioContext
  audioContext = null
  if (context && context.state !== 'closed') context.close()
}

async function toggleGardenMusic() {
  musicError.value = ''
  if (musicOn.value) {
    stopGardenMusic()
    toggleMusic()
    return
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) {
    musicError.value = 'Aquest navegador no pot reproduir el so.'
    return
  }

  try {
    audioContext = new AudioContextClass()
    await audioContext.resume()
    toggleMusic()
    playGardenNote()
  } catch {
    stopGardenMusic()
    musicError.value = 'No s’ha pogut iniciar el so. Torna-ho a provar.'
  }
}

function formatWeatherTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('ca-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }).format(date)
}

function waterAndAnnounce() {
  waterPlant()
  watering.value = true
  window.clearTimeout(wateringTimer)
  wateringTimer = window.setTimeout(() => { watering.value = false }, 1250)
  careAnnouncement.value = ''
  window.clearTimeout(announcementTimer)
  announcementTimer = window.setTimeout(() => {
    careAnnouncement.value = `Aigua: ${water.value}%. Vida: ${life.value}%.`
  }, 0)
}

function removeCanDragListeners() {
  window.removeEventListener('pointermove', moveCanDrag)
  window.removeEventListener('pointerup', endCanDrag)
  window.removeEventListener('pointercancel', cancelCanDrag)
}

function startCanDrag(event) {
  if (event.button != null && event.button !== 0) return
  const canElement = wateringCanRef.value
  const bounds = canElement?.getBoundingClientRect()
  if (!bounds) return

  event.preventDefault()
  dragPointerId = event.pointerId
  pointerStart = { x: event.clientX, y: event.clientY }
  pointerOffset = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
  dragPosition.value = { x: bounds.left, y: bounds.top }
  canDragMoved.value = false
  isDraggingCan.value = true
  window.addEventListener('pointermove', moveCanDrag)
  window.addEventListener('pointerup', endCanDrag)
  window.addEventListener('pointercancel', cancelCanDrag)
}

function moveCanDrag(event) {
  if (!isDraggingCan.value || event.pointerId !== dragPointerId) return
  if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 8) {
    canDragMoved.value = true
  }
  if (!canDragMoved.value) return

  const bounds = wateringCanRef.value?.getBoundingClientRect()
  if (!bounds) return
  dragPosition.value = {
    x: Math.max(0, Math.min(window.innerWidth - bounds.width, event.clientX - pointerOffset.x)),
    y: Math.max(0, Math.min(window.innerHeight - bounds.height, event.clientY - pointerOffset.y)),
  }
}

function endCanDrag(event) {
  if (!isDraggingCan.value || event.pointerId !== dragPointerId) return
  moveCanDrag(event)
  const moved = canDragMoved.value
  const plant = plantStageRef.value?.querySelector('.plant-illustration')?.getBoundingClientRect()
  const droppedOnPlant = Boolean(moved && plant &&
    event.clientX >= plant.left - 36 && event.clientX <= plant.right + 36 &&
    event.clientY >= plant.top - 36 && event.clientY <= plant.bottom + 36)

  removeCanDragListeners()
  dragPointerId = null
  isDraggingCan.value = false
  if (moved) {
    skipCanClick.value = true
    if (droppedOnPlant) waterAndAnnounce()
    window.setTimeout(() => { skipCanClick.value = false; canDragMoved.value = false }, 0)
  }
}

function cancelCanDrag(event) {
  if (event?.pointerId != null && event.pointerId !== dragPointerId) return
  removeCanDragListeners()
  dragPointerId = null
  isDraggingCan.value = false
  canDragMoved.value = false
}

function handleCanClick() {
  if (skipCanClick.value) return
  waterAndAnnounce()
}

function handleVisibilityChange() {
  resetGardenClock()
}

onMounted(() => {
  resetGardenClock()
  growthTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible') advanceGardenTime()
  }, 30_000)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reducedMotion) {
    motion = gsap.to('.plant-illustration', { y: -8, rotate: 1.5, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' })
    entrance = gsap.from('.garden-card:not(.watering-tool-card)', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08, ease: 'power2.out' })
  }
})
watch(motionPaused, (paused) => { motion?.paused(paused); entrance?.paused(paused) })
watch(plant, (selectedPlant) => {
  if (!selectedPlant && musicOn.value) {
    stopGardenMusic()
    toggleMusic()
  }
})
onUnmounted(() => { removeCanDragListeners(); document.removeEventListener('visibilitychange', handleVisibilityChange); resetGardenClock(); window.clearInterval(growthTimer); window.clearTimeout(announcementTimer); window.clearTimeout(wateringTimer); motion?.kill(); entrance?.kill(); if (musicOn.value) { stopGardenMusic(); toggleMusic() } else stopGardenMusic() })
</script>

<template>
  <section class="view-content garden-view" aria-labelledby="garden-title">
    <div class="page-heading">
      <div>
        <div class="eyebrow"><span class="eyebrow-flower">✳</span> UN RACÓ PER A TU</div>
        <h1 id="garden-title">El teu jardí<span class="heading-period">.</span></h1>
        <p class="heading-description">Un petit lloc per cuidar, escoltar i créixer.</p>
      </div>
      <div class="day-stamp"><span class="day-number">{{ String(days).padStart(2, '0') }}</span><span class="day-label">DIA AL<br />JARDÍ</span></div>
    </div>

    <div v-if="plant" class="garden-layout">
      <section ref="plantStageRef" class="garden-card plant-stage-card" :class="[weatherMood, { 'motion-paused': motionPaused }]" aria-label="Escena de la teva planta">
        <div class="stage-topline"><span class="stage-tag"><span class="stage-live-dot"></span> ARA, AQUÍ</span><span class="plant-latitude">LLEIDA · CATALUNYA</span></div>
        <div class="weather-chip" aria-live="polite"><span class="weather-icon" aria-hidden="true">{{ weather?.icon || '🌡️' }}</span><span><strong>{{ weatherLoading ? 'Carregant el temps…' : weather?.condition || 'Temps no disponible' }}</strong><small v-if="weather">{{ weather.temperature }}°C · Lleida</small><small v-if="weather?.updatedAt">Dada de les {{ formatWeatherTime(weather.updatedAt) }}</small><small v-else-if="weatherError">No s’han pogut carregar les dades</small></span></div>
        <div class="sun-orb" aria-hidden="true"></div>
        <div class="stage-ground" aria-hidden="true"></div>
        <button type="button" class="plant-illustration" :style="{ '--plant-color': plant.color, '--plant-scale': plantSize }" :aria-label="`Regar la teva ${plant.name}`" @click="waterAndAnnounce">
          <PlantIllustration :species="plant.id" />
          <span class="plant-shadow" aria-hidden="true"></span>
        </button>
        <div v-if="watering" class="water-pour" aria-hidden="true">
          <span v-for="drop in 7" :key="drop" class="water-drop" :style="{ '--drop-delay': `${drop * 55}ms`, '--drop-offset': `${(drop - 1) * 12}px` }"></span>
        </div>
        <div class="stage-caption"><span class="caption-line"></span><span>LA TEVA COMPANYA</span><span class="caption-line"></span></div>
        <div class="plant-nameplate"><h2>{{ plant.name }}</h2><p>{{ plant.botanicalName }}</p></div>
        <div class="stage-bottomline"><span>DIA DE JARDÍ {{ days }}</span><span>✳</span><span>ARRELS COMPARTIDES</span></div>
        <div class="grass grass-one" aria-hidden="true">〰</div><div class="grass grass-two" aria-hidden="true">〰</div>
      </section>

      <div class="right-rail">
        <p class="sr-only" role="status" aria-live="polite">{{ careAnnouncement }}</p>
        <section class="garden-card feeling-card">
          <div class="card-topline"><span class="card-label">EL SEU POLS</span><span class="pulse-icon" aria-hidden="true">⌁</span></div>
          <p class="feeling-state">{{ stateLabel }}</p>
          <div class="stat-row"><span>Vida</span><strong>{{ lifeDisplay }}<small>%</small></strong></div><div class="meter"><span class="meter-life" :style="{ width: `${life}%` }"></span></div>
          <div class="stat-row"><span>Aigua</span><strong>{{ waterDisplay }}<small>%</small></strong></div><div class="meter"><span class="meter-water" :style="{ width: `${water}%` }"></span></div>
          <div class="stat-row"><span>Felicitat</span><strong>{{ happinessDisplay }}<small>%</small></strong></div><div class="meter"><span class="meter-happy" :style="{ width: `${happiness}%` }"></span></div>
          <div class="feeling-note"><span aria-hidden="true">✳</span> {{ weather?.mood || 'El jardí espera les dades del temps.' }}</div>
        </section>

        <section class="garden-card watering-tool-card" aria-label="Regar la planta">
          <div class="watering-tool-copy"><span class="card-label">REGAR LA PLANTA</span><p>Arrossega la regadora fins a les fulles.</p></div>
          <button
            ref="wateringCanRef"
            type="button"
            class="watering-can"
            :class="{ 'is-watering': watering, 'is-dragging': isDraggingCan }"
            :style="isDraggingCan ? { position: 'fixed', left: `${dragPosition.x}px`, top: `${dragPosition.y}px`, zIndex: 1000 } : {}"
            aria-label="Arrossega la regadora fins a la planta per regar-la; també pots fer clic"
            @pointerdown="startCanDrag"
            @click="handleCanClick"
          >
            <svg viewBox="0 0 120 86" aria-hidden="true" focusable="false">
              <path class="can-handle" d="M53 37V24C53 7 82 6 91 25" />
              <path class="can-spout" d="M45 39 17 26l-6 7 30 18" />
              <path class="can-rose" d="m15 22-9 2 2 12 9-2Z" />
              <path class="can-body" d="M43 34h48c6 0 10 4 10 10v24c0 6-4 9-10 9H47c-6 0-9-3-9-9V43c0-5 1-9 5-9Z" />
              <path class="can-highlight" d="M48 43v23c0 2 1 4 4 4" />
              <circle class="can-rivet" cx="91" cy="42" r="2" />
            </svg>
          </button>
        </section>

        <section class="garden-card care-card">
          <div class="care-copy"><span class="card-label">UNA MICA DE CURA</span><h3>Les coses petites<br />també fan créixer.</h3></div>
          <div class="care-actions">
            
            <button class="care-button music-button" :aria-pressed="musicOn" @click="toggleGardenMusic"><span class="care-button-icon" aria-hidden="true">♫</span><span><strong>{{ musicOn ? 'Música encesa' : 'Posar música' }}</strong><small>{{ musicOn ? 'un petit concert' : 'compartir un so' }}</small></span><span class="button-arrow" aria-hidden="true">{{ musicOn ? '♪' : '↗' }}</span></button>
          </div>
          <p v-if="musicError" class="music-error" role="alert">{{ musicError }}</p>
        </section>

        <div class="garden-quote"><span aria-hidden="true">“</span><p>Cap fulla no creix<br />de la mateixa manera.</p><small>— NOTES DEL JARDÍ</small></div>
      </div>
    </div>
    <p class="data-note time-note"><span aria-hidden="true">⌁</span><span>Temps accelerat: cada 30 segons amb el jardí visible compta com un dia.</span></p>
    <p class="data-note"><span aria-hidden="true">ⓘ</span><span>{{ weatherError ? 'No s’han pogut actualitzar les dades del temps. Comprova la connexió a internet.' : 'Temps actual de Lleida · Dades de' }} <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a><button v-if="weatherError" class="weather-retry" type="button" @click="loadWeather">Torna-ho a provar</button></span></p>
  </section>
</template>
