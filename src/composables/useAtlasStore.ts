import { computed, reactive } from 'vue'
import {
  categoryLabels,
  categoryPalette,
  regions,
  sampleBooks,
  sampleEvents,
  sampleInputText,
} from '@/data/historyData'
import { parseHistoricalJson, parseHistoricalText } from '@/utils/parser'
import {
  buildTimelineSlices,
  eventIntersectsSlice,
  findNearestSliceIndex,
  formatMonthLabel,
  getSliceRange,
  toMonthIndex,
} from '@/utils/timeline'
import type { HistoricalEvent, ParserPreviewRow, TimeGranularity } from '@/types/history'

const allCategories = Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>

const state = reactive({
  importedText: sampleInputText,
  events: [...sampleEvents],
  previewRows: [] as ParserPreviewRow[],
  parserErrors: [] as string[],
  granularity: 'month' as TimeGranularity,
  currentSliceIndex: 0,
  isPlaying: false,
  playbackSpeed: 1,
  selectedEventId: sampleEvents[0]?.id ?? '',
  keyword: '',
  selectedCategories: [...allCategories],
  selectedDynasties: ['清'],
  sourceBookTitle: sampleBooks[0]?.title ?? '晚清史事图谱示例',
})

const slices = computed(() => buildTimelineSlices(state.events, state.granularity))

const currentSlice = computed(() => slices.value[state.currentSliceIndex] ?? null)

const dynasties = computed(() => {
  return [...new Set(state.events.map((event) => event.dynasty))]
})

