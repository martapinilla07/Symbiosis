import { ref } from 'vue'
import { requestWeatherJson } from '../services/weatherApi'

// Ubicació fixa inicial: Lleida.
const latitude = 41.6176
const longitude = 0.6200

export const weather = ref(null)
const weatherLoading = ref(false)
const weatherError = ref('')
let requestInFlight = false
let refreshTimer
const WEATHER_REFRESH_MS = 30 * 60 * 1000

function scheduleWeatherRefresh() {
  window.clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(loadWeather, WEATHER_REFRESH_MS)
}

function describeWeatherCode(code) {
  if (code === 0) return { condition: 'Cel serè', icon: '☀️', mood: 'Una mica de sol per al jardí.' }
  if (code === 1) return { condition: 'Majoritàriament serè', icon: '🌤️', mood: 'Una mica de llum per al jardí.' }
  if (code === 2) return { condition: 'Cel variable', icon: '⛅', mood: 'Una mica de llum, una mica de núvols.' }
  if (code === 3) return { condition: 'Ennuvolat', icon: '☁️', mood: 'Un dia tranquil sota els núvols.' }
  if ([45, 48].includes(code)) return { condition: 'Boira', icon: '🌫️', mood: 'El jardí descansa entre la boira.' }
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Plugim', icon: '🌦️', mood: 'Una mica de pluja per a les fulles.' }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: 'Pluja', icon: '🌧️', mood: 'La pluja rega el jardí.' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Neu', icon: '❄️', mood: 'El jardí reposa sota la neu.' }
  if ([95, 96, 99].includes(code)) return { condition: 'Tempesta', icon: '⛈️', mood: 'Avui el jardí escolta la tempesta.' }
  return { condition: 'Temps variable', icon: '🌥️', mood: 'Cada dia porta un temps diferent.' }
}

async function loadWeather() {
  if (requestInFlight) return
  requestInFlight = true
  window.clearTimeout(refreshTimer)
  weatherLoading.value = true
  weatherError.value = ''

  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code,is_day,cloud_cover,shortwave_radiation',
    timezone: 'Europe/Madrid',
  }).toString()

  try {
    const data = await requestWeatherJson(url.toString())
    const description = describeWeatherCode(data.current.weather_code)
    weather.value = {
      ...description,
      temperature: Math.round(data.current.temperature_2m),
      updatedAt: data.current.time,
      source: 'Open-Meteo',
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
      cloudCover: data.current.cloud_cover,
      radiation: data.current.shortwave_radiation,
    }
  } catch (error) {
    weatherError.value = error.message || 'No s’han pogut carregar les dades del temps.'
  } finally {
    weatherLoading.value = false
    requestInFlight = false
    scheduleWeatherRefresh()
  }
}

export function useWeather() {
  loadWeather()
  return { weather, weatherLoading, weatherError, loadWeather }
}
