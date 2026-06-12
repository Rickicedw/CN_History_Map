import { describe, expect, it } from 'vitest'
import type { HistoricalEvent } from '@/types/history'
import { buildTimelineSlices, eventIntersectsSlice, getSliceRange } from '@/utils/timeline'

const events: HistoricalEvent[] = [
  {
    id: '1',
    title: '测试事件',
    dynasty: '清',
    startYear: 1894,
    startMonth: 7,
    endYear: 1895,
    endMonth: 4,
    category: 'war',
    locationId: 'north',
    coordinates: [0, 0],
    summary: 'summary',
    sourceQuote: 'quote',
    sourceBook: 'book',
    relatedPeople: [],
    impact: 'impact',
    tags: [],
  },
]

describe('timeline utilities', () => {
  it('builds monthly slices from event range', () => {
    const slices = buildTimelineSlices(events, 'month')
    expect(slices[0].label).toBe('1894年07月')
    expect(slices.at(-1)?.label).toBe('1895年04月')
    expect(slices).toHaveLength(10)
  })

  it('matches ranged event against year slice', () => {
    const slice = buildTimelineSlices(events, 'year')[0]
    expect(eventIntersectsSlice(events[0], slice)).toBe(true)
    const range = getSliceRange(slice)
    expect(range.start).toBeLessThanOrEqual(range.end)
  })
})
