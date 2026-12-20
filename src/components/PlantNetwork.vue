<script setup>
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { useGardenStore } from '../stores/garden'
import PlantIllustration from './PlantIllustration.vue'

const store = useGardenStore()
const positions = [
  { x: 17, y: 25, control: [255, 115] },
  { x: 83, y: 25, control: [545, 115] },
  { x: 50, y: 82, control: [445, 295] },
]
const signalTypes = [
  { id: 'chemical', label: 'Senyals químics', description: 'Envia un senyal químic a la planta veïna.' },
  { id: 'vibration', label: 'Vibracions', description: 'Envia una vibració a través de la connexió.' },
  { id: 'art', label: 'Paraules', description: 'Comparteix unes paraules amb la planta veïna.' },
]
const replies = {
  1: {
    chemical: 'He rebut el senyal. Les meves fulles es despleguen lentament.',
    vibration: 'He notat la vibració i les meves fulles han tremolat.',
    art: 'Escolto el teu missatge i t’envio una fulla de calma.',
  },
  2: {
    chemical: 'El senyal m’arriba mentre m’oriento cap a la llum.',
    vibration: 'La vibració em recorda una melodia de matí.',
    art: 'T’envio un raig de sol.',
  },
  3: {
    chemical: 'He rebut el teu senyal entre les arrels del jardí.',
    vibration: 'Les meves fulles responen amb un moviment suau.',
    art: 'Les meves arrels dibuixen una resposta per a tu.',
  },
}
const colors = { sage: '#668658', ochre: '#d99236', moss: '#477b4f' }
const selectedId = ref(store.communityPlants[0]?.id)
const signalType = ref('chemical')
const message = ref('')
const phase = ref('idle')
const sequence = ref(0)
const sceneRef = ref(null)
const status = ref('Tria una planta veïna per començar.')
let replyTimer
let finishTimer

const neighbors = computed(() => store.communityPlants.map((plant, index) => ({
  ...plant, position: positions[index % positions.length], species: speciesFor(plant.seed),
})))
const selected = computed(() => neighbors.value.find(plant => plant.id === selectedId.value))
const busy = computed(() => phase.value === 'outbound' || phase.value === 'reply')
const activeType = computed(() => signalTypes.find(type => type.id === signalType.value))
const centerName = computed(() => store.plant?.name || 'El teu jardí')
const buttonLabel = computed(() => {
  if (phase.value === 'outbound') return 'Enviant senyal…'
  if (phase.value === 'reply') return 'Senyal enviat'
  if (phase.value === 'done') return 'Enviar un altre senyal'
  return 'Enviar senyal'
})

function speciesFor(name) {
  const value = String(name || '').toLowerCase()
  if (value.includes('gira')) return 'sunflower'
  if (value.includes('falgu')) return 'fern'
  return 'monstera'
}

function pathFor(node, reverse = false) {
  const position = node.position
  const x = position.x * 8
  const y = position.y * 4.4
  const [cx, cy] = position.control
  return reverse ? 'M ' + x + ' ' + y + ' Q ' + cx + ' ' + cy + ' 400 202.4'
    : 'M 400 202.4 Q ' + cx + ' ' + cy + ' ' + x + ' ' + y
}

function selectNeighbor(node) {
  if (busy.value) return
  selectedId.value = node.id
  phase.value = 'idle'
  status.value = node.alias + ' està seleccionada.'
}

async function sendSignal() {
  if (!selected.value || busy.value) return
  const neighbor = selected.value
  const type = activeType.value
  const reply = replies[neighbor.id]?.[type.id] || 'He rebut el senyal i t’envio una resposta.'
  store.sendNetworkSignal(neighbor.id, type.label, message.value, reply)
  message.value = ''
  sequence.value += 1
  phase.value = 'outbound'
  status.value = 'Enviant el senyal a ' + neighbor.alias + '…'
  await nextTick()
  if (window.matchMedia('(max-width: 850px)').matches) {
    const reduced = store.motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sceneRef.value?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  }
  replyTimer = window.setTimeout(() => {
    phase.value = 'reply'
    status.value = 'Senyal enviat a ' + neighbor.alias + '. Resposta: ' + reply
  }, 1250)
  finishTimer = window.setTimeout(() => { phase.value = 'done' }, 2500)
}

