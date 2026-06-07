export type ExamSubject =
  | 'chinese'
  | 'english-reading'
  | 'english-listening'
  | 'math'
  | 'social'
  | 'science'
  | 'writing'
  | 'answer'
  | 'info'
  | 'levels'
  | 'sample'
  | 'other'

export type ExamResourceType =
  | 'question'
  | 'answer'
  | 'info'
  | 'level-table'
  | 'sample'
  | 'other'

export type CampaignMode = 'first-pass' | 'second-pass' | 'third-pass' | 'weak-review' | 'final-boss'

export type AnimationEvent =
  | 'towerAttack'
  | 'bossDamage'
  | 'towerUpgrade'
  | 'yearCleared'
  | 'finalBossUnlocked'

export interface ExamResource {
  subject: ExamSubject
  type: ExamResourceType
  label: string
  url: string
}

export interface ExamYear {
  gregorianYear: number
  rocYear: number
  officialPageUrl: string
  resources: ExamResource[]
}

export interface OfficialSubjectAnswers {
  subject: Extract<ExamSubject, 'chinese' | 'english-reading' | 'english-listening' | 'math' | 'social' | 'science'>
  answers: string[]
}

export interface OfficialAnswerYear {
  gregorianYear: number
  rocYear: number
  officialAnswerUrl: string
  subjects: OfficialSubjectAnswers[]
}

export interface StudyAttempt {
  id: string
  year: number
  subject: ExamSubject
  attemptNo: number
  date: string
  score: number
  maxScore: number
  minutes: number
  standardMinutes?: number
  startTime?: string
  endTime?: string
  withinTime?: boolean
  answerKey?: string
  studentAnswers?: string
  wrongCount?: number
  missingCount?: number
  extraCount?: number
  confidence: number
  corrected: boolean
  notes: string
}

export interface CampaignCycle {
  cycleNo: number
  startDate: string
  endDate: string
  targetYear: number
  mode: CampaignMode
}

export type EquipmentSlot = 'weapon' | 'armor' | 'trinket'

export interface EquipmentItem {
  id: string
  name: string
  slot: EquipmentSlot
  bonus: string
  color: string
  cost: number
  sourceCycleNo: number
  sourceYear: number
}

export interface TowerProgress {
  subject: ExamSubject
  label: string
  level: number
  attempts: number
  bestScoreRate: number
  upgraded: boolean
}

export interface YearProgress {
  year: number
  attempts: number
  stars: number
  bossHp: number
  needsReview: boolean
}

export interface GameProgress {
  towers: TowerProgress[]
  years: YearProgress[]
  totalAttempts: number
  averageConfidence: number
}
