import type { FilterState, EpisodeTag, Episode } from '$lib/types'
import { MAX_SEASON } from '$lib/types'
import { seenStore } from './seen.svelte'
import episodesData from '$lib/data/episodes.json'

const episodes = episodesData as Episode[]

export const defaultFilters: FilterState = {
  seasonRange: [1, MAX_SEASON],
  characters: [],
  tags: [],
  excludeSeen: false,
}

class FilterStore {
  seasonRange = $state<[number, number]>([1, MAX_SEASON])
  characters = $state<string[]>([])
  tags = $state<EpisodeTag[]>([])
  excludeSeen = $state(false)

  filtered = $derived.by(() =>
    episodes.filter((ep) => {
      if (ep.season < this.seasonRange[0] || ep.season > this.seasonRange[1]) return false
      if (this.characters.length > 0 && !this.characters.some((c) => ep.characters.includes(c))) return false
      if (this.tags.length > 0 && !this.tags.some((t) => ep.tags.includes(t))) return false
      if (this.excludeSeen && seenStore.ids.has(ep.id)) return false
      return true
    })
  )

  count = $derived(this.filtered.length)

  get state(): FilterState {
    return { seasonRange: this.seasonRange, characters: this.characters, tags: this.tags, excludeSeen: this.excludeSeen }
  }

  setFromState(s: FilterState) {
    this.seasonRange = s.seasonRange
    this.characters = s.characters
    this.tags = s.tags as EpisodeTag[]
    this.excludeSeen = s.excludeSeen
  }

  reset() {
    this.seasonRange = [1, MAX_SEASON]
    this.characters = []
    this.tags = []
    this.excludeSeen = false
  }
}

export const filterStore = new FilterStore()
