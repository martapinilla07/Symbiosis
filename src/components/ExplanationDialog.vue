<script setup>
import { onMounted, ref } from 'vue'

defineProps({
  info: { type: Object, required: true },
  sourceUrl: { type: String, default: '' },
})
const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => dialog.value?.showModal())

function close() {
  dialog.value?.close()
}

function handleBackdrop(event) {
  if (event.target === dialog.value) close()
}
</script>

<template>
  <dialog ref="dialog" class="explanation-dialog" aria-labelledby="explanation-title" @close="emit('close')" @click="handleBackdrop">
    <div class="explanation-content">
      <div class="explanation-heading">
        <span class="card-label">EXPLICACIÓ</span>
        <button type="button" class="close-button" aria-label="Tanca l’explicació" autofocus @click="close">×</button>
      </div>
      <h2 id="explanation-title">{{ info.title }}</h2>
      <h3>Què passa a la planta?</h3>
      <p>{{ info.science }}</p>
      <h3>Com ho representa Symbiosis?</h3>
      <p>{{ info.art }}</p>
      <a v-if="sourceUrl" :href="sourceUrl" target="_blank" rel="noopener noreferrer">Llegeix la font <span aria-hidden="true">↗</span></a>
    </div>
  </dialog>
</template>

<style scoped>
.explanation-dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); margin: auto; padding: 0; overflow: auto; border: 1px solid #cbd6c3; border-radius: 22px; background: #f8f8f1; color: #344a37; box-shadow: 0 20px 60px #26372e38; }
.explanation-dialog::backdrop { background: #26372e66; }
.explanation-content { padding: 23px 26px 26px; }
.explanation-heading { display: flex; align-items: center; justify-content: space-between; }
.explanation-content h2 { margin: 8px 0 18px; font: 400 28px Georgia, serif; }
.explanation-content h3 { margin: 16px 0 5px; font-size: 15px; }
.explanation-content p { margin: 0; color: #4d604c; font-size: 14px; line-height: 1.6; }
.explanation-content a { display: inline-block; margin-top: 17px; color: #345d42; font-size: 14px; text-decoration: underline; }
</style>
