export type EventCategory =
  | 'war'
  | 'disaster'
  | 'politics'
  | 'terrain'
  | 'migration'
  | 'culture'

export type TimeGranularity = 'month' | 'quarter' | 'year' | 'decade'

export type Coordinates = [number, number]

export type SourceBook = {
  id: string
  title: string
  author: string
  era: string
}

export type HistoricalEvent = {
  id: string
  title: string
  dynasty: string
  startYear: number
  startMonth?: number
  endYear?: number
  endMonth?: number
  category: EventCategory
  locationId: string
  coordinates: Coordinates
  summary: string
  sourceQuote: string
  sourceBook: string
  relatedPeople: string[]
  impact: string
  tags: string[]
  route?: Coordinates[]
}

export type TimelineSlice = {
  key: string
  label: string
  year: number
  month?: number
  quarter?: number
  granularity: TimeGranularity
}

export type RegionDefinition = {
  id: string
  name: string
  label: string
  center: Coordinates
  path: string
  terrainType: 'plain' | 'mountain' | 'river' | 'desert' | 'coast'
}

export type RegionVisualState = {
  regionId: string
  fill: string
  border: string
  overlays: string[]
  eventCount: number
}

export type ParserPreviewRow = {
  line: number
  raw: string
  status: 'ok' | 'warning'
  title: string
  timeLabel: string
  categoryLabel: string
  message: string
}

export type ParserResult = {
  events: HistoricalEvent[]
  previewRows: ParserPreviewRow[]
  errors: string[]
}
