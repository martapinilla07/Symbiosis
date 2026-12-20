import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import communityData from '../data/community-plants.json'
import { getPlantNeeds, growthBalance, estimateLight, stimulusResponse } from '../data/plantSimulation'
import { weather } from '../composables/useWeather'

const STORAGE_KEY = 'symbiosis-garden-v2'
const GARDEN_DAY_MS = 30 * 1000
let entrySequence = 0

function readSavedGarden() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

export const useGardenStore = defineStore('garden', () => {
  const saved = readSavedGarden()
  const seeds = ref([])
  const seedsLoading = ref(true)
  const seedsError = ref('')
  const communityPlants = communityData
  const plant = ref(saved?.plant || null)
  const water = ref(saved?.water ?? 55)
  const happiness = ref(saved?.happiness ?? 68)
  const life = ref(saved?.life ?? 92)
  const days = ref(saved?.days ?? 1)
  const lastSimulatedAt = ref(saved?.lastSimulatedAt ?? Date.now())
  const lightLevel = computed(() => estimateLight(weather.value))
  const needs = computed(() => getPlantNeeds(plant.value))
  const growth = ref(saved?.growth ?? Math.min(100, Math.max(0, days.value - 1) / needs.value.growthDays * 100))
  const journal = ref(Array.isArray(saved?.journal) ? saved.journal : [])
  const lastStimulus = ref(null)
  const musicOn = ref(false)
  const motionPaused = ref(false)
  const messages = ref(saved?.messages || [])
  const selectedSignal = ref('')

  async function loadSeeds() {
    seedsLoading.value = true
    seedsError.value = ''
    try {
      const snapshot = await getDocs(collection(db, 'llavors'))
      seeds.value = snapshot.docs.map((seedDocument) => ({
        ...seedDocument.data(),
        id: seedDocument.id.toLowerCase(),
      }))
      if (seeds.value.length === 0) seedsError.value = 'La col·lecció «llavors» no conté cap llavor.'
    } catch (error) {
      console.error('Error carregant llavors de Firestore:', error)
      seedsError.value = error.code === 'permission-denied'
        ? 'Firestore no permet llegir les llavors. Revisa les regles de seguretat.'
        : 'No s’han pogut carregar les llavors. Revisa la connexió amb Firebase.'
    } finally {
      seedsLoading.value = false
    }
  }

  const stateLabel = computed(() => {
    if (life.value < 30) return 'Necessita una mica de cura'
    if (happiness.value > 78) return 'Se sent acompanyada'
    return 'Creix al seu ritme'
  })

  function recordStimulus(kind, variant = 'default', detail = '', notify = true) {
    if (!plant.value) return
    const entry = {
      id: Date.now() + '-' + (++entrySequence),
      kind, variant, detail,
      response: stimulusResponse(kind, variant),
      day: days.value,
      at: new Date().toISOString(),
    }
    journal.value.unshift(entry)
    journal.value = journal.value.slice(0, 60)
    if (notify) lastStimulus.value = entry
  }

  watch([plant, water, happiness, life, days, lastSimulatedAt, messages, growth, journal], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        plant: plant.value, water: water.value, happiness: happiness.value,
        life: life.value, days: days.value, lastSimulatedAt: lastSimulatedAt.value,
        messages: messages.value, growth: growth.value,
        journal: journal.value,
      }))
    } catch {
      // El navegador pot tenir l'emmagatzematge local desactivat.
    }
  }, { deep: true })

  function advanceGardenTime() {
    if (!plant.value?.plantedAt) return
    if (lightLevel.value == null) {
      lastSimulatedAt.value = Date.now()
      return
    }
    const now = Date.now()
    const previous = Number(lastSimulatedAt.value)
    if (!Number.isFinite(previous) || previous > now) {
      lastSimulatedAt.value = now
      return
    }
    if (now - previous < GARDEN_DAY_MS) return

    days.value += 1
    water.value = Math.max(0, water.value - (1.5 + lightLevel.value / 50))
    const balance = growthBalance(water.value, lightLevel.value, needs.value)
    life.value = Math.max(0, Math.min(100, life.value + (balance < 0.45 ? -2 : 0.5)))
    growth.value = Math.min(100, growth.value + (100 / needs.value.growthDays) * balance * life.value / 100)
    recordStimulus('growth', balance >= 0.75 ? 'balanced' : 'limited', '', false)
    lastSimulatedAt.value = now
  }

  function resetGardenClock() {
    lastSimulatedAt.value = Date.now()
  }

  function chooseSeed(seed) {
    plant.value = { ...seed, plantedAt: new Date().toISOString() }
    water.value = 50
    happiness.value = 52
    life.value = 100
    days.value = 1
    growth.value = 0
    messages.value = []
    journal.value = []
    lastSimulatedAt.value = Date.now()
    recordStimulus('planting')
  }

  function waterPlant() {
    if (!plant.value) return
    advanceGardenTime()
    water.value = Math.min(100, water.value + 10)
    const upper = { low: 55, medium: 70, high: 85 }[needs.value.water]
    recordStimulus('water', water.value > upper ? 'excess' : 'normal')
  }

  function applyStimulus(kind, variant = 'default', detail = '') {
    if (!plant.value) return
    if (kind === 'words') {
      if (!['kind', 'neutral', 'harsh'].includes(variant)) return
      const change = variant === 'kind' ? 2 : variant === 'harsh' ? -2 : 0
      happiness.value = Math.max(0, Math.min(100, happiness.value + change))
    } else if (kind !== 'touch' && kind !== 'signal') {
      return
    }
    recordStimulus(kind, variant, String(detail).trim().slice(0, 160))
  }

  function toggleMusic() {
    musicOn.value = !musicOn.value
    if (musicOn.value) recordStimulus('music')
  }

  function sendMessage(text, signal, recipient = '') {
    if (!text.trim()) return
    messages.value.unshift({ id: Date.now(), author: 'la_teva_planta', text: text.trim(), signal, recipient, time: 'ara' })
    recordStimulus('signal', 'sent', recipient ? 'Cap a ' + recipient : '')
  }

  function sendNetworkSignal(neighborId, signal, text, reply) {
    const neighbor = communityPlants.find(item => item.id === neighborId)
    if (!neighbor) return
    const at = new Date().toISOString()
    const id = Date.now() + '-' + (++entrySequence)
    const outgoing = {
      id: id + '-out', author: 'La teva planta', recipient: neighbor.alias,
      signal, text: String(text || '').trim().slice(0, 160) || 'Senyal enviat a ' + neighbor.alias,
      direction: 'outgoing', at, time: 'ara', simulated: true,
    }
    const incoming = {
      id: id + '-in', author: neighbor.alias, recipient: 'La teva planta',
      signal, text: String(reply), direction: 'incoming', at, time: 'ara', simulated: true,
    }
    messages.value = [incoming, outgoing, ...messages.value].slice(0, 100)
    recordStimulus('signal', 'sent', 'Cap a ' + neighbor.alias, false)
    recordStimulus('signal', 'received', 'De ' + neighbor.alias, false)
  }

  function startAgain(seed) {
    chooseSeed(seed)
  }

  return {
    seeds, seedsLoading, seedsError, loadSeeds, communityPlants, plant, water,
    happiness, life, days, lightLevel, growth, needs, journal, lastStimulus,
    musicOn, motionPaused, messages, selectedSignal, stateLabel, advanceGardenTime,
    resetGardenClock, chooseSeed, waterPlant, applyStimulus, toggleMusic, sendMessage, sendNetworkSignal, startAgain,
  }
})
