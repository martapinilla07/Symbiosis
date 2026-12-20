<script setup>
import { computed, ref } from 'vue'
import { useGardenStore } from '../stores/garden'
import { stimulusInfo } from '../data/plantSimulation'
import ExplanationDialog from './ExplanationDialog.vue'

defineEmits(['toggle-music'])
const store = useGardenStore()
const infoKey = ref('')
const wordTone = ref('kind')
const words = ref('')
const neighbor = ref(store.communityPlants[0]?.alias || '')
const lightDescription = computed(() => {
  const level = store.lightLevel
  if (level == null) return 'Sense dades de llum'
  if (level === 0) return 'Nit'
  if (level < 25) return 'Llum baixa'
  if (level < 65) return 'Llum moderada'
  return 'Llum intensa'
})
const waterLabels = { low: 'baixa', medium: 'mitjana', high: 'alta' }
const lightLabels = { shade: 'ombra', indirect: 'llum indirecta', direct: 'sol directe' }
const sourceUrl = computed(() => ['music', 'words'].includes(infoKey.value)
  ? 'https://pubmed.ncbi.nlm.nih.gov/38424727/'
  : 'https://www.annualreviews.org/content/journals/10.1146/annurev-ecolsys-010421-020045')

function speak() {
  store.applyStimulus('words', wordTone.value, words.value)
  words.value = ''
}
</script>

<template>
  <section class="stimulus-panel garden-card" aria-labelledby="stimulus-title">
    <div class="panel-heading">
      <div><span class="card-label">OBSERVA I EXPERIMENTA</span><h2 id="stimulus-title">Estímuls</h2></div>
      <button type="button" class="explain-button" @click="infoKey = 'growth'">Com creix?</button>
    </div>
    <div class="growth-summary">
      <div><span>Creixement</span><strong>{{ Math.round(store.growth) }}%</strong></div>
      <progress :value="store.growth" max="100" aria-label="Creixement"></progress>
      <p>Necessita aigua {{ waterLabels[store.needs.water] }} i {{ lightLabels[store.needs.light] }}.</p>
    </div>

    <div class="stimulus-row">
      <div class="row-heading"><h3>Contacte</h3><button type="button" class="explain-button" @click="infoKey = 'touch'">Per què?</button></div>
      <p>Toca les fulles de la planta per veure com es mouen.</p>
    </div>
    <div class="stimulus-row">
      <div class="row-heading"><h3>Llum</h3><button type="button" class="explain-button" @click="infoKey = 'light'">Per què?</button></div>
      <p>{{ lightDescription }} · Estimada amb el temps de Lleida.</p>
    </div>
    <div class="stimulus-row">
      <div class="row-heading"><h3>Música</h3><button type="button" class="explain-button" @click="infoKey = 'music'">Per què?</button></div>
      <button type="button" class="lab-action" :aria-pressed="store.musicOn" @click="$emit('toggle-music')">{{ store.musicOn ? 'Aturar música' : 'Posar música' }}</button>
    </div>
    <details class="stimulus-row">
      <summary>Paraules</summary>
      <div class="row-heading"><span>To del missatge</span><button type="button" class="explain-button" @click="infoKey = 'words'">Per què?</button></div>
      <form class="lab-form" @submit.prevent="speak">
        <label for="word-tone">To de les paraules</label>
        <select id="word-tone" v-model="wordTone" class="lab-input">
          <option value="kind">Amable</option><option value="neutral">Neutre</option><option value="harsh">Brusc</option>
        </select>
        <label for="word-text">Missatge opcional</label>
        <input id="word-text" v-model="words" class="lab-input" maxlength="160" placeholder="Escriu unes paraules" />
        <button type="submit" class="lab-action">Parlar a la planta</button>
      </form>
    </details>
    <details class="stimulus-row">
      <summary>Senyal veí</summary>
      <div class="row-heading"><span>Connexió veïna</span><button type="button" class="explain-button" @click="infoKey = 'signal'">Per què?</button></div>
      <label for="neighbor-choice">Planta veïna</label>
      <select id="neighbor-choice" v-model="neighbor" class="lab-input">
        <option v-for="item in store.communityPlants" :key="item.id" :value="item.alias">{{ item.alias }}</option>
      </select>
      <button type="button" class="lab-action" :disabled="!neighbor" @click="store.applyStimulus('signal', 'received', neighbor)">Rebre un senyal</button>
    </details>
    <ExplanationDialog v-if="infoKey" :info="stimulusInfo[infoKey]" :source-url="sourceUrl" @close="infoKey = ''" />
  </section>
</template>

<style scoped>
.stimulus-panel { padding: 18px; color: #344a37; }
.panel-heading, .row-heading, .growth-summary > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.panel-heading h2 { margin: 4px 0 0; font: 400 26px Georgia, serif; }
.growth-summary { margin: 12px 0; padding: 10px 0; border-top: 1px solid #d5dfcf; }
.growth-summary > div, .growth-summary p, .stimulus-row p, .stimulus-row label, .panel-note { font-size: 13px; color: #4d604c; line-height: 1.45; }
.growth-summary progress { display: block; width: 100%; height: 8px; margin: 7px 0; accent-color: #547b51; }
.growth-summary p, .stimulus-row p, .panel-note { margin: 0; }
.stimulus-row { border-top: 1px solid #d5dfcf; padding: 11px 0; display: grid; gap: 7px; }
.stimulus-row h3 { margin: 0; font: 400 19px Georgia, serif; }
.stimulus-row summary { color: #345d42; cursor: pointer; font-weight: 650; font-size: 15px; }
details.stimulus-row:not([open]) > :not(summary) { display: none; }
.explain-button, .lab-action { border: 1px solid #aebfa7; border-radius: 9px; background: #eef2e8; color: #345d42; padding: 6px 9px; font-size: 12px; font-weight: 650; cursor: pointer; }
.lab-action { justify-self: start; }
.explain-button:hover, .lab-action:hover { background: #dce8d6; }
.lab-input { width: 100%; min-height: 34px; border: 1px solid #aebfa7; border-radius: 8px; background: #fbfbf6; color: #344a37; padding: 5px 8px; font: inherit; font-size: 13px; }
.lab-form { display: grid; gap: 6px; }
.panel-note { font-size: 12px; }
</style>
