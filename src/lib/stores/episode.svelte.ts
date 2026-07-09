import type { Episode } from '$lib/types'

class EpisodeStore {
  current = $state<Episode | null>(null)
  spinning = $state(false)
}

export const episodeStore = new EpisodeStore()
