// Servei de peticions per a l'API meteorològica Open-Meteo.
export async function requestWeatherJson(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`La consulta meteorològica ha fallat (${response.status}).`)
  }

  return response.json()
}