onUnmounted(() => {
  window.clearTimeout(replyTimer)
  window.clearTimeout(finishTimer)
})
</script>

<template>
  <div class="network-layout" :class="{ 'motion-paused': store.motionPaused }">
    <section ref="sceneRef" class="network-scene garden-card" aria-labelledby="network-title">
      <div class="scene-heading">
        <div><span class="card-label">XARXA DEL JARDÍ</span><h2 id="network-title">Connexions del jardí</h2></div>
        <span class="scene-count">{{ neighbors.length }} veïnes</span>
      </div>
      <div class="network-map">
        <svg class="connections" viewBox="0 0 800 440" preserveAspectRatio="none" aria-hidden="true">
          <path v-for="node in neighbors" :key="node.id" :d="pathFor(node)" class="connection" :class="{ selected: selectedId === node.id, flowing: selectedId === node.id && busy }" />
          <path v-if="busy && selected" :key="'trail-' + phase + sequence" :d="pathFor(selected, phase === 'reply')" class="signal-trail" />
          <g v-if="busy && selected" :key="phase + sequence" class="signal-particle" :class="'signal-' + signalType">
            <circle class="particle-halo" r="19" />
            <circle class="particle-core" r="8" />
            <animateMotion dur="1.2s" :path="pathFor(selected, phase === 'reply')" fill="freeze" />
          </g>
        </svg>
        <div v-if="phase === 'outbound' || phase === 'reply' || phase === 'done'" :key="'notice-' + sequence" class="map-notice" :class="{ confirmed: phase !== 'outbound' }" aria-hidden="true">
          <span>{{ phase === 'outbound' ? '◉' : '✓' }}</span>
          {{ phase === 'outbound' ? 'Enviant senyal' : phase === 'reply' ? 'Senyal enviat' : 'Resposta rebuda' }}
        </div>
        <div class="map-center">
          <span v-if="phase === 'outbound'" :key="'send-' + sequence" class="send-ring" aria-hidden="true"></span>
          <span v-if="phase === 'done'" :key="'receive-' + sequence" class="send-ring receive-ring" aria-hidden="true"></span>
          <div class="center-art" :class="{ receiving: phase === 'done' }" :style="{ '--plant-color': store.plant?.color || '#477b4f' }">
            <PlantIllustration :species="store.plant?.id || 'monstera'" />
          </div>
          <strong>{{ centerName }}</strong><small>El teu jardí</small>
        </div>
        <button
          v-for="node in neighbors" :key="node.id" type="button" class="map-node"
          :class="{ active: selectedId === node.id, responding: selectedId === node.id && phase === 'reply' }"
          :style="{ left: node.position.x + '%', top: node.position.y + '%', '--plant-color': colors[node.color] || '#477b4f' }"
          :aria-pressed="selectedId === node.id" :disabled="busy" @click="selectNeighbor(node)"
        >
          <span v-if="selectedId === node.id && phase === 'reply'" class="send-ring" :key="'arrival-' + sequence" aria-hidden="true"></span>
          <span class="node-art" aria-hidden="true"><PlantIllustration :species="node.species" /></span>
          <span class="node-label">{{ node.alias }}</span>
        </button>
      </div>
      <p class="map-hint">Selecciona una planta de la xarxa per enviar-li un senyal.</p>
    </section>

    <section class="network-controls garden-card" aria-labelledby="signal-title">
      <span class="card-label">INTERCANVIAR SENYALS</span>
      <h2 id="signal-title">Envia un senyal</h2>
      <p class="recipient">Destinació · <strong>{{ selected?.alias || 'Cap planta' }}</strong></p>
      <form @submit.prevent="sendSignal">
        <fieldset :disabled="busy">
          <legend>Tipus de senyal</legend>
          <label v-for="type in signalTypes" :key="type.id" class="signal-option" :class="{ chosen: signalType === type.id }">
            <input v-model="signalType" type="radio" name="signal-type" :value="type.id" />
            <span>{{ type.label }}</span>
          </label>
          <p class="type-description">{{ activeType?.description }}</p>
          <label class="message-label" for="network-message">Missatge opcional</label>
          <textarea id="network-message" v-model="message" maxlength="160" placeholder="Escriu unes paraules…"></textarea>
          <button type="submit" class="primary-button send-button" :class="{ sent: phase === 'reply' }" :disabled="busy || !selected">
            {{ buttonLabel }} <span aria-hidden="true">{{ phase === 'reply' ? '✓' : '↗' }}</span>
          </button>
        </fieldset>
      </form>
      <div class="response-box" role="status" aria-live="polite">
        <span class="card-label">RESPOSTA DEL SENYAL</span>
        <p>{{ status }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.network-layout, .network-scene, .network-controls { min-width: 0; }
.network-layout { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(250px, .75fr); align-items: start; gap: 16px; }
.network-scene, .network-controls { padding: 20px; color: #344a37; }
.scene-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.scene-heading h2, .network-controls h2 { margin: 5px 0 0; font: 400 clamp(23px, 2.7vw, 32px) Georgia, serif; }
.scene-count { white-space: nowrap; border: 1px solid #c8d6bf; border-radius: 20px; background: #e7eee1; padding: 5px 9px; color: #416249; font-size: 12px; }
.network-map { position: relative; height: clamp(350px, 40vw, 445px); margin-top: 16px; overflow: hidden; border: 1px solid #cbd9c3; border-radius: 18px; background: radial-gradient(ellipse at 50% 46%, #e0ead5 0%, #e9eee1 40%, #f1f3e8 100%); }
.network-map::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(#8ca37b55 1px, transparent 1px); background-size: 19px 19px; pointer-events: none; }
.connections { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.connection { fill: none; stroke: #9aaf8e; stroke-width: 2; stroke-dasharray: 5 7; vector-effect: non-scaling-stroke; }
.connection.selected { stroke: #587d51; stroke-width: 3; stroke-dasharray: none; }
.connection.flowing { stroke: #739c59; }
.signal-trail { fill: none; stroke: #83aa65; stroke-width: 5; stroke-linecap: round; stroke-dasharray: 9 14; vector-effect: non-scaling-stroke; animation: travel-trail .5s linear infinite; }
@keyframes travel-trail { to { stroke-dashoffset: -46; } }
.signal-particle { fill: #e8ad49; }
.signal-particle.signal-chemical { fill: #60934d; }
.signal-particle.signal-vibration { fill: #4c775b; }
.particle-halo { opacity: .3; }
.particle-core { stroke: #fff8df; stroke-width: 3; }
.signal-vibration .particle-core { fill: none; stroke: #4c775b; stroke-width: 4; }
.map-notice { position: absolute; z-index: 4; top: 10px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 7px; padding: 6px 12px; border: 1px solid #9db58d; border-radius: 20px; background: #f5f8ec; color: #355a39; font-size: 13px; font-weight: 650; white-space: nowrap; box-shadow: 0 3px 12px #54734b25; pointer-events: none; }
.map-notice.confirmed { background: #dcebd3; }
.map-notice span { color: #447441; }
.send-ring { position: absolute; inset: -3px; border: 3px solid #6c9854; border-radius: 50%; pointer-events: none; animation: send-ring 1s ease-out 2; }
.receive-ring { border-color: #b38d3f; }
@keyframes send-ring { from { opacity: .9; transform: scale(1); } to { opacity: 0; transform: scale(1.7); } }
.motion-paused .signal-particle, .motion-paused .signal-trail { display: none; }
.motion-paused .send-ring { animation: none; opacity: 1; }
.motion-paused .responding, .motion-paused .receiving { animation: none; outline: 3px solid #739c59; }
.map-center, .map-node { position: absolute; transform: translate(-50%, -50%); }
.map-center { left: 50%; top: 46%; width: 100px; height: 100px; border: 2px solid #829c70; border-radius: 50%; display: grid; place-items: center; background: #f5f6e8; box-shadow: 0 4px 18px #496b4030; }
.center-art, .node-art { display: grid; place-items: center; }
.center-art :deep(.plant-svg) { width: 55px; height: 75px; }
.map-center strong, .map-center small, .node-label { max-width: calc(100vw - 40px); white-space: normal; text-align: center; overflow-wrap: anywhere; }
.map-center strong, .map-center small { position: absolute; left: 50%; transform: translateX(-50%); white-space: nowrap; }
.map-center strong { top: calc(100% + 4px); font: 400 16px Georgia, serif; color: #344a37; }
.map-center small { top: calc(100% + 24px); color: #566a52; font-size: 11px; }
.map-node { width: 70px; height: 70px; padding: 0; border: 2px solid #aebfa3; border-radius: 50%; background: #f4f4e7; color: #345438; cursor: pointer; display: grid; place-items: center; box-shadow: 0 3px 10px #496b4026; }
.map-node.active { border: 3px solid #50794b; box-shadow: 0 0 0 4px #a5be9155; }
.map-node:focus-visible { outline: 3px solid #345d42; outline-offset: 4px; }
.map-node:disabled { cursor: default; }
.node-art :deep(.plant-svg) { width: 37px; height: 51px; }
.node-label { position: absolute; top: calc(100% + 5px); left: 50%; transform: translateX(-50%); white-space: nowrap; font-size: 11px; font-weight: 650; color: #344a37; }
.responding, .receiving { animation: receive-pulse .65s ease-in-out 2 alternate; }
@keyframes receive-pulse { to { filter: brightness(1.13); box-shadow: 0 0 0 9px #a5be9166; } }
.map-hint, .type-description { color: #53664e; font-size: 12px; line-height: 1.45; }
.map-hint { margin: 12px 0 0; }
.recipient { margin: 8px 0 15px; color: #4d604c; font-size: 14px; overflow-wrap: anywhere; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend, .message-label { display: block; color: #344a37; font-weight: 650; font-size: 13px; margin-bottom: 7px; }
.signal-option { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border: 1px solid #c5d2bd; border-radius: 9px; margin-bottom: 6px; color: #34543c; font-size: 13px; cursor: pointer; }
.signal-option.chosen { background: #e4eddd; border-color: #83a179; }
.signal-option input { accent-color: #547b51; }
.type-description { margin: 3px 0 12px; }
textarea { width: 100%; min-height: 65px; resize: vertical; border: 1px solid #aebfa7; border-radius: 9px; background: #fbfbf6; color: #344a37; padding: 8px; font: inherit; font-size: 13px; }
.send-button { width: 100%; margin-top: 10px; justify-content: center; }
.send-button:disabled { opacity: .8; cursor: default; }
.send-button.sent:disabled { background: #426d40; opacity: 1; }
.response-box { margin-top: 15px; padding: 11px; border-radius: 11px; background: #e7eee1; }
.response-box p { margin: 5px 0 0; color: #34543c; font-size: 13px; line-height: 1.45; }
@media (max-width: 850px) { .network-layout { grid-template-columns: 1fr; } }
@media (max-width: 480px) {
  .network-scene, .network-controls { padding: 13px; }
  .network-map { height: 340px; }
  .map-center { width: 72px; height: 72px; }
  .center-art :deep(.plant-svg) { width: 40px; height: 56px; }
  .map-node { width: 48px; height: 48px; }
  .node-art :deep(.plant-svg) { width: 25px; height: 36px; }
  .node-label { font-size: 9px; }
  .map-center strong { font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .signal-particle, .signal-trail { display: none; }
  .send-ring { animation: none; opacity: 1; }
  .responding, .receiving { animation: none; outline: 3px solid #739c59; }
}
</style>


@media (max-width: 480px) {
  .network-layout, .network-scene, .network-controls, .network-map { min-width: 0; max-width: 100%; }
  .map-center strong, .map-center small, .node-label { white-space: normal; overflow-wrap: anywhere; }
  .scene-heading h2 { min-width: 0; }
}
