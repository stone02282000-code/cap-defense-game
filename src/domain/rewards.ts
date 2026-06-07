import type { CampaignCycle, EquipmentItem, EquipmentSlot } from './types'

const yearTheme: Record<number, { weapon: string; armor: string; trinket: string; color: string }> = {
  2017: { weapon: '考古光劍', armor: '石門護甲', trinket: '粗心雷達', color: '#2a9d8f' },
  2018: { weapon: '鐘塔短刃', armor: '節奏護肩', trinket: '時間沙漏', color: '#3b82f6' },
  2019: { weapon: '霧林弓', armor: '單字披風', trinket: '聽力耳符', color: '#8b5cf6' },
  2020: { weapon: '公式斧', armor: '礦坑胸甲', trinket: '計算核心', color: '#f97316' },
  2021: { weapon: '地圖槍', armor: '史冊護甲', trinket: '年代指針', color: '#14b8a6' },
  2022: { weapon: '實驗電杖', armor: '變因外套', trinket: '圖表晶片', color: '#06b6d4' },
  2023: { weapon: '段落筆劍', armor: '作文護心鏡', trinket: '靈感方塊', color: '#ec4899' },
  2024: { weapon: '穩定戰錘', armor: '抗壓鎧甲', trinket: '冷靜徽章', color: '#64748b' },
  2025: { weapon: '錯題回收刃', armor: '弱點修復甲', trinket: '重刷徽章', color: '#eab308' },
  2026: { weapon: '會考核心劍', armor: '終章戰甲', trinket: '總複習王冠', color: '#ef4444' },
}

const slotCosts: Record<EquipmentSlot, number> = {
  weapon: 55,
  armor: 35,
  trinket: 20,
}

export function getAttemptCoins(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0
  return Math.max(20, Math.round((score / maxScore) * 100))
}

export function getRewardChoices(cycle: CampaignCycle, earnedCoins: number): EquipmentItem[] {
  const theme = yearTheme[cycle.targetYear] ?? yearTheme[2017]
  return [
    makeReward(cycle, 'weapon', theme.weapon, `需要 ${slotCosts.weapon} 金幣；高分可直接強化攻擊光效。`, theme.color),
    makeReward(cycle, 'armor', theme.armor, `需要 ${slotCosts.armor} 金幣；中高分可強化小王戰防禦。`, theme.color),
    makeReward(
      cycle,
      'trinket',
      theme.trinket,
      `需要 ${slotCosts.trinket} 金幣；本次得到 ${earnedCoins} 金幣，可先穩定累積裝備。`,
      theme.color,
    ),
  ]
}

export function canAffordReward(reward: EquipmentItem, coins: number): boolean {
  return coins >= reward.cost
}

export function equipReward(current: EquipmentItem[], reward: EquipmentItem): EquipmentItem[] {
  return [...current.filter((item) => item.slot !== reward.slot), reward]
}

export function getEquippedLoadout(items: EquipmentItem[]): Partial<Record<EquipmentSlot, EquipmentItem>> {
  return items.reduce<Partial<Record<EquipmentSlot, EquipmentItem>>>((loadout, item) => {
    loadout[item.slot] = item
    return loadout
  }, { weapon: undefined, armor: undefined, trinket: undefined })
}

function makeReward(
  cycle: CampaignCycle,
  slot: EquipmentSlot,
  name: string,
  bonus: string,
  color: string,
): EquipmentItem {
  return {
    id: `cycle-${cycle.cycleNo}-${slot}`,
    name,
    slot,
    bonus,
    color,
    cost: slotCosts[slot],
    sourceCycleNo: cycle.cycleNo,
    sourceYear: cycle.targetYear,
  }
}
