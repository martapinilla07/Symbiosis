<script setup>
defineProps({
  plant: { type: Object, required: true },
  index: { type: Number, required: true },
})

const emit = defineEmits(['signal'])
</script>

<template>
  <article class="community-card garden-card" :class="`tone-${plant.color}`">
    <div class="community-card-top">
      <span class="community-index">{{ String(index + 1).padStart(3, '0') }}</span>
      <span class="community-mood"><span></span>{{ plant.mood }}</span>
    </div>
    <div class="community-plant-art" aria-hidden="true"><span>{{ plant.emoji }}</span><i></i><b></b></div>
    <div class="community-card-copy">
      <span class="card-label">{{ plant.seed }} · PLANTA VEÏNA</span>
      <h2>{{ plant.alias }}</h2>
      <p>“{{ plant.note }}”</p>
      <button class="signal-link" @click="emit('signal', plant)">Respondre amb un senyal <span aria-hidden="true">↗</span></button>
    </div>
  </article>
</template>
