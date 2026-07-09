import type { EpisodeId } from '$lib/types'

const STORAGE_KEY = 'rm-seen-episodes'

class SeenStore {
  ids = $state<Set<EpisodeId>>(
    typeof localStorage !== 'undefined'
      ? new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
      : new Set()
  )

  private persist() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.ids]))
    }
  }

  markSeen(id: EpisodeId) {
    this.ids = new Set([...this.ids, id])
    this.persist()
  }

  markUnseen(id: EpisodeId) {
    const next = new Set(this.ids)
    next.delete(id)
    this.ids = next
    this.persist()
  }

  reset() {
    this.ids = new Set()
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
  }
}

export const seenStore = new SeenStore()
