import { describe, expect, it } from 'vitest'
import { canAffordReward, equipReward, getAttemptCoins, getEquippedLoadout, getRewardChoices } from './rewards'
import type { CampaignCycle, EquipmentItem } from './types'

const cycle: CampaignCycle = {
  cycleNo: 1,
  startDate: '2026-06-08',
  endDate: '2026-06-21',
  targetYear: 2017,
  mode: 'first-pass',
}

describe('equipment rewards', () => {
  it('offers three equipment choices after clearing a level', () => {
    const choices = getRewardChoices(cycle, 80)

    expect(choices).toHaveLength(3)
    expect(choices.map((choice) => choice.slot)).toEqual(['weapon', 'armor', 'trinket'])
    expect(choices.map((choice) => choice.cost)).toEqual([55, 35, 20])
    expect(choices[0]).toMatchObject({
      id: 'cycle-1-weapon',
      name: '考古光劍',
      sourceCycleNo: 1,
      sourceYear: 2017,
    })
  })

  it('turns the latest score into coins so higher scores can buy stronger equipment', () => {
    const highScoreCoins = getAttemptCoins(24, 30)
    const lowScoreCoins = getAttemptCoins(12, 30)
    const veryLowScoreCoins = getAttemptCoins(6, 30)
    const lowScoreChoices = getRewardChoices(cycle, lowScoreCoins)
    const veryLowScoreChoices = getRewardChoices(cycle, veryLowScoreCoins)

    expect(highScoreCoins).toBe(80)
    expect(lowScoreCoins).toBe(40)
    expect(veryLowScoreCoins).toBe(20)
    expect(canAffordReward(lowScoreChoices[0], lowScoreCoins)).toBe(false)
    expect(canAffordReward(lowScoreChoices[1], lowScoreCoins)).toBe(true)
    expect(canAffordReward(veryLowScoreChoices[2], veryLowScoreCoins)).toBe(true)
  })

  it('equips one reward per slot and replaces older equipment in the same slot', () => {
    const oldWeapon: EquipmentItem = {
      id: 'old',
      name: '舊木劍',
      slot: 'weapon',
      bonus: '測試',
      color: '#cccccc',
      cost: 55,
      sourceCycleNo: 0,
      sourceYear: 2017,
    }
    const [weapon, armor] = getRewardChoices(cycle, 80)

    const loadout = equipReward(equipReward([oldWeapon], weapon), armor)

    expect(getEquippedLoadout(loadout)).toMatchObject({
      weapon,
      armor,
      trinket: undefined,
    })
    expect(loadout).toHaveLength(2)
    expect(loadout.find((item) => item.id === 'old')).toBeUndefined()
  })
})
