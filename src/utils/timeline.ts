import type { HistoricalEvent, TimeGranularity, TimelineSlice } from '@/types/history'

const QUARTER_START = [1, 4, 7, 10]

export function toMonthIndex(year: number, month = 1) {
  return year * 12 + (month - 1)
}

export function fromMonthIndex(index: number) {
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  return { year, month }
}

export function formatMonthLabel(year: number, month?: number) {
  if (!month) {
    return `${year}年`
  }

  return `${year}年${String(month).padStart(2, '0')}月`
}

export function makeSliceKey(
  year: number,
  granularity: TimeGranularity,
  month?: number,
  quarter?: number,
) {
  if (granularity === 'month') {
    return `${year}-${String(month ?? 1).padStart(2, '0')}`
  }

  if (granularity === 'quarter') {
    return `${year}-Q${quarter ?? 1}`
  }

  if (granularity === 'year') {
    return `${year}`
  }

  const decadeStart = Math.floor(year / 10) * 10
  return `${decadeStart}s`
}

export function createSliceLabel(
  year: number,
  granularity: TimeGranularity,
  month?: number,
  quarter?: number,
) {
  if (granularity === 'month') {
    return formatMonthLabel(year, month)
  }

  if (granularity === 'quarter') {
    return `${year}年Q${quarter ?? 1}`
  }

  if (granularity === 'year') {
    return `${year}年`
  }

  const decadeStart = Math.floor(year / 10) * 10
  return `${decadeStart}年代`
}

export function normalizeRangeStart(
  year: number,
  month: number,
  granularity: TimeGranularity,
) {
  if (granularity === 'month') {
    return { year, month }
  }

  if (granularity === 'quarter') {
    const quarter = Math.floor((month - 1) / 3) + 1
    return { year, month: QUARTER_START[quarter - 1], quarter }
  }

  if (granularity === 'year') {
    return { year, month: 1 }
  }

  return { year: Math.floor(year / 10) * 10, month: 1 }
}

export function getSliceRange(slice: TimelineSlice) {
  if (slice.granularity === 'month') {
    const start = toMonthIndex(slice.year, slice.month ?? 1)
    return { start, end: start }
  }

  if (slice.granularity === 'quarter') {
    const startMonth = QUARTER_START[(slice.quarter ?? 1) - 1]
    return {
      start: toMonthIndex(slice.year, startMonth),
      end: toMonthIndex(slice.year, startMonth + 2),
    }
  }

  if (slice.granularity === 'year') {
    return {
      start: toMonthIndex(slice.year, 1),
      end: toMonthIndex(slice.year, 12),
    }
  }

  const startYear = Math.floor(slice.year / 10) * 10
  return {
    start: toMonthIndex(startYear, 1),
    end: toMonthIndex(startYear + 9, 12),
  }
}

export function eventIntersectsSlice(event: HistoricalEvent, slice: TimelineSlice) {
  const eventStart = toMonthIndex(event.startYear, event.startMonth ?? 1)
  const eventEnd = toMonthIndex(event.endYear ?? event.startYear, event.endMonth ?? event.startMonth ?? 1)
  const sliceRange = getSliceRange(slice)

  return eventStart <= sliceRange.end && eventEnd >= sliceRange.start
}

export function buildTimelineSlices(
  events: HistoricalEvent[],
  granularity: TimeGranularity,
): TimelineSlice[] {
  if (!events.length) {
    return []
  }

  const starts = events.map((event) => toMonthIndex(event.startYear, event.startMonth ?? 1))
  const ends = events.map((event) =>
    toMonthIndex(event.endYear ?? event.startYear, event.endMonth ?? event.startMonth ?? 1),
  )
  const minStart = Math.min(...starts)
  const maxEnd = Math.max(...ends)
  const firstPoint = fromMonthIndex(minStart)
  const lastPoint = fromMonthIndex(maxEnd)
  const normalized = normalizeRangeStart(firstPoint.year, firstPoint.month, granularity)

  const slices: TimelineSlice[] = []
  let cursor = toMonthIndex(normalized.year, normalized.month)
  const finalCursor = toMonthIndex(lastPoint.year, lastPoint.month)

  while (cursor <= finalCursor) {
    const point = fromMonthIndex(cursor)

    if (granularity === 'month') {
      slices.push({
        key: makeSliceKey(point.year, granularity, point.month),
        label: createSliceLabel(point.year, granularity, point.month),
        year: point.year,
        month: point.month,
        granularity,
      })
      cursor += 1
      continue
    }

    if (granularity === 'quarter') {
      const quarter = Math.floor((point.month - 1) / 3) + 1
      const startMonth = QUARTER_START[quarter - 1]
      slices.push({
        key: makeSliceKey(point.year, granularity, undefined, quarter),
        label: createSliceLabel(point.year, granularity, undefined, quarter),
        year: point.year,
        month: startMonth,
        quarter,
        granularity,
      })
      cursor += 3
      continue
    }

    if (granularity === 'year') {
      slices.push({
        key: makeSliceKey(point.year, granularity),
        label: createSliceLabel(point.year, granularity),
        year: point.year,
        month: 1,
        granularity,
      })
      cursor += 12
      continue
    }

    const decadeStart = Math.floor(point.year / 10) * 10
    slices.push({
      key: makeSliceKey(decadeStart, granularity),
      label: createSliceLabel(decadeStart, granularity),
      year: decadeStart,
      month: 1,
      granularity,
    })
    cursor += 120
  }

  return slices
}

export function findNearestSliceIndex(slices: TimelineSlice[], monthIndex: number) {
  if (!slices.length) {
    return 0
  }

  let bestIndex = 0
  let bestDistance = Number.POSITIVE_INFINITY

  slices.forEach((slice, index) => {
    const distance = Math.abs(getSliceRange(slice).start - monthIndex)

    if (distance < bestDistance) {
      bestDistance = distance
      bestIndex = index
    }
  })

  return bestIndex
}
