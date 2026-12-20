<script setup>
import { computed, ref } from 'vue'
import { useGardenStore } from '../stores/garden'
import { stimulusInfo, stimulusResponse } from '../data/plantSimulation'
const store = useGardenStore()
const showAll = ref(false)
const entries = computed(() => showAll.value ? store.journal : store.journal.slice(0, 6))
function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date)
}
</script>

<template>
  <section class="plant-journal garden-card" aria-labelledby="journal-title">
    <div class="journal-heading">
      <div><span class="card-label">REGISTRE DEL JARDÍ</span><h2 id="journal-title">Diari de la planta</h2></div>
      <button v-if="store.journal.length > 6" type="button" @click="showAll = !showAll">{{ showAll ? 'Mostra menys' : 'Mostra més' }}</button>
    </div>
    <p v-if="!entries.length">El diari començarà quan la planta rebi un estímul.</p>
    <ol v-else>
      <li v-for="entry in entries" :key="entry.id">
        <small>Dia {{ entry.day }} · {{ formatDate(entry.at) }}</small>
        <strong>{{ stimulusInfo[entry.kind]?.title || 'Resposta' }}</strong>
        <p>{{ stimulusResponse(entry.kind, entry.variant) || entry.response }}</p>
        <p v-if="entry.detail" class="journal-detail">{{ entry.detail }}</p>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.plant-journal { margin-top: 18px; padding: 18px 20px; color: #344a37; }
.journal-heading { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.journal-heading h2 { margin: 5px 0; font: 400 23px Georgia, serif; }
.journal-heading button { border: 1px solid #aebfa7; border-radius: 9px; background: #eef2e8; color: #345d42; padding: 6px 9px; cursor: pointer; }
.plant-journal ol { list-style: none; margin: 12px 0 0; padding: 0; }
.plant-journal li { border-top: 1px solid #d6dfd0; padding: 9px 0; }
.plant-journal small, .journal-note { color: #566a52; font-size: 12px; }
.plant-journal small, .plant-journal strong { display: block; }
.plant-journal p { margin: 3px 0; font-size: 14px; color: #4d604c; }
.plant-journal .journal-note { font-size: 12px; margin-top: 8px; }
.journal-detail { font-style: italic; overflow-wrap: anywhere; }
</style>
