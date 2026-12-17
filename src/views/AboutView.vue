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
      <p>Symbiosis és una experiència de net.art on cada persona tria una llavor, acompanya el creixement d'una planta i descobreix les plantes d'altres visitants. Regar, compartir música i enviar senyals són maneres petites d'imaginar una relació amb la natura.</p>
      <h2>Com funciona la web</h2>
      <p>La interfície està construïda amb <strong>Vue 3</strong> i la navegació entre jardí, comunitat i aquesta pàgina es gestiona amb <strong>Vue Router</strong>. Les plantes i les dades del temps que es mostren ara són exemples guardats en un fitxer JSON. L'estat de la teva planta es desa localment al navegador.</p>
      <h2>Què falta per connectar</h2>
      <p>La dada del temps és simulada i les plantes de la comunitat són de mostra. En una fase següent connectarem una API meteorològica; per compartir missatges i plantes entre dispositius caldrà afegir una base de dades.</p>
      <div class="about-actions"><RouterLink class="primary-button" to="/">Torna al jardí <span aria-hidden="true">↗</span></RouterLink></div>
    </article>
  </section>
</template>
