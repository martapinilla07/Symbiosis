# Symbiosis

**Symbiosis** és una obra de net.art feta amb Vue 3 per a la Pràctica 2 de Web Dinàmica (Grau en Disseny Digital i Tecnologies Creatives, UdL).

La persona visitant tria una llavor i cuida la seva planta. La planta canvia segons el que li fas (regar-la, tocar-la, posar-li música o parlar-li) i segons el temps real de Lleida.

- **Web publicada:** https://symbiosis-6d9dc.web.app/
- **Autores (grup MPV):** Marta Pinilla i Paula Vilella

## Com posar-lo en marxa

Cal tenir Node.js instal·lat. Des de la carpeta del projecte:

```sh
npm install
npm run dev
```

Per generar els fitxers de publicació i veure'ls:

```sh
npm run build
npm run preview
```

## Eines

| Eina | Per a què s'usa |
| --- | --- |
| Vue 3 + Vite | Base del projecte i components |
| Vue Router | Tres pàgines: `/` (jardí), `/comunitat` i `/sobre` |
| Pinia | Estat compartit de la planta |
| Tailwind CSS 4 + CSS propi | Maquetació i aspecte tàctil (tipus claymorphism) |
| GSAP | Moviment de la planta i entrada de les targetes |
| Firebase Firestore | Catàleg de llavors (col·lecció `llavors`) |
| Open-Meteo | API pública del temps de Lleida |
| Web Audio API | Melodia generada pel navegador |
| Firebase Hosting | Publicació de la web |

No s'ha fet servir cap llibreria 3D. La planta és un dibuix SVG fet amb codi.

## Dades

| Origen | Tipus | Què conté | Com s'usa |
| --- | --- | --- | --- |
| Firestore, col·lecció `llavors` | Base de dades | Nom, descripció, emoji i color de cada llavor | Es llegeix en carregar la web per mostrar la tria de llavor |
| Open-Meteo | API pública | Temperatura, codi del temps, si és de dia, núvols i radiació solar de Lleida | Es consulta en obrir el jardí i cada 30 minuts. Canvia el fons i serveix per estimar la llum |
| `src/data/community-plants.json` | JSON propi | Tres plantes veïnes de mostra | Formen la xarxa de la comunitat |
| `localStorage` del navegador | Emmagatzematge local | Planta, aigua, vida, felicitat, dies, creixement, diari i missatges | Guarda la partida entre visites |

Les regles de Firestore (`firestore.rules`) només permeten **llegir** les llavors.

## Què es pot fer

- Triar una llavor a la primera visita.
- Regar la planta arrossegant la regadora (o amb clic o teclat).
- Tocar les fulles de la planta.
- Triar el to d'un missatge (amable, neutre o brusc): el to amable fa pujar la felicitat i el brusc la fa baixar.
- Posar i treure música (no sona sola).
- Enviar un senyal a una planta veïna i veure'n la resposta.
- Obrir els botons «Per què?», que expliquen cada estímul.
- Llegir el diari de la planta.
- Pausar les animacions amb el botó de la barra superior.

## Accessibilitat i usabilitat

- Enllaç «Ves al contingut», focus visible i finestra de tria amb el focus atrapat dins.
- Regar sense arrossegar, només amb clic o teclat.
- Barres d'estat amb rol de barra de progrés i missatges d'estat per a lectors de pantalla.
- Botó per pausar animacions i respecte de la preferència «reduir moviment» del sistema.
- La música no s'inicia sola.
- Disseny adaptat a pantalles mitjanes i mòbil.

## Estructura del projecte

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js                 crea Vue, Pinia i el router
│   ├── App.vue                 web comuna: navegació, peu i tria de llavor
│   ├── firebase.js             connexió amb Firebase
│   ├── router/index.js         rutes
│   ├── stores/garden.js        estat de la planta (Pinia)
│   ├── composables/
│   │   ├── useGarden.js        porta l'estat del jardí a les vistes
│   │   └── useWeather.js       porta el temps a les vistes
│   ├── services/weatherApi.js  petició a l'API d'Open-Meteo
│   ├── data/
│   │   ├── community-plants.json   plantes veïnes de mostra
│   │   └── plantSimulation.js      llum estimada, necessitats, equilibri de creixement i explicacions
│   ├── views/
│   │   ├── GardenView.vue      escena de la planta
│   │   ├── CommunityView.vue   xarxa de plantes veïnes i historial
│   │   └── AboutView.vue       concepte, dades i estímuls
│   ├── components/
│   │   ├── Navbar.vue, Footer.vue, SeedPicker.vue
│   │   ├── PlantIllustration.vue   dibuix SVG de les plantes
│   │   ├── StimulusLab.vue         panell d'estímuls
│   │   ├── PlantNetwork.vue        mapa de connexions i senyals
│   │   ├── PlantJournal.vue        diari de la planta
│   │   ├── ExplanationDialog.vue   finestres «Per què?»
│   │   ├── PlantCard.vue           (ja no s'usa)
│   │   └── icons/                  icones SVG
│   └── assets/                 estils (base.css, main.css), logo i imatges
├── firebase.json               configuració de Firebase Hosting i Firestore
├── firestore.rules             regles de Firestore
├── index.html
├── package.json
└── vite.config.js
```

## Publicació

```sh
npm run build
npx firebase deploy
```

## Què no està fet

Futures aportacions:

- Autenticació anònima amb Firebase.
- Plantes i missatges compartits entre usuaris reals. Les plantes veïnes són de mostra i les seves respostes són textos predefinits.
- Visuals 3D: la planta és un dibuix SVG.
