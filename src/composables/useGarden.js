import { storeToRefs } from 'pinia'
import { useGardenStore } from '../stores/garden'
import { useWeather } from './useWeather'

export function useGarden() {
  const store = useGardenStore()
  const { weather, weatherLoading, weatherError, loadWeather } = useWeather()
  const state = storeToRefs(store)

  return {
    ...state,
    loadSeeds: store.loadSeeds,
    communityPlants: store.communityPlants,
    weather,
    weatherLoading,
    weatherError,
    loadWeather,
    advanceGardenTime: store.advanceGardenTime,
    resetGardenClock: store.resetGardenClock,
    chooseSeed: store.chooseSeed,
    waterPlant: store.waterPlant,
    applyStimulus: store.applyStimulus,
    toggleMusic: store.toggleMusic,
    sendMessage: store.sendMessage,
    startAgain: store.startAgain,
  }
}
