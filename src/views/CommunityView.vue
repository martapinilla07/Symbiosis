<script setup>
import { computed, ref } from 'vue'
import { useGarden } from '../composables/useGarden'
import PlantNetwork from '../components/PlantNetwork.vue'

const { messages } = useGarden()
const showAll = ref(false)
const history = computed(() => showAll.value ? messages.value : messages.value.slice(0, 6))

function displayText(entry) {
  if (!entry.simulated || entry.direction !== 'incoming') return entry.text
  return String(entry.text)
    .replace('T’envio un raig de sol imaginari.', 'T’envio un raig de sol.')
    .replace('jardí imaginat', 'jardí')
    .replace('una resposta imaginada', 'una resposta')
}

function displaySignal(entry) {
  return entry.simulated && entry.signal === 'Missatge artístic' ? 'Paraules' : entry.signal
}

function formatTime(message) {
  if (!message.at) return message.time || ''
  const date = new Date(message.at)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date)
}
</script>

<template>
  <section class="view-content community-view" aria-labelledby="community-title">
    <div class="page-heading community-heading">
      <div>
        <div class="eyebrow"><span class="eyebrow-flower" aria-hidden="true">✳</span> ARRELS EN COMÚ</div>
        <h1 id="community-title">La comunitat<span class="heading-period">.</span></h1>
        <p class="heading-description">Explora les connexions i observa com responen les plantes veïnes.</p>
      </div>
    </div>

    <PlantNetwork />

    <section class="network-history garden-card" aria-labelledby="history-title">
      <div class="history-heading">
        <div><span class="card-label">REGISTRE DEL JARDÍ</span><h2 id="history-title">Historial de senyals</h2></div>
        <button v-if="messages.length > 6" type="button" @click="showAll = !showAll">{{ showAll ? 'Mostra menys' : 'Mostra més' }}</button>
      </div>
      <p v-if="!history.length">Envia el primer senyal per veure aquí l’anada i la resposta.</p>
      <ol v-else>
        <li v-for="entry in history" :key="entry.id">
          <span class="history-meta">{{ entry.direction === 'incoming' ? 'Resposta rebuda' : 'Senyal enviat' }} · {{ formatTime(entry) }}</span>
          <strong>{{ entry.author }}{{ entry.recipient ? ' → ' + entry.recipient : '' }}</strong>
          <p>{{ displayText(entry) }}</p>
          <small v-if="entry.signal">{{ displaySignal(entry) }}</small>
        </li>
      </ol>
    </section>
  </section>
</template>

<style scoped>
.network-history { margin-top: 17px; padding: 20px; color: #344a37; }
.history-heading { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.history-heading h2 { margin: 5px 0; font: 400 24px Georgia, serif; }
.history-heading button { border: 1px solid #aebfa7; border-radius: 9px; background: #eef2e8; color: #345d42; padding: 6px 9px; cursor: pointer; }
.network-history ol { list-style: none; padding: 0; margin: 12px 0 0; }
.network-history li { border-top: 1px solid #d5dfcf; padding: 10px 0; overflow-wrap: anywhere; }
.network-history p { color: #4d604c; font-size: 14px; margin: 4px 0; }
.history-meta, .network-history small { display: block; color: #566a52; font-size: 12px; }
</style>
