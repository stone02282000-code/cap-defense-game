import { EXAM_YEARS } from './constants'
import type { CampaignCycle, CampaignMode } from './types'

const CYCLE_DAYS = 14
const MAIN_PASS_CYCLES = EXAM_YEARS.length * 3
const REVIEW_CYCLES = 10
const FINAL_BOSS_CYCLES = 3

export function buildCampaignCycles(start: Date): CampaignCycle[] {
  const totalCycles = MAIN_PASS_CYCLES + REVIEW_CYCLES + FINAL_BOSS_CYCLES

  return Array.from({ length: totalCycles }, (_, index) => {
    const cycleNo = index + 1
    const startDate = addDays(start, index * CYCLE_DAYS)
    const endDate = addDays(startDate, CYCLE_DAYS - 1)
    const mode = getCycleMode(index)

    return {
      cycleNo,
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      targetYear: getCycleTargetYear(index, mode),
      mode,
    }
  })
}

export function formatCycleDateRange(cycle: CampaignCycle): string {
  return `${formatShortDate(cycle.startDate)}-${formatShortDate(cycle.endDate)}`
}

export function getCurrentCampaignCycle(cycles: CampaignCycle[], today: Date): CampaignCycle {
  const todayValue = Number(formatDate(today).replaceAll('-', ''))
  return (
    cycles.find((cycle) => {
      const start = Number(cycle.startDate.replaceAll('-', ''))
      const end = Number(cycle.endDate.replaceAll('-', ''))
      return todayValue >= start && todayValue <= end
    }) ?? cycles[0]
  )
}

function getCycleMode(index: number): CampaignMode {
  if (index < EXAM_YEARS.length) return 'first-pass'
  if (index < EXAM_YEARS.length * 2) return 'second-pass'
  if (index < MAIN_PASS_CYCLES) return 'third-pass'
  if (index < MAIN_PASS_CYCLES + REVIEW_CYCLES) return 'weak-review'
  return 'final-boss'
}

function getCycleTargetYear(index: number, mode: CampaignMode): number {
  if (mode === 'first-pass') return EXAM_YEARS[index]
  if (mode === 'second-pass') return EXAM_YEARS[index - EXAM_YEARS.length]
  if (mode === 'third-pass') return EXAM_YEARS[index - EXAM_YEARS.length * 2]
  if (mode === 'final-boss') return EXAM_YEARS.at(-1) ?? 2026
  return EXAM_YEARS[(index - MAIN_PASS_CYCLES) % EXAM_YEARS.length]
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatShortDate(dateValue: string): string {
  const [, month, day] = dateValue.split('-')
  return `${Number(month)}/${Number(day)}`
}
