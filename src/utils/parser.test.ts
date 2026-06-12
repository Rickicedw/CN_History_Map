import { describe, expect, it } from 'vitest'
import { parseHistoricalText } from '@/utils/parser'

describe('historical parser', () => {
  it('parses text rows with month precision', () => {
    const result = parseHistoricalText('1894-07 战争 辽东 甲午战争爆发：清军与日军海陆对抗全面升级。')
    expect(result.errors).toHaveLength(0)
    expect(result.events[0].startMonth).toBe(7)
    expect(result.events[0].category).toBe('war')
  })

  it('reports invalid rows', () => {
    const result = parseHistoricalText('无法识别的一行')
    expect(result.events).toHaveLength(0)
    expect(result.errors[0]).toContain('第 1 行无法识别')
  })
})
