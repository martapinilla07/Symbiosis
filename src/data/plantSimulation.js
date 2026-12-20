// Aproximació de la llum exterior a partir de les dades d’Open-Meteo.
export function estimateLight(weather) {
  if (!weather) return null
  if (weather.isDay === false) return 0
  if (typeof weather.radiation === 'number' && Number.isFinite(weather.radiation)) {
    return Math.max(0, Math.min(100, Math.round(weather.radiation / 8.5)))
  }
  if (typeof weather.cloudCover === 'number' && Number.isFinite(weather.cloudCover)) {
    return Math.max(0, Math.min(100, Math.round(80 - weather.cloudCover * 0.65)))
  }
  return null
}

export const stimulusInfo = {
  water: {
    title: 'Aigua',
    science: 'Les arrels absorbeixen aigua i la planta la perd també per les fulles. La quantitat adequada depèn de l’espècie i de l’entorn.',
    art: 'El reg augmenta la reserva d’aigua del jardí. L’excés i la manca d’aigua poden alentir el creixement.',
    responses: { normal: 'Les fulles reben aigua i la reserva del jardí augmenta.', excess: 'La terra queda molt humida. Un excés d’aigua pot perjudicar les arrels.' },
  },
  light: {
    title: 'Llum',
    science: 'La llum permet la fotosíntesi i influeix en l’orientació i el creixement de moltes plantes.',
    art: 'La llum del jardí s’estima amb les dades meteorològiques de Lleida i es compara amb les preferències de la planta.',
    responses: { shade: 'La planta queda en una llum baixa.', indirect: 'Les fulles reben llum indirecta.', direct: 'La planta rep sol directe.' },
  },
  touch: {
    title: 'Contacte',
    science: 'Les plantes poden detectar estímuls mecànics, com el contacte o el moviment de les fulles.',
    art: 'Quan toques les fulles, la planta es mou al jardí.',
    responses: { default: 'Les fulles es mouen suaument després del contacte.' },
  },
  music: {
    title: 'Música i vibracions',
    science: 'Algunes plantes responen a vibracions. L’efecte depèn de les condicions i encara s’estudia la comunicació acústica vegetal.',
    art: 'La vibració de les fulles acompanya la música del jardí.',
    responses: { default: 'Les fulles vibren al ritme de la música de la web.' },
  },
  words: {
    title: 'Paraules',
    science: 'El to d’un missatge pot ser amable, neutre o brusc.',
    art: 'El to que tries modifica el moviment de les fulles i l’indicador de felicitat.',
    responses: { kind: 'La planta mostra una resposta relaxada.', neutral: 'La planta manté una resposta tranquil·la.', harsh: 'La planta mostra una resposta de tensió.' },
  },
  signal: {
    title: 'Senyals entre plantes',
    science: 'Les plantes poden emetre i percebre substàncies químiques de l’entorn. La comunicació i els seus efectes depenen del context.',
    art: 'Les ones connecten les plantes del jardí i acompanyen l’arribada dels missatges.',
    responses: { received: 'Arriba un senyal d’una planta veïna.', sent: 'El teu senyal queda registrat al jardí.' },
  },
  growth: {
    title: 'Creixement',
    science: 'El creixement depèn de factors com la llum, l’aigua, els nutrients i les condicions ambientals.',
    art: 'El percentatge de creixement depèn de l’aigua, la llum i la vida. Cada espècie té preferències pròpies.',
    responses: { balanced: 'Amb aigua i llum adequades, la planta creix durant aquest dia.', limited: 'La planta creix més lentament perquè les condicions són poc favorables.' },
  },
  planting: {
    title: 'Plantació',
    science: 'Una llavor necessita condicions adequades per germinar.',
    art: 'El jardí comença amb una planta jove per poder observar-ne les respostes.',
    responses: { default: 'La planta comença el seu recorregut al jardí.' },
  },
}

function normalized(value) {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function getPlantNeeds(plant) {
  const species = normalized(plant?.id)
  const defaults = {
    monstera: { water: 'medium', light: 'indirect', days: 12 },
    fern: { water: 'high', light: 'shade', days: 10 },
    sunflower: { water: 'high', light: 'direct', days: 9 },
  }
  const fallback = defaults[species] || defaults.monstera
  const waterText = normalized(plant?.waterNeed)
  const water = /alta|alt|high/.test(waterText) ? 'high' : /baixa|baix|low/.test(waterText) ? 'low' : /mitj|media|medium/.test(waterText) ? 'medium' : fallback.water
  const lightText = normalized(plant?.light)
  const light = /indirect/.test(lightText) ? 'indirect' : /ombra|shade|sombra/.test(lightText) ? 'shade' : /direct|sol|sun/.test(lightText) ? 'direct' : fallback.light
  const days = Number(plant?.growthDays)
  return {
    water,
    light,
    growthDays: Number.isFinite(days) && days > 0 ? Math.min(60, Math.max(3, days)) : fallback.days,
  }
}

export function growthBalance(water, light, needs) {
  if (light == null || light <= 0) return 0
  const waterRanges = { low: [25, 55], medium: [40, 70], high: [55, 85] }
  const lightRanges = { shade: [10, 40], indirect: [40, 70], direct: [75, 100] }
  const score = (value, range) => Math.max(0, 1 - Math.max(range[0] - value, value - range[1], 0) / 35)
  return score(water, waterRanges[needs.water]) * score(light, lightRanges[needs.light])
}

export function stimulusResponse(kind, variant = 'default') {
  const responses = stimulusInfo[kind]?.responses
  return responses?.[variant] || responses?.default || ''
}
