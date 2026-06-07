import { describe, expect, it } from 'vitest'
import { buildCampaignCycles, formatCycleDateRange, getCurrentCampaignCycle } from './schedule'

describe('buildCampaignCycles', () => {
  it('creates a 20-month two-week campaign with first, second, third, review, and final boss cycles', () => {
    const cycles = buildCampaignCycles(new Date('2026-06-08T00:00:00+08:00'))

    expect(cycles).toHaveLength(43)
    expect(cycles[0]).toMatchObject({
      cycleNo: 1,
      targetYear: 2017,
      mode: 'first-pass',
      startDate: '2026-06-08',
      endDate: '2026-06-21',
    })
    expect(cycles[9]).toMatchObject({
      cycleNo: 10,
      targetYear: 2026,
      mode: 'first-pass',
    })
    expect(cycles[10]).toMatchObject({
      cycleNo: 11,
      targetYear: 2017,
      mode: 'second-pass',
    })
    expect(cycles[19]).toMatchObject({
      cycleNo: 20,
      targetYear: 2026,
      mode: 'second-pass',
    })
    expect(cycles[20]).toMatchObject({
      cycleNo: 21,
      targetYear: 2017,
      mode: 'third-pass',
    })
    expect(cycles[29]).toMatchObject({
      cycleNo: 30,
      targetYear: 2026,
      mode: 'third-pass',
    })
    expect(cycles[30]).toMatchObject({
      cycleNo: 31,
      mode: 'weak-review',
    })
    expect(cycles[42]).toMatchObject({
      cycleNo: 43,
      targetYear: 2026,
      mode: 'final-boss',
    })
  })

  it('formats cycle date ranges from the June 8 start date', () => {
    const cycles = buildCampaignCycles(new Date('2026-06-08T00:00:00+08:00'))

    expect(formatCycleDateRange(cycles[0])).toBe('6/8-6/21')
    expect(formatCycleDateRange(cycles[1])).toBe('6/22-7/5')
  })

  it('uses the first cycle before June 8 and advances after each two-week window', () => {
    const cycles = buildCampaignCycles(new Date('2026-06-08T00:00:00+08:00'))

    expect(getCurrentCampaignCycle(cycles, new Date('2026-06-06T12:00:00+08:00')).cycleNo).toBe(1)
    expect(getCurrentCampaignCycle(cycles, new Date('2026-06-08T12:00:00+08:00')).cycleNo).toBe(1)
    expect(getCurrentCampaignCycle(cycles, new Date('2026-06-22T12:00:00+08:00')).cycleNo).toBe(2)
  })
})
