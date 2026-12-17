# Symbiosis

Prototip d'una obra de net.art per a la pràctica de Web Dinàmica. La persona visitant tria una llavor, té cura d'una planta i pot explorar les plantes i els senyals d'altres visitants.

## Posar-lo en marxa

Cal tenir Node.js instal·lat. Des de la carpeta del projecte:

```sh
npm install
npm run dev
```

Per generar els fitxers de publicació:

```sh
npm run build
npm run preview
```

## Eines

- Vue 3 i Vite per construir la interfície.
- Vue Router per navegar entre el jardí, la comunitat i la pàgina del projecte.
- Pinia per compartir l'estat de la planta entre components.
- Tailwind CSS com a framework CSS; els estils propis defineixen la paleta, l'escena i l'aspecte tàctil.
- GSAP per al moviment suau de la planta.
- Fitxers JSON separats per a les llavors, les plantes de mostra i el clima temporal.

## Estructura del projecte

```text
symbiosis-estructurada/
├── public/
│   └── favicon.svg          icona de la pestanya
├── src/
│   ├── App.vue               marc comú, RouterView i tria inicial de llavor
│   ├── main.js               crea Vue, Pinia i el router
│   ├── assets/
│   │   ├── base.css          variables, tipografia i estils bàsics
│   │   ├── logo.svg          marca de Symbiosis
│   │   ├── main.css          estils visuals de pàgines i components
│   │   └── images/
│   │       └── leaf-garden.svg il·lustració de la pàgina Sobre
│   ├── components/
│   │   ├── icons/            icones SVG reutilitzables
│   │   ├── Navbar.vue        navegació, pausa d'animacions i reinici
│   │   ├── Footer.vue        peu compartit per totes les pàgines
│   │   ├── PlantCard.vue     targeta reutilitzable per a cada planta veïna
│   │   └── SeedPicker.vue    finestra inicial per triar una llavor
│   ├── composables/
│   │   ├── useGarden.js      connecta les vistes amb l'estat i el clima
│   │   └── useWeather.js     estat del clima de mostra, preparat per ampliar
│   ├── data/
│   │   ├── seeds.json        catàleg de llavors
│   │   ├── community-plants.json plantes de mostra
│   │   └── weather.json      clima de mostra
│   ├── router/index.js       defineix les rutes
│   ├── services/weatherApi.js punt d'entrada pendent per a l'API
│   ├── stores/garden.js      estat i accions compartides amb Pinia
│   └── views/
│       ├── GardenView.vue    escena de la planta i accions de cura
│       ├── CommunityView.vue plantes veïnes i enviament de senyals
│       └── AboutView.vue     concepte i explicació tècnica
├── firebase.json             configuració de Firebase Hosting
├── index.html                document d'entrada de Vite
├── package.json              dependències i ordres del projecte
└── vite.config.js            configuració de Vite, Vue i Tailwind
```

Les tres pàgines són `/` (jardí), `/comunitat` i `/sobre`. `App.vue` manté la navegació i el peu comuns, i `RouterView` mostra la pàgina triada pel router. Aquesta organització segueix l'estructura del receptari de classe, amb noms i contingut adaptats a Symbiosis.

## Què es pot fer ara

- Triar una llavor a la primera visita.
- Regar la planta i veure com canvien les barres d'estat.
- Posar i treure música (l'estat queda representat a la interfície; encara no reprodueix àudio).
- Veure plantes de mostra a la comunitat i enviar un missatge local amb un tipus de senyal.
- Tancar i reobrir el prototip: l'estat de la planta es desa al navegador amb `localStorage`.
- Pausar les animacions, navegar amb teclat i respectar la preferència de moviment reduït del sistema.

## Dades pendents

El clima i les plantes de la comunitat són dades de mostra. `services/weatherApi.js` és només el lloc previst per afegir la petició: encara no consulta cap servei. Tampoc hi ha Firebase, compte d'usuari ni missatgeria entre dispositius. El següent pas serà triar i connectar una API meteorològica; més endavant, caldrà decidir si la comunitat necessita una base de dades compartida.