const filteredEvents = computed(() => {
  const slice = currentSlice.value
  if (!slice) {
    return []
  }

  return state.events.filter((event) => {
    const categoryMatch = state.selectedCategories.includes(event.category)
    const dynastyMatch = !state.selectedDynasties.length || state.selectedDynasties.includes(event.dynasty)
    const keyword = state.keyword.trim().toLowerCase()
    const keywordMatch =
      !keyword ||
      [event.title, event.summary, event.sourceQuote, event.tags.join(' '), event.relatedPeople.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(keyword)

    return categoryMatch && dynastyMatch && keywordMatch && eventIntersectsSlice(event, slice)
  })
})

const selectedEvent = computed(() => {
  return filteredEvents.value.find((event) => event.id === state.selectedEventId)
    ?? filteredEvents.value[0]
    ?? null
})

const stats = computed(() => {
  const active = filteredEvents.value
  const warCount = active.filter((event) => event.category === 'war').length
  const disasterCount = active.filter((event) => event.category === 'disaster').length
  const politicsCount = active.filter((event) => event.category === 'politics').length

  return {
    total: active.length,
    hotRegions: [...new Set(active.map((event) => regions.find((region) => region.id === event.locationId)?.label ?? '未知区域'))]
      .slice(0, 3)
      .join(' / '),
    warCount,
    disasterCount,
    politicsCount,
  }
})

const regionStates = computed(() => {
  return regions.map((region) => {
    const regionEvents = filteredEvents.value.filter((event) => event.locationId === region.id)
    const overlays = [...new Set(regionEvents.map((event) => event.category))]

    let fill = '#d7ccb2'
    if (region.terrainType === 'mountain') fill = '#b7c0a7'
    if (region.terrainType === 'desert') fill = '#c8b185'
    if (region.terrainType === 'river') fill = '#b7c8c8'
    if (region.terrainType === 'coast') fill = '#b6c4d8'

    if (overlays.includes('war')) fill = '#6e3429'
    else if (overlays.includes('disaster')) fill = '#8a6a2b'
    else if (overlays.includes('politics')) fill = '#405f9d'
    else if (overlays.includes('culture')) fill = '#22756f'

    return {
      regionId: region.id,
      fill,
      border: overlays.length ? '#f6e7c8' : '#5c4e3b',
      overlays,
      eventCount: regionEvents.length,
    }
  })
})

function syncIndexFromMonth(monthIndex: number) {
  state.currentSliceIndex = findNearestSliceIndex(slices.value, monthIndex)
}

function clampIndex(index: number) {
  if (!slices.value.length) {
    state.currentSliceIndex = 0
    return
  }

  state.currentSliceIndex = Math.min(Math.max(index, 0), slices.value.length - 1)
}

function setGranularity(granularity: TimeGranularity) {
  const current = currentSlice.value
  const currentMonthIndex = current ? getSliceRange(current).start : toMonthIndex(1894, 7)
  state.granularity = granularity
  syncIndexFromMonth(currentMonthIndex)
}

function setCurrentSliceIndex(index: number) {
  clampIndex(index)
}

function stepForward() {
  if (!slices.value.length) {
    return
  }

  if (state.currentSliceIndex >= slices.value.length - 1) {
    state.isPlaying = false
    return
  }

  state.currentSliceIndex += 1
}

function stepBackward() {
  if (!slices.value.length) {
    return
  }

  state.currentSliceIndex = Math.max(state.currentSliceIndex - 1, 0)
}

function togglePlayback() {
  state.isPlaying = !state.isPlaying
}

function setPlaybackSpeed(speed: number) {
  state.playbackSpeed = speed
}

function setKeyword(keyword: string) {
  state.keyword = keyword
}

function toggleCategory(category: keyof typeof categoryLabels) {
  const exists = state.selectedCategories.includes(category)
  if (exists && state.selectedCategories.length > 1) {
    state.selectedCategories = state.selectedCategories.filter((item) => item !== category)
    return
  }

  if (!exists) {
    state.selectedCategories = [...state.selectedCategories, category]
  }
}

function toggleDynasty(dynasty: string) {
  const exists = state.selectedDynasties.includes(dynasty)
  if (exists) {
    state.selectedDynasties = state.selectedDynasties.filter((item) => item !== dynasty)
    return
  }

  state.selectedDynasties = [...state.selectedDynasties, dynasty]
}

function selectEvent(eventId: string) {
  state.selectedEventId = eventId
}

function applyEvents(events: HistoricalEvent[], sourceBookTitle: string) {
  state.events = events
  state.sourceBookTitle = sourceBookTitle
  state.selectedDynasties = [...new Set(events.map((event) => event.dynasty))]
  state.selectedCategories = [...allCategories]
  state.granularity = 'month'
  state.isPlaying = false
  state.currentSliceIndex = 0
  state.selectedEventId = events[0]?.id ?? ''
}

function loadSampleBook() {
  state.importedText = sampleInputText
  state.previewRows = sampleEvents.map((event, index) => ({
    line: index + 1,
    raw: event.sourceQuote,
    status: 'ok' as const,
    title: event.title,
    timeLabel: formatMonthLabel(event.startYear, event.startMonth),
    categoryLabel: categoryLabels[event.category],
    message: `示例数据已映射到 ${regions.find((region) => region.id === event.locationId)?.label ?? '未知区域'}`,
  }))
  state.parserErrors = []
  applyEvents(sampleEvents, sampleBooks[0]?.title ?? '晚清史事图谱示例')
}

function importFromText(text: string) {
  state.importedText = text
  const result = parseHistoricalText(text)
  state.previewRows = result.previewRows
  state.parserErrors = result.errors

  if (result.events.length) {
    applyEvents(result.events, '用户导入史书')
  }
}

function importFromJson(text: string) {
  const result = parseHistoricalJson(text)
  state.previewRows = result.previewRows
  state.parserErrors = result.errors

  if (result.events.length) {
    applyEvents(result.events, '用户导入 JSON')
  }
}

loadSampleBook()

export function useAtlasStore() {
  return {
    state,
    slices,
    currentSlice,
    filteredEvents,
    selectedEvent,
    stats,
    dynasties,
    regions,
    regionStates,
    categoryLabels,
    categoryPalette,
    setGranularity,
    setCurrentSliceIndex,
    stepForward,
    stepBackward,
    togglePlayback,
    setPlaybackSpeed,
    setKeyword,
    toggleCategory,
    toggleDynasty,
    selectEvent,
    loadSampleBook,
    importFromText,
    importFromJson,
  }
}
