import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EventRow } from '@shared/types'

interface EventState {
  current: EventRow | null
  setCurrent: (e: EventRow | null) => void
  clear: () => void
}

export const useEventStore = create<EventState>()(
  persist(
    (set) => ({
      current: null,
      setCurrent: (e) => set({ current: e }),
      clear: () => set({ current: null })
    }),
    { name: 'sutev-current-event' }
  )
)
