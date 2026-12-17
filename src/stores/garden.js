import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import communityData from '../data/community-plants.json'

//per poder editar el temps que passa entre dies del jardí, canviar el valor de GARDEN_DAY_MS. Ara mateix està a 30 segons per poder fer proves més ràpidament.
const STORAGE_KEY = 'symbiosis-garden-v2'
const GARDEN_DAY_MS = 30 * 1000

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

      if (seeds.value.length === 0) {
        seedsError.value = 'La col·lecció «seeds» no conté cap llavor.'
      }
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

  watch([plant, water, happiness, life, days, lastSimulatedAt, messages], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        plant: plant.value,
        water: water.value,
        happiness: happiness.value,
        life: life.value,
        days: days.value,
        lastSimulatedAt: lastSimulatedAt.value,
        messages: messages.value,
      }))
    } catch {
      // Pot passar si el navegador no permet desar dades localment.
    }
  }, { deep: true })

  function advanceGardenTime() {
    if (!plant.value?.plantedAt) return

    const now = Date.now()
    const lastSimulated = Number(lastSimulatedAt.value)
    if (!Number.isFinite(lastSimulated) || lastSimulated > now) {
      lastSimulatedAt.value = now
      return
    }

    const elapsedDays = Math.floor((now - lastSimulated) / GARDEN_DAY_MS)
    if (elapsedDays < 1) return

    // Advance one garden day per visible interval; discard time spent away.
    const daysToAdvance = 1
    days.value += daysToAdvance
    const dailyWaterLoss = 0.5
    const startingWater = water.value
    water.value = Math.max(0, startingWater - dailyWaterLoss * daysToAdvance)
    const dryDays = Math.max(0, daysToAdvance - Math.ceil(startingWater / dailyWaterLoss))
    if (dryDays > 0) {
      life.value = Math.max(0, life.value - dryDays * 0.5)
      happiness.value = Math.max(0, happiness.value - dryDays * 0.5)
    }
    lastSimulatedAt.value = now
  }

  function resetGardenClock() {
    lastSimulatedAt.value = Date.now()
  }

  function chooseSeed(seed) {
    plant.value = { ...seed, plantedAt: new Date().toISOString() }
    water.value = 25
    happiness.value = 52
    life.value = 100
    days.value = 1
    lastSimulatedAt.value = Date.now()
  }

  function waterPlant() {
    advanceGardenTime()
    water.value = Math.min(100, water.value + 10)
    life.value = Math.min(100, life.value + 4)
    happiness.value = Math.min(100, happiness.value + 5)
  }

  function toggleMusic() {
    musicOn.value = !musicOn.value
    if (musicOn.value) happiness.value = Math.min(100, happiness.value + 3)
  }

  function sendMessage(text, signal) {
    if (!text.trim()) return
    messages.value.unshift({ id: Date.now(), author: 'la_teva_planta', text: text.trim(), signal, time: 'ara' })
    happiness.value = Math.min(100, happiness.value + 2)
  }

  function startAgain(seed) {
    messages.value = []
    chooseSeed(seed)
  }

  return {
    seeds,
    seedsLoading,
    seedsError,
    loadSeeds,
    communityPlants,
    plant,
    water,
    happiness,
    life,
    days,
    musicOn,
    motionPaused,
    messages,
    selectedSignal,
    stateLabel,
    advanceGardenTime,
    resetGardenClock,
    chooseSeed,
    waterPlant,
    toggleMusic,
    sendMessage,
    startAgain,
  }
})
