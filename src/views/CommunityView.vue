<script setup>
import { ref } from 'vue'
import { useGarden } from '../composables/useGarden'
import PlantCard from '../components/PlantCard.vue'

const { communityPlants, messages, sendMessage } = useGarden()
const composerOpen = ref(false)
const text = ref('')
const signal = ref('senyals químics')
const signals = ['senyals químics', 'a través de l’aire', 'a través del terra', 'impulsos elèctrics', 'sons']

function submitMessage() {
  if (!text.value.trim()) return
  sendMessage(text.value, signal.value)
  text.value = ''
  composerOpen.value = false
}
</script>

<template>
  <section class="view-content community-view" aria-labelledby="community-title">
    <div class="page-heading community-heading">
      <div><div class="eyebrow"><span class="eyebrow-flower">✳</span> ARRELS EN COMÚ</div><h1 id="community-title">La comunitat<span class="heading-period">.</span></h1><p class="heading-description">Cada planta té una història. Aquestes són algunes de les que creixen a prop.</p></div>
      <button class="primary-button compose-trigger" @click="composerOpen = !composerOpen"><span aria-hidden="true">＋</span> Envia un senyal</button>
    </div>

    <div class="community-intro garden-card"><span class="intro-symbol" aria-hidden="true">✳</span><p>Les plantes es comuniquen de maneres que sovint no veiem.<br /><strong>Quin senyal voldries enviar avui?</strong></p><span class="intro-count">{{ communityPlants.length + messages.length }} <small>VEUS ARA</small></span></div>

    <form v-if="composerOpen" class="composer garden-card" @submit.prevent="submitMessage">
      <div class="composer-header"><div><span class="card-label">UN MISSATGE PER AL JARDÍ</span><h2>Escriu el teu senyal.</h2></div><button type="button" class="close-button inline-close" aria-label="Tanca" @click="composerOpen = false">×</button></div>
      <label class="field-label" for="signal-kind">Com viatjarà?</label>
      <select id="signal-kind" v-model="signal" class="text-field signal-select"> <option v-for="option in signals" :key="option">{{ option }}</option> </select>
      <label class="field-label" for="message-text">Què vols compartir?</label>
      <textarea id="message-text" v-model="text" class="text-field message-field" maxlength="160" placeholder="Una paraula, una sensació, un pensament…" required></textarea>
      <div class="composer-footer flex items-center justify-between gap-2"><span>{{ text.length }}/160</span><button class="primary-button" type="submit">Enviar el senyal <span aria-hidden="true">↗</span></button></div>
    </form>

    <div v-if="messages.length" class="message-stream" aria-label="Missatges de la teva planta">
      <article v-for="message in messages" :key="message.id" class="message-card garden-card"><div class="message-avatar">🌿</div><div class="message-body"><div class="message-meta"><strong>{{ message.author }}</strong><span>{{ message.time }}</span></div><p>{{ message.text }}</p><small>viatja com {{ message.signal }}</small></div><span class="message-spark" aria-hidden="true">✳</span></article>
    </div>

    <div class="community-grid">
      <PlantCard
        v-for="(other, index) in communityPlants"
        :key="other.id"
        :plant="other"
        :index="index"
        @signal="composerOpen = true"
      />
    </div>

    <div class="community-bottom-note"><span aria-hidden="true">♧</span><p>Aquest petit racó s'omple amb el temps.<br /><strong>Gràcies per fer créixer la xarxa.</strong></p><span class="note-ornament" aria-hidden="true">✳</span></div>
  </section>
</template>
