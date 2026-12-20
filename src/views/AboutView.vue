<script setup>
import { RouterLink } from 'vue-router'
import leafGarden from '../assets/images/leaf-garden.svg'
</script>

<template>
  <section class="about-page view-content" aria-labelledby="about-title">
    <div class="eyebrow"><span class="eyebrow-flower" aria-hidden="true">✳</span> EL PROJECTE</div>
    <h1 id="about-title">Sobre Symbiosis<span class="heading-period">.</span></h1>
    <article class="about-card garden-card">
      <div class="about-intro-row">
        <p class="about-lead">Les plantes són éssers vius que també es relacionen.</p>
        <img class="about-illustration" :src="leafGarden" alt="" aria-hidden="true" />
      </div>
      <p>Symbiosis és una experiència de net.art on cada persona tria una llavor, acompanya el creixement d'una planta i explora les plantes veïnes. Regar, compartir música i enviar senyals són maneres petites d'imaginar una relació amb la natura.</p>
      <h2>Com funciona la web</h2>
      <p>La web utilitza Vue 3 i Vue Router. Les llavors es carreguen de Firestore i el temps de Lleida prové d’Open-Meteo. El progrés, el diari i els missatges es desen en aquest navegador. La xarxa de la comunitat utilitza plantes de mostra amb respostes simulades i no connecta visitants entre dispositius.</p>
      <h2>Comunicació i experimentació</h2>
      <p>La llum, l’aigua i el contacte influeixen en els processos de les plantes. El creixement del jardí és una simulació accelerada en què cada 30 segons amb el jardí visible compten com un dia. Els efectes de les paraules, la música i les converses són una interpretació artística. No hi ha evidència que les plantes entenguin el significat de les paraules humanes.</p>
      <p>Obre les explicacions «Per què?» al jardí per conèixer cada estímul i consultar les fonts.</p>
      <div class="about-actions"><RouterLink class="primary-button" to="/">Torna al jardí <span aria-hidden="true">↗</span></RouterLink></div>
    </article>
  </section>
</template>
