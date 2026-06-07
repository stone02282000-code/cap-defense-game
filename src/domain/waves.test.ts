import { describe, expect, it } from 'vitest'
import { getSubjectWave, getSubjectWaveLabel } from './waves'

describe('subject waves', () => {
  it('maps the seven tracked subjects to seven waves in exam order', () => {
    expect(getSubjectWave('chinese')).toMatchObject({ waveNo: 1, totalWaves: 7, label: '國文' })
    expect(getSubjectWave('english-reading')).toMatchObject({ waveNo: 2, totalWaves: 7, label: '英閱' })
    expect(getSubjectWave('english-listening')).toMatchObject({ waveNo: 3, totalWaves: 7, label: '英聽' })
    expect(getSubjectWave('math')).toMatchObject({ waveNo: 4, totalWaves: 7, label: '數學' })
    expect(getSubjectWave('social')).toMatchObject({ waveNo: 5, totalWaves: 7, label: '社會' })
    expect(getSubjectWave('science')).toMatchObject({ waveNo: 6, totalWaves: 7, label: '自然' })
    expect(getSubjectWave('writing')).toMatchObject({ waveNo: 7, totalWaves: 7, label: '寫作' })
  })

  it('formats a compact wave label for the level HUD', () => {
    expect(getSubjectWaveLabel('social')).toBe('第 5 波 / 7 波')
  })
})
