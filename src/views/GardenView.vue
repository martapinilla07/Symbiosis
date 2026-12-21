<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { useGarden } from '../composables/useGarden'
import PlantIllustration from '../components/PlantIllustration.vue'
import StimulusLab from '../components/StimulusLab.vue'
import PlantJournal from '../components/PlantJournal.vue'
import ExplanationDialog from '../components/ExplanationDialog.vue'
import { stimulusInfo } from '../data/plantSimulation'

const { plant, water, happiness, life, days, growth, lightLevel, lastStimulus, musicOn, motionPaused, weather, weatherLoading, weatherError, loadWeather, stateLabel, advanceGardenTime, resetGardenClock, waterPlant, toggleMusic, applyStimulus } = useGarden()
const musicError = ref('')
const infoKey = ref('')
const visibleResponse = ref('')
const careAnnouncement = ref('')
const watering = ref(false)
const responseKind = ref('')
const plantStageRef = ref(null)
const wateringCanRef = ref(null)
const isDraggingCan = ref(false)
const canDragMoved = ref(false)
const skipCanClick = ref(false)
const dragPosition = ref({ x: 0, y: 0 })
let pointerStart = { x: 0, y: 0 }
let pointerOffset = { x: 0, y: 0 }
let dragPointerId = null
const plantSize = computed(() => Math.min(1.12, 0.86 + 0.26 * growth.value / 100))
const waterDisplay = computed(() => Math.round(water.value))
const lifeDisplay = computed(() => Math.round(life.value))
const happinessDisplay = computed(() => Math.round(happiness.value))
const weatherMood = computed(() => {
  if (weather.value?.isDay === false) return 'weather-night'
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
let responseTimer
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
}

watch(lastStimulus, async (entry) => {
  if (!entry) return
  window.clearTimeout(responseTimer)
  responseKind.value = ''
  watering.value = false
  visibleResponse.value = ''
  careAnnouncement.value = ''
  await nextTick()
  if (lastStimulus.value?.id !== entry.id) return
  responseKind.value = entry.kind === 'words' ? 'words-' + entry.variant : entry.kind
  watering.value = entry.kind === 'water'
  careAnnouncement.value = entry.response
  visibleResponse.value = entry.response
  responseTimer = window.setTimeout(() => {
    responseKind.value = ''
    watering.value = false
    visibleResponse.value = ''
  }, 2800)
})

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
  startSceneMotion()
})
function startSceneMotion() {
  motion?.kill()
  entrance?.kill()
  if (!plant.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  motion = gsap.to('.plant-motion', { y: -8, rotate: 1.5, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' })
  entrance = gsap.from('.garden-layout .garden-card:not(.watering-tool-card)', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08, ease: 'power2.out' })
  motion.paused(motionPaused.value)
  entrance.paused(motionPaused.value)
}
watch(plant, () => { startSceneMotion() }, { flush: 'post' })
watch(motionPaused, (paused) => { motion?.paused(paused); entrance?.paused(paused) })
watch(plant, (selectedPlant) => {
  if (!selectedPlant && musicOn.value) {
    stopGardenMusic()
    toggleMusic()
  }
})
onUnmounted(() => { removeCanDragListeners(); document.removeEventListener('visibilitychange', handleVisibilityChange); resetGardenClock(); window.clearInterval(growthTimer); window.clearTimeout(responseTimer); motion?.kill(); entrance?.kill(); if (musicOn.value) { stopGardenMusic(); toggleMusic() } else stopGardenMusic() })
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
      <section ref="plantStageRef" class="garden-card plant-stage-card" :class="[weatherMood, responseKind ? 'response-' + responseKind : '', { 'motion-paused': motionPaused, 'music-playing': musicOn }]" aria-label="Escena de la teva planta">
        <div class="stage-topline"><span class="stage-tag"><span class="stage-live-dot"></span> ARA, AQUÍ</span><span class="plant-latitude">LLEIDA · CATALUNYA</span></div>
        <div class="weather-chip" aria-live="polite"><span class="weather-icon" aria-hidden="true">{{ weather?.icon || '🌡️' }}</span><span><strong>{{ weatherLoading ? 'Carregant el temps…' : weather?.condition || 'Temps no disponible' }}</strong><small v-if="weather">{{ weather.temperature }}°C · Lleida</small><small v-if="weather?.updatedAt">Dada de les {{ formatWeatherTime(weather.updatedAt) }}</small><small v-else-if="weatherError">No s’han pogut carregar les dades</small></span></div>
        <div v-if="weather?.isDay !== false" class="sun-orb" :class="{ 'sun-low': lightLevel == null || lightLevel <= 20, 'sun-direct': lightLevel != null && lightLevel >= 65 }" aria-hidden="true"></div>
        <div v-else class="moon-orb" aria-hidden="true"></div>
        <div class="stage-ground" aria-hidden="true"></div>
        <button type="button" class="plant-illustration" :style="{ '--plant-color': plant.color, '--plant-scale': plantSize }" :aria-label="`Toca les fulles de ${plant.name}`" @click="applyStimulus('touch')">
          <span class="plant-motion"><PlantIllustration :species="plant.id" /></span>
          <span class="plant-shadow" aria-hidden="true"></span>
        </button>
        <div v-if="responseKind === 'touch'" class="touch-ripple" aria-hidden="true"><i></i><i></i></div>
        <div v-if="watering" class="water-pour" aria-hidden="true">
          <span v-for="drop in 7" :key="drop" class="water-drop" :style="{ '--drop-delay': `${drop * 55}ms`, '--drop-offset': `${(drop - 1) * 12}px` }"></span>
        </div>
        <svg v-if="responseKind === 'signal'" class="signal-waves" viewBox="0 0 120 90" aria-hidden="true">
          <path d="M8 16 Q44 45 8 74 M27 22 Q56 45 27 68 M47 29 Q68 45 47 61" />
        </svg>
        <div v-if="visibleResponse" class="stage-response" aria-hidden="true">{{ visibleResponse }}</div>
        <div class="stage-caption"><span class="caption-line"></span><span>LA TEVA COMPANYA</span><span class="caption-line"></span></div>
        <div class="plant-nameplate"><h2>{{ plant.name }}</h2><p>{{ plant.botanicalName }}</p></div>
        <div class="stage-bottomline"><span>DIA DE JARDÍ {{ days }}</span><span>ARRELS COMPARTIDES</span></div>
        <div class="grass grass-one" aria-hidden="true">〰</div><div class="grass grass-two" aria-hidden="true">〰</div>
      </section>

      <div class="right-rail">
        <p class="sr-only" role="status" aria-live="polite">{{ careAnnouncement }}</p>
        <section class="garden-card feeling-card">
          <div class="card-topline"><span class="card-label">EL SEU POLS</span><span class="pulse-icon" aria-hidden="true">⌁</span></div>
          <p class="feeling-state">{{ stateLabel }}</p>
          <div class="stat-row"><span>Vida</span><strong>{{ lifeDisplay }}<small>%</small></strong></div><div class="meter" role="progressbar" aria-label="Vida de la planta" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="lifeDisplay"><span class="meter-life" aria-hidden="true" :style="{ width: `${life}%` }"></span></div>
          <div class="stat-row"><span>Aigua</span><strong>{{ waterDisplay }}<small>%</small></strong></div><div class="meter" role="progressbar" aria-label="Aigua de la planta" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="waterDisplay"><span class="meter-water" aria-hidden="true" :style="{ width: `${water}%` }"></span></div>
          <div class="stat-row"><span>Felicitat</span><strong>{{ happinessDisplay }}<small>%</small></strong></div><div class="meter" role="progressbar" aria-label="Felicitat de la planta" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="happinessDisplay"><span class="meter-happy" aria-hidden="true" :style="{ width: `${happiness}%` }"></span></div>
          <div class="feeling-note"><span aria-hidden="true">✳</span> {{ weather?.mood || 'El jardí espera les dades del temps.' }}</div>
        </section>

        <section class="garden-card watering-tool-card" aria-label="Regar la planta">
          <div class="watering-tool-copy"><span class="card-label">REGAR LA PLANTA</span><p>Arrossega la regadora fins a les fulles.</p><button type="button" class="water-info" @click="infoKey = 'water'">Per què?</button></div>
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

        <StimulusLab @toggle-music="toggleGardenMusic" />
        <p v-if="musicError" class="music-error" role="alert">{{ musicError }}</p>
      </div>
    </div>
    <PlantJournal v-if="plant" />
    <ExplanationDialog v-if="infoKey" :info="stimulusInfo[infoKey]" source-url="https://www.annualreviews.org/content/journals/10.1146/annurev-ecolsys-010421-020045" @close="infoKey = ''" />
    <p class="data-note"><span aria-hidden="true">ⓘ</span><span>{{ weatherError ? 'No s’han pogut actualitzar les dades del temps. Comprova la connexió a internet.' : 'Temps actual de Lleida · Dades de' }} <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a><button v-if="weatherError" class="weather-retry" type="button" @click="loadWeather">Torna-ho a provar</button></span></p>
  </section>
</template>

<style scoped>
.garden-layout { align-items: start; }
.plant-stage-card { position: sticky; top: 85px; }
.right-rail { grid-template-rows: none; align-content: start; }
.water-info { justify-self: start; border: 1px solid #aebfa7; border-radius: 8px; background: #eef2e8; color: #345d42; padding: 4px 8px; font-size: 12px; cursor: pointer; }
.plant-motion { display: grid; place-items: center; }
.stage-response { position: absolute; z-index: 5; top: 22%; left: 50%; transform: translateX(-50%); width: max-content; max-width: 82%; padding: 8px 13px; border: 1px solid #a6b99b; border-radius: 14px; background: #f7f8eeed; color: #304c35; font-size: 13px; line-height: 1.35; text-align: center; pointer-events: none; }
.touch-ripple { position: absolute; z-index: 4; left: 50%; top: 46%; pointer-events: none; }
.touch-ripple i { position: absolute; width: 95px; height: 95px; border: 2px solid #65885e; border-radius: 50%; animation: touch-ring 1s ease-out 2; }
.touch-ripple i + i { animation-delay: .35s; }
@keyframes touch-ring { from { opacity: .8; transform: translate(-50%, -50%) scale(.3); } to { opacity: 0; transform: translate(-50%, -50%) scale(2.1); } }
.music-playing :deep(.plant-leaf) { transform-box: fill-box; transform-origin: center bottom; animation: leaf-response .38s ease-in-out infinite alternate; }
.plant-stage-card.weather-night { background: linear-gradient(155deg, #263a43, #40555c 58%, #52634f); }
.weather-night .stage-topline, .weather-night .stage-caption, .weather-night .stage-bottomline, .weather-night .plant-nameplate { color: #e3eadc; }
.moon-orb { position: absolute; top: 60px; right: 70px; width: 65px; height: 65px; border-radius: 50%; background: #e5e6cf; box-shadow: 0 0 25px #e5e6cf55; }
.sun-orb.sun-low { opacity: .2; }
.sun-orb.sun-direct { opacity: 1; box-shadow: 0 0 45px #f4d79080; }
.response-touch :deep(.plant-leaf), .response-music :deep(.plant-leaf) { transform-box: fill-box; transform-origin: center bottom; animation: leaf-touch .32s ease-in-out 6 alternate; }
.response-music :deep(.plant-leaf) { animation-duration: .23s; }
@keyframes leaf-touch { from { transform: rotate(-13deg); } to { transform: rotate(17deg); } }
.response-words-kind :deep(.plant-leaf) { transform-box: fill-box; transform-origin: center bottom; animation: leaf-relax .8s ease-in-out 2 alternate; }
.response-words-harsh :deep(.plant-leaf) { transform-box: fill-box; transform-origin: center bottom; animation: leaf-response .16s ease-in-out 6 alternate; }
.response-light :deep(.plant-leaf) { transform-box: fill-box; transform-origin: center bottom; animation: leaf-relax .7s ease-in-out 2 alternate; }
.signal-waves { position: absolute; z-index: 3; left: 18%; top: 34%; width: 90px; pointer-events: none; fill: none; stroke: #638762; stroke-width: 3; stroke-linecap: round; animation: signal-arrive 1.5s ease-out both; }
@keyframes leaf-response { from { transform: rotate(-5deg); } to { transform: rotate(7deg); } }
@keyframes leaf-relax { from { transform: rotate(0); } to { transform: rotate(-5deg); } }
@keyframes signal-arrive { from { opacity: 0; transform: translateX(-15px); } 25% { opacity: 1; } to { opacity: 0; transform: translateX(30px); } }
@media (max-width: 620px) {
  .garden-layout { display: flex; flex-direction: column; }
  .plant-stage-card, .right-rail { width: 100%; }
  .plant-stage-card { position: sticky; top: 100px; z-index: 4; min-height: 290px; }
  .plant-illustration { bottom: 67px; width: 140px; height: 175px; }
  .plant-motion :deep(.plant-svg) { width: 130px; height: 170px; }
  .stage-caption { bottom: 48px; }
  .plant-nameplate { bottom: 13px; }
  .stage-bottomline { display: none; }
  .stage-response { top: 29%; font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) { .plant-stage-card :deep(.plant-leaf), .signal-waves, .touch-ripple i { animation: none !important; } }
</style>
