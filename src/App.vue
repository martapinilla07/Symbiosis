<script setup>
import { computed, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import SeedPicker from './components/SeedPicker.vue'
import { useGarden } from './composables/useGarden'

const garden = useGarden()
const showSeedPicker = computed(() =>
  !garden.plant.value && !garden.seedsLoading.value && garden.seeds.value.length > 0,
)
onMounted(() => garden.loadSeeds())

function pickSeed(seed) {
  garden.chooseSeed(seed)
}

function resetPlant() {
  localStorage.removeItem('symbiosis-garden-v2')
  garden.plant.value = null
}
</script>

<template>
  <div class="app-layout">
    <a class="skip-link" href="#main-content">Ves al contingut</a> <!-- És un enllaç d’accessibilitat. Permet a qui navega amb teclat saltar directament al contingut principa -->
    <Navbar
      :motion-paused="garden.motionPaused.value"
      :has-plant="Boolean(garden.plant.value)"
      @toggle-motion="garden.motionPaused.value = !garden.motionPaused.value"
      @reset-plant="resetPlant"
    />

    <main id="main-content" class="app-content" tabindex="-1">
      <RouterView />
    </main>

    <Footer />

    <p v-if="garden.seedsLoading.value" class="seed-load-status" role="status">Carregant les llavors…</p>
    <p v-else-if="garden.seedsError.value" class="seed-load-status" role="alert">{{ garden.seedsError.value }}</p>
    <SeedPicker v-if="showSeedPicker" :seeds="garden.seeds.value" @choose="pickSeed" />
  </div>
</template>
