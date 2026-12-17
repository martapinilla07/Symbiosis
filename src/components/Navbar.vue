<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { useGarden } from '../composables/useGarden'
import IconGarden from './icons/IconGarden.vue'
import IconCommunity from './icons/IconCommunity.vue'
import logoUrl from '../assets/logo.svg'

defineProps({
  motionPaused: { type: Boolean, default: false },
  hasPlant: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-motion', 'reset-plant'])
const route = useRoute()
const garden = useGarden()
</script>

<template>
  <header class="site-navbar">
    <div class="navbar-content">
      <RouterLink class="brand" to="/" aria-label="Symbiosis, ves al jardí">
        <span class="brand-mark" aria-hidden="true"><img :src="logoUrl" alt="" /></span>
        <span class="brand-name">symbiosis<span>el jardí compartit</span></span>
      </RouterLink>

      <nav class="main-nav" aria-label="Navegació principal">
        <RouterLink class="nav-link" to="/" :class="{ active: route.name === 'garden' }">
          <IconGarden class="nav-link-icon" /> El jardí
        </RouterLink>
        <RouterLink class="nav-link" to="/comunitat" :class="{ active: route.name === 'community' }">
          <IconCommunity class="nav-link-icon" /> Comunitat <span class="nav-count">{{ garden.communityPlants.length + garden.messages.value.length }}</span>
        </RouterLink>
        <RouterLink class="nav-link" to="/sobre" :class="{ active: route.name === 'about' }">Sobre el projecte</RouterLink>
      </nav>

      <div class="nav-actions">
        <button
          class="nav-control motion-control"
          :aria-pressed="motionPaused"
          :title="motionPaused ? 'Reprendre les animacions' : 'Pausar les animacions'"
          @click="emit('toggle-motion')"
        >
          <span aria-hidden="true">{{ motionPaused ? '▶' : 'Ⅱ' }}</span>
          <span class="control-label">{{ motionPaused ? 'Reprendre' : 'Pausa' }}</span>
        </button>
        <button
          v-if="hasPlant"
          class="nav-control reset-control"
          aria-label="Reiniciar i triar una altra llavor"
          title="Canviar de llavor"
          @click="emit('reset-plant')"
        >↻</button>
      </div>
    </div>
  </header>
</template>
