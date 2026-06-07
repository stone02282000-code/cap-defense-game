import type { StudyAttempt } from './types'

export type MonsterRole =
  | 'careless'
  | 'time'
  | 'vocabulary'
  | 'formula'
  | 'map'
  | 'experiment'
  | 'essay'
  | 'pressure'
  | 'review'
  | 'final'

export interface StoryMonster {
  name: string
  role: MonsterRole
  shape: 'block-beast' | 'block-golem' | 'block-wisp'
  weakness: string
}

export interface StoryChapterBase {
  year: number
  title: string
  mapNode: string
  objective: string
  heroLine: string
  monsterLine: string
  monster: StoryMonster
}

export interface ActiveStoryChapter extends StoryChapterBase {
  cleared: boolean
}

export interface HeroState {
  name: string
  level: number
  courage: number
  style: 'block-adventurer'
  title: string
}

export const STORY_CHAPTERS: StoryChapterBase[] = [
  {
    year: 2017,
    title: '第一章：失落的考古門',
    mapNode: '考古門',
    objective: '完成第一份題本，修復會考防線入口。',
    heroLine: '我會把每一次訂正都變成修復防線的方塊。',
    monsterLine: '粗心越多，我的火焰就越旺。',
    monster: {
      name: '粗心火怪',
      role: 'careless',
      shape: 'block-beast',
      weakness: '訂正錯題',
    },
  },
  {
    year: 2018,
    title: '第二章：倒數鐘塔',
    mapNode: '鐘塔',
    objective: '練習限時作答，讓時間怪的速度慢下來。',
    heroLine: '我先求穩，再慢慢加速。',
    monsterLine: '只要你慌張，我就能偷走你的時間。',
    monster: {
      name: '拖延鐘怪',
      role: 'time',
      shape: 'block-golem',
      weakness: '限時練習',
    },
  },
  {
    year: 2019,
    title: '第三章：單字霧林',
    mapNode: '霧林',
    objective: '用英語閱讀與聽力點亮霧林路標。',
    heroLine: '看不懂的字，我會留下記號再回來打掉。',
    monsterLine: '迷路吧，句子越長越好。',
    monster: {
      name: '迷霧字怪',
      role: 'vocabulary',
      shape: 'block-wisp',
      weakness: '整理單字',
    },
  },
  {
    year: 2020,
    title: '第四章：公式礦坑',
    mapNode: '礦坑',
    objective: '重刷數學題，收集公式礦石升級砲塔。',
    heroLine: '我不怕算錯，怕的是不回來拆解原因。',
    monsterLine: '公式忘一個，通道就塌一格。',
    monster: {
      name: '裂岩公式怪',
      role: 'formula',
      shape: 'block-golem',
      weakness: '重做計算',
    },
  },
  {
    year: 2021,
    title: '第五章：社會迷宮城',
    mapNode: '迷宮城',
    objective: '用地圖、年代與關鍵字打通社會科路線。',
    heroLine: '我會把事件連成路線，不再只背零散答案。',
    monsterLine: '我最喜歡混亂的時間線。',
    monster: {
      name: '迷宮史怪',
      role: 'map',
      shape: 'block-beast',
      weakness: '整理圖表',
    },
  },
  {
    year: 2022,
    title: '第六章：自然能量井',
    mapNode: '能量井',
    objective: '把自然科錯題拆成觀念、圖表與實驗。',
    heroLine: '每個圖表都是線索，不是裝飾。',
    monsterLine: '看錯變因，你的能量就會漏光。',
    monster: {
      name: '變因電怪',
      role: 'experiment',
      shape: 'block-wisp',
      weakness: '拆解實驗',
    },
  },
  {
    year: 2023,
    title: '第七章：作文鍛造鋪',
    mapNode: '鍛造鋪',
    objective: '用寫作練習鍛造主角護甲。',
    heroLine: '我會先把想法說清楚，再追求漂亮句子。',
    monsterLine: '空白紙張會把勇氣吸走。',
    monster: {
      name: '空白紙怪',
      role: 'essay',
      shape: 'block-beast',
      weakness: '完成段落',
    },
  },
  {
    year: 2024,
    title: '第八章：壓力競技場',
    mapNode: '競技場',
    objective: '用第二刷成績證明自己正在變強。',
    heroLine: '分數起伏不代表失敗，回來修正才是升級。',
    monsterLine: '我會把一次失誤放大成恐懼。',
    monster: {
      name: '壓力巨怪',
      role: 'pressure',
      shape: 'block-golem',
      weakness: '穩定重刷',
    },
  },
  {
    year: 2025,
    title: '第九章：弱點回收站',
    mapNode: '回收站',
    objective: '把低信心題目回收成第三刷任務。',
    heroLine: '弱點不是垃圾，是下一次升級材料。',
    monsterLine: '你越不敢看錯題，我就越巨大。',
    monster: {
      name: '錯題堆怪',
      role: 'review',
      shape: 'block-beast',
      weakness: '弱點重刷',
    },
  },
  {
    year: 2026,
    title: '終章：會考核心城',
    mapNode: '核心城',
    objective: '集結所有年份的星數，挑戰最終 Boss。',
    heroLine: '我已經不是靠運氣闖關，而是靠一次次修正。',
    monsterLine: '想通過核心城，就拿出十年份的證明。',
    monster: {
      name: '會考核心王',
      role: 'final',
      shape: 'block-golem',
      weakness: '總複習',
    },
  },
]

export function getStoryChapter(year: number, attempts: StudyAttempt[]): ActiveStoryChapter {
  const chapter = STORY_CHAPTERS.find((item) => item.year === year) ?? STORY_CHAPTERS[0]
  const cleared = attempts.some((attempt) => attempt.year === year && attempt.corrected)
  return { ...chapter, cleared }
}

export function getHeroState(attempts: StudyAttempt[]): HeroState {
  const correctedCount = attempts.filter((attempt) => attempt.corrected).length
  const confidenceBonus = Math.ceil(
    attempts.reduce((total, attempt) => total + attempt.confidence, 0) / 5,
  )
  const courage = correctedCount * 2 + confidenceBonus

  return {
    name: '星曜守衛',
    level: Math.max(1, Math.min(30, attempts.length + 1)),
    courage,
    style: 'block-adventurer',
    title: courage >= 10 ? '錯題鍛造者' : courage >= 5 ? '防線修復者' : '新手守衛',
  }
}
