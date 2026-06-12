import type { HistoricalEvent, ParserPreviewRow, ParserResult } from '@/types/history'
import { categoryLabels, regions } from '@/data/historyData'

const categoryMap: Record<string, HistoricalEvent['category']> = {
  战争: 'war',
  战事: 'war',
  war: 'war',
  天灾: 'disaster',
  灾害: 'disaster',
  disaster: 'disaster',
  政治: 'politics',
  政局: 'politics',
  politics: 'politics',
  地形: 'terrain',
  terrain: 'terrain',
  迁徙: 'migration',
  migration: 'migration',
  文化: 'culture',
  culture: 'culture',
}

const regionAlias: Record<string, string> = {
  辽东: 'north',
  北京: 'north',
  天津: 'north',
  华北: 'central',
  中原: 'central',
  山东: 'southeast',
  江南: 'southeast',
  朝鲜: 'northeast',
  东北: 'northeast',
  西北: 'northwest',
  西南: 'southwest',
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9一-龥]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function resolveRegion(locationName: string) {
  const direct = regions.find((region) => region.name === locationName || region.label === locationName)
  if (direct) {
    return direct
  }

  const aliasId = regionAlias[locationName]
  return regions.find((region) => region.id === aliasId) ?? regions.find((region) => region.id === 'central')!
}

export function parseHistoricalText(
  text: string,
  sourceBook = '用户导入史书',
): ParserResult {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const events: HistoricalEvent[] = []
  const previewRows: ParserPreviewRow[] = []
  const errors: string[] = []

  const matcher = /^(\d{3,4})(?:[-/.年](\d{1,2}))?(?:月)?\s+([^\s]+)\s+([^\s]+)\s+(.+)$/

  lines.forEach((line, index) => {
    const match = line.match(matcher)

    if (!match) {
      errors.push(`第 ${index + 1} 行无法识别，请使用“YYYY-MM 类别 地点 标题：描述”格式。`)
      previewRows.push({
        line: index + 1,
        raw: line,
        status: 'warning',
        title: '未识别',
        timeLabel: '-',
        categoryLabel: '-',
        message: '格式不符合要求',
      })
      return
    }

    const [, yearText, monthText, categoryText, locationText, titleAndSummary] = match
    const category = categoryMap[categoryText] ?? 'culture'
    const [titleText, summaryText] = titleAndSummary.split(/[：:]/)
    const title = titleText.trim()
    const summary = (summaryText ?? titleAndSummary).trim()
    const region = resolveRegion(locationText)
    const year = Number(yearText)
    const month = monthText ? Math.min(Math.max(Number(monthText), 1), 12) : 1

    const event: HistoricalEvent = {
      id: `import-${index + 1}-${slugify(title)}`,
      title,
      dynasty: year < 1912 ? '清' : '近现代',
      startYear: year,
      startMonth: month,
      category,
      locationId: region.id,
      coordinates: region.center,
      summary,
      sourceQuote: line,
      sourceBook,
      relatedPeople: [],
      impact: '来自导入文本，待后续人工补充影响分析。',
      tags: [locationText, categoryText],
    }

    events.push(event)
    previewRows.push({
      line: index + 1,
      raw: line,
      status: 'ok',
      title,
      timeLabel: `${year}年${String(month).padStart(2, '0')}月`,
      categoryLabel: categoryLabels[category],
      message: `已映射到 ${region.label}`,
    })
  })

  return { events, previewRows, errors }
}

export function parseHistoricalJson(input: string, sourceBook = '用户导入史书'): ParserResult {
  const raw = JSON.parse(input) as Array<Record<string, unknown>>
  const lines = raw.map((item) => JSON.stringify(item))
  const events: HistoricalEvent[] = raw.map((item, index) => {
    const locationText = String(item.location ?? item.region ?? '中原')
    const region = resolveRegion(locationText)
    const categoryText = String(item.category ?? 'culture')
    const category = categoryMap[categoryText] ?? (categoryText as HistoricalEvent['category']) ?? 'culture'
    const startYear = Number(item.startYear ?? item.year ?? 1900)
    const startMonth = Number(item.startMonth ?? item.month ?? 1)

    return {
      id: String(item.id ?? `json-${index + 1}`),
      title: String(item.title ?? `未命名事件 ${index + 1}`),
      dynasty: String(item.dynasty ?? (startYear < 1912 ? '清' : '近现代')),
      startYear,
      startMonth,
      endYear: item.endYear ? Number(item.endYear) : undefined,
      endMonth: item.endMonth ? Number(item.endMonth) : undefined,
      category,
      locationId: region.id,
      coordinates: Array.isArray(item.coordinates)
        ? [Number(item.coordinates[0]), Number(item.coordinates[1])]
        : region.center,
      summary: String(item.summary ?? '来自 JSON 导入。'),
      sourceQuote: String(item.sourceQuote ?? JSON.stringify(item)),
      sourceBook,
      relatedPeople: Array.isArray(item.relatedPeople)
        ? item.relatedPeople.map((value) => String(value))
        : [],
      impact: String(item.impact ?? '来自 JSON 导入，待补充影响分析。'),
      tags: Array.isArray(item.tags) ? item.tags.map((value) => String(value)) : [locationText],
    }
  })

  return {
    events,
    previewRows: events.map((event, index) => ({
      line: index + 1,
      raw: lines[index],
      status: 'ok',
      title: event.title,
      timeLabel: `${event.startYear}年${String(event.startMonth ?? 1).padStart(2, '0')}月`,
      categoryLabel: categoryLabels[event.category],
      message: `已映射到 ${regions.find((region) => region.id === event.locationId)?.label ?? '中原'}`,
    })),
    errors: [],
  }
}
