import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  BookOpen,
  CalendarDays,
  Crown,
  ExternalLink,
  FileText,
  Gauge,
  Gem,
  Gift,
  Map,
  MessageSquare,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react'
import answerKeysJson from '../data/answer-keys.json'
import examsJson from '../data/exams.json'
import './App.css'
import {
  calculateAnswerScore,
  calculateSpentMinutes,
  isWithinStandardTime,
} from './domain/answerScoring'
import { getOfficialAnswerKey, getOfficialAnswerText } from './domain/answerKeyLookup'
import { getSubjectRule } from './domain/capSystem'
import type { CapSubjectRule } from './domain/capSystem'
import { EXAM_YEARS, RESOURCE_LABELS, TRACKED_SUBJECTS } from './domain/constants'
import { deriveGameProgress } from './domain/progress'
import {
  canAffordReward,
  equipReward,
  getAttemptCoins,
  getEquippedLoadout,
  getRewardChoices,
} from './domain/rewards'
import { buildCampaignCycles, formatCycleDateRange, getCurrentCampaignCycle } from './domain/schedule'
import { getHeroState, getStoryChapter } from './domain/story'
import { getSubjectWave, getSubjectWaveLabel } from './domain/waves'
import { deriveWorldMapState } from './domain/worldMap'
import type { ActiveStoryChapter, HeroState } from './domain/story'
import type { SubjectWave } from './domain/waves'
import type { CampaignCycle, EquipmentItem, ExamSubject, ExamYear, OfficialAnswerYear, StudyAttempt } from './domain/types'

const STORAGE_KEY = 'cap-defense-progress'
const MOTION_KEY = 'cap-defense-settings'
const EQUIPMENT_KEY = 'cap-defense-equipment'
const CAMPAIGN_START = new Date('2026-06-08T00:00:00+08:00')
const exams = examsJson as ExamYear[]
const answerYears = answerKeysJson as OfficialAnswerYear[]
const campaignCycles = buildCampaignCycles(CAMPAIGN_START)

interface RewardShopState {
  coins: number
  choices: EquipmentItem[]
}

const subjectPositions: Record<string, { x: number; y: number }> = {
  chinese: { x: 135, y: 78 },
  'english-reading': { x: 245, y: 240 },
  'english-listening': { x: 350, y: 88 },
  math: { x: 465, y: 246 },
  social: { x: 585, y: 92 },
  science: { x: 695, y: 238 },
  writing: { x: 776, y: 112 },
}

const worldNodePositions: Record<number, { x: number; y: number }> = {
  2017: { x: 74, y: 224 },
  2018: { x: 162, y: 132 },
  2019: { x: 254, y: 210 },
  2020: { x: 344, y: 112 },
  2021: { x: 438, y: 205 },
  2022: { x: 535, y: 120 },
  2023: { x: 630, y: 212 },
  2024: { x: 718, y: 104 },
  2025: { x: 790, y: 202 },
  2026: { x: 850, y: 232 },
}

function App() {
  const [attempts, setAttempts] = useState<StudyAttempt[]>(() => loadAttempts())
  const [equipment, setEquipment] = useState<EquipmentItem[]>(() => loadEquipment())
  const [motionEnabled, setMotionEnabled] = useState(() => loadMotionPreference())
  const currentCycle = useMemo(() => getCurrentCampaignCycle(campaignCycles, new Date()), [])
  const [activeCycleNo, setActiveCycleNo] = useState(currentCycle.cycleNo)
  const activeCycle = campaignCycles.find((cycle) => cycle.cycleNo === activeCycleNo) ?? currentCycle
  const selectedYear = activeCycle.targetYear
  const [selectedSubject, setSelectedSubject] = useState<ExamSubject>('math')
  const [lastEvent, setLastEvent] = useState<'bossDamage' | 'towerUpgrade' | 'yearCleared'>('bossDamage')
  const [rewardShop, setRewardShop] = useState<RewardShopState | null>(null)
  const [resetPending, setResetPending] = useState(false)
  const [studentAnswersDraft, setStudentAnswersDraft] = useState('')
  const [startTimeDraft, setStartTimeDraft] = useState('')
  const [endTimeDraft, setEndTimeDraft] = useState('')
  const [standardMinutesOverride, setStandardMinutesOverride] = useState<number | null>(null)
  const progress = useMemo(() => deriveGameProgress(attempts), [attempts])
  const hero = useMemo(() => getHeroState(attempts), [attempts])
  const loadout = useMemo(() => getEquippedLoadout(equipment), [equipment])
  const selectedExam = exams.find((exam) => exam.gregorianYear === selectedYear) ?? exams[0]
  const storyChapter = useMemo(() => getStoryChapter(selectedYear, attempts), [selectedYear, attempts])
  const selectedYearProgress = progress.years.find((year) => year.year === selectedYear)
  const selectedSubjectTower = progress.towers.find((tower) => tower.subject === selectedSubject)
  const currentResources = getResources(selectedExam, selectedSubject)
  const nextAttemptNo = getNextAttemptNo(attempts, selectedYear, selectedSubject)
  const selectedSubjectRule = getSubjectRule(selectedSubject)
  const selectedWave = useMemo(() => getSubjectWave(selectedSubject), [selectedSubject])
  const worldMapState = useMemo(() => deriveWorldMapState(progress), [progress])
  const defaultStandardMinutes = selectedSubjectRule?.minutes ?? 70
  const standardMinutes = standardMinutesOverride ?? defaultStandardMinutes
  const officialAnswerKey = useMemo(
    () => getOfficialAnswerKey(answerYears, selectedYear, selectedSubject),
    [selectedYear, selectedSubject],
  )
  const officialAnswerText = useMemo(
    () => getOfficialAnswerText(answerYears, selectedYear, selectedSubject),
    [selectedYear, selectedSubject],
  )
  const answerScorePreview = useMemo(() => {
    if (!officialAnswerText || !studentAnswersDraft.trim()) return null
    return calculateAnswerScore(officialAnswerText, studentAnswersDraft)
  }, [officialAnswerText, studentAnswersDraft])
  const spentMinutesPreview = useMemo(
    () => calculateSpentMinutes(startTimeDraft, endTimeDraft),
    [startTimeDraft, endTimeDraft],
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts))
  }, [attempts])

  useEffect(() => {
    localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment))
  }, [equipment])

  useEffect(() => {
    localStorage.setItem(MOTION_KEY, JSON.stringify({ motionEnabled }))
  }, [motionEnabled])

  function resetAttemptDrafts() {
    setStudentAnswersDraft('')
    setStartTimeDraft('')
    setEndTimeDraft('')
  }

  function addAttempt(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const answerKey = officialAnswerText
    const studentAnswers = String(form.get('studentAnswers') ?? '').trim()
    const answerScore = answerKey && studentAnswers ? calculateAnswerScore(answerKey, studentAnswers) : null
    const manualScore = Number(form.get('score'))
    const manualMaxScore = Number(form.get('maxScore'))
    const score = answerScore?.score ?? manualScore
    const maxScore = answerScore?.maxScore ?? manualMaxScore
    const confidence = Number(form.get('confidence'))
    const standardMinutesValue = Number(form.get('standardMinutes')) || standardMinutes
    const startTime = String(form.get('startTime') ?? '')
    const endTime = String(form.get('endTime') ?? '')
    const calculatedMinutes = calculateSpentMinutes(startTime, endTime)
    const manualMinutes = Number(form.get('minutes')) || standardMinutesValue
    const minutes = calculatedMinutes ?? manualMinutes
    const corrected = form.get('corrected') === 'on'
    const notes = String(form.get('notes') ?? '').trim()
    const previousBest = getBestScore(attempts, selectedYear, selectedSubject)
    const attempt: StudyAttempt = {
      id: createId(),
      year: selectedYear,
      subject: selectedSubject,
      attemptNo: nextAttemptNo,
      date: new Date().toISOString().slice(0, 10),
      score,
      maxScore,
      minutes,
      standardMinutes: standardMinutesValue,
      startTime,
      endTime,
      withinTime: calculatedMinutes === null ? undefined : isWithinStandardTime(calculatedMinutes, standardMinutesValue),
      answerKey,
      studentAnswers,
      wrongCount: answerScore?.wrong,
      missingCount: answerScore?.missing,
      extraCount: answerScore?.extra,
      confidence,
      corrected,
      notes,
    }

    setAttempts((current) => [...current, attempt])
    setLastEvent(nextAttemptNo >= 2 && score >= previousBest ? 'towerUpgrade' : 'bossDamage')
    if (corrected) {
      const coins = getAttemptCoins(score, maxScore)
      setRewardShop({ coins, choices: getRewardChoices(activeCycle, coins) })
    }
    event.currentTarget.reset()
    resetAttemptDrafts()
  }

  function resetProgress() {
    setAttempts([])
    setEquipment([])
    setRewardShop(null)
    setLastEvent('bossDamage')
    setResetPending(false)
    resetAttemptDrafts()
  }

  function enterLevel(cycle: CampaignCycle) {
    setActiveCycleNo(cycle.cycleNo)
    setResetPending(false)
    resetAttemptDrafts()
    if (cycle.mode === 'final-boss') {
      setSelectedSubject('math')
      setStandardMinutesOverride(null)
    }
  }

  function chooseReward(reward: EquipmentItem) {
    if (!rewardShop || !canAffordReward(reward, rewardShop.coins)) return
    setEquipment((current) => equipReward(current, reward))
    setRewardShop(null)
    setLastEvent('yearCleared')
  }

  function enterYear(year: number) {
    const nextCycle =
      campaignCycles.find((cycle) => cycle.targetYear === year && cycle.mode === activeCycle.mode) ??
      campaignCycles.find((cycle) => cycle.targetYear === year) ??
      activeCycle
    enterLevel(nextCycle)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">2017-2026 國中教育會考</p>
          <h1>會考防線</h1>
          <p className="topbar-subtitle">方塊 3D 冒險 HUD：大地圖探索、關卡攻防、分數買裝備</p>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setMotionEnabled((enabled) => !enabled)}
            title={motionEnabled ? '減少動畫' : '開啟動畫'}
          >
            <Zap size={18} />
            <span>{motionEnabled ? '動畫中' : '低動畫'}</span>
          </button>
          <button
            type="button"
            className="icon-button danger"
            onClick={() => setResetPending(true)}
            title="清除進度"
          >
            <RotateCcw size={18} />
            <span>重置</span>
          </button>
        </div>
      </header>

      {resetPending && (
        <section className="reset-confirmation" role="alert">
          <div>
            <strong>確定要重置所有本機進度嗎？</strong>
            <span>會清除闖關紀錄、已選裝備與寶物，不會刪除官方題本或答案資料。</span>
          </div>
          <div className="reset-confirmation-actions">
            <button type="button" className="ghost-button" onClick={() => setResetPending(false)}>
              取消
            </button>
            <button type="button" className="danger-button" onClick={resetProgress}>
              確定清空
            </button>
          </div>
        </section>
      )}

      <section className="mission-strip" aria-label="目前進度">
        <Metric
          icon={<CalendarDays size={18} />}
          label="目前兩週任務"
          value={`${currentCycle.targetYear} 年 · ${formatCycleDateRange(currentCycle)}`}
        />
        <Metric icon={<Map size={18} />} label="目前關卡地圖" value={`第 ${activeCycle.cycleNo} 關`} />
        <Metric icon={<Shield size={18} />} label="已建立紀錄" value={`${progress.totalAttempts} 次`} />
        <Metric icon={<Gauge size={18} />} label="關卡型態" value={getModeLabel(activeCycle.mode)} />
      </section>

      <WorldMap
        cycles={campaignCycles}
        activeCycle={activeCycle}
        worldMapState={worldMapState}
        progress={progress}
        motionEnabled={motionEnabled}
        onEnterLevel={enterLevel}
        onEnterYear={enterYear}
      />

      <section className="main-grid">
        <div className="play-column">
          <Battlefield
            progress={progress}
            selectedYear={selectedYear}
            selectedSubject={selectedSubject}
            motionEnabled={motionEnabled}
            lastEvent={lastEvent}
            hero={hero}
            loadout={loadout}
            storyChapter={storyChapter}
            onSelectYear={enterYear}
          />

          <LevelMap
            cycle={activeCycle}
            chapter={storyChapter}
            hero={hero}
            loadout={loadout}
            motionEnabled={motionEnabled}
            dateRange={formatCycleDateRange(activeCycle)}
            selectedSubject={selectedSubject}
            selectedWave={selectedWave}
          />

          {rewardShop && (
            <RewardChoicePanel coins={rewardShop.coins} choices={rewardShop.choices} onChooseReward={chooseReward} />
          )}

          <section className="play-lower-grid">
            <CycleTimeline
              cycles={campaignCycles}
              currentCycle={currentCycle}
              activeCycleNo={activeCycle.cycleNo}
              onEnterLevel={enterLevel}
            />
            <div className="play-side-panels">
              <AttemptLog attempts={attempts} />
              <TowerSummary selectedSubject={selectedSubject} tower={selectedSubjectTower} loadout={loadout} />
            </div>
          </section>
        </div>

        <aside className="mission-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">本輪攻城</p>
              <h2>第 {activeCycle.cycleNo} 關 · {selectedYear} 年會考</h2>
            </div>
            <span className="boss-chip">{selectedYearProgress?.bossHp ?? 100}% HP</span>
          </div>

          <div className="subject-grid" aria-label="科目砲塔">
            {TRACKED_SUBJECTS.map(({ subject, label, shortLabel }) => {
              const tower = progress.towers.find((item) => item.subject === subject)
              const wave = getSubjectWave(subject)
              return (
                <button
                  type="button"
                  key={subject}
                  className={`subject-tile ${selectedSubject === subject ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedSubject(subject)
                    setStandardMinutesOverride(null)
                    resetAttemptDrafts()
                  }}
                  title={`${label}砲塔`}
                >
                  <span className="subject-mark">{shortLabel}</span>
                  <span>{label}</span>
                  <small>
                    第 {wave?.waveNo ?? '-'} 波 · Lv.{tower?.level ?? 1}
                  </small>
                </button>
              )
            })}
          </div>

          <StoryPanel hero={hero} chapter={storyChapter} selectedSubject={selectedSubject} />

          {selectedSubjectRule && <CapSystemPanel rule={selectedSubjectRule} />}

          <ResourceList resources={currentResources} selectedSubject={selectedSubject} />

          <form className="attempt-form" onSubmit={addAttempt}>
            <div className="form-title">
              <Target size={18} />
              <strong>
                {RESOURCE_LABELS[selectedSubject]}第 {nextAttemptNo} 刷
              </strong>
            </div>
            <div className={`answer-key-status full ${officialAnswerKey ? 'loaded' : 'missing'}`}>
              <strong>
                {officialAnswerKey
                  ? `已載入官方標準答案：${RESOURCE_LABELS[selectedSubject]} ${officialAnswerKey.answers.length} 題`
                  : '此關卡尚未載入官方選擇題標準答案'}
              </strong>
              <span>
                {officialAnswerKey
                  ? '只要填我的答案，系統會直接比對官方參考答案。'
                  : selectedSubject === 'writing'
                    ? '寫作以人工級分為主，請用手動得分與訂正狀態記錄。'
                    : '可先用手動得分記錄，之後重新同步官方答案即可改成自動算分。'}
              </span>
            </div>
            <label className="full">
              我的答案
              <textarea
                name="studentAnswers"
                rows={2}
                value={studentAnswersDraft}
                onChange={(event) => setStudentAnswersDraft(event.target.value)}
                placeholder="只填自己的答案，例如 A C C D，系統會自動算分"
              />
            </label>
            <div className="auto-result full">
              <strong>
                {answerScorePreview
                  ? `自動得分 ${answerScorePreview.score}/${answerScorePreview.maxScore}`
                  : officialAnswerKey
                    ? '填入我的答案後會自動和官方答案比對'
                    : '此科目前沒有官方標準答案，請用手動得分記錄'}
              </strong>
              <span>
                {answerScorePreview
                  ? `答對 ${answerScorePreview.correct} 題，錯 ${answerScorePreview.wrong} 題，漏 ${answerScorePreview.missing} 題，多 ${answerScorePreview.extra} 題`
                  : officialAnswerKey
                    ? '系統已先準備好標準答案，不需要自己貼。'
                    : '手動記錄仍會推進關卡、Boss 血量與寶物選擇。'}
              </span>
            </div>
            <label>
              手動得分
              <input
                name="score"
                type="number"
                min="0"
                max="100"
                required={!officialAnswerText}
                placeholder="官方答案缺漏時填"
              />
            </label>
            <label>
              滿分 / 題數
              <input
                key={`${selectedYear}-${selectedSubject}-max-score`}
                name="maxScore"
                type="number"
                min="1"
                max="100"
                required
                defaultValue={
                  answerScorePreview?.maxScore ?? officialAnswerKey?.answers.length ?? selectedSubjectRule?.defaultMaxScore ?? 30
                }
              />
            </label>
            <label>
              標準時間
              <input
                key={`${selectedSubject}-standard-minutes`}
                name="standardMinutes"
                type="number"
                min="1"
                max="180"
                required
                value={standardMinutes}
                onChange={(event) => setStandardMinutesOverride(Number(event.target.value))}
              />
            </label>
            <label>
              實際分鐘
              <input
                key={`${selectedSubject}-minutes`}
                name="minutes"
                type="number"
                min="1"
                max="180"
                required
                defaultValue={standardMinutes}
              />
            </label>
            <label>
              開始時間
              <input
                name="startTime"
                type="time"
                value={startTimeDraft}
                onChange={(event) => setStartTimeDraft(event.target.value)}
              />
            </label>
            <label>
              結束時間
              <input
                name="endTime"
                type="time"
                value={endTimeDraft}
                onChange={(event) => setEndTimeDraft(event.target.value)}
              />
            </label>
            <div className="time-result full">
              <strong>
                {spentMinutesPreview === null
                  ? `標準時間 ${standardMinutes} 分鐘`
                  : `實際 ${spentMinutesPreview} 分鐘 / 標準 ${standardMinutes} 分鐘`}
              </strong>
              <span>
                {spentMinutesPreview === null
                  ? '填入開始與結束時間後，系統會判斷是否在時間內。'
                  : isWithinStandardTime(spentMinutesPreview, standardMinutes)
                    ? '在標準時間內完成'
                    : `超過標準時間 ${spentMinutesPreview - standardMinutes} 分鐘`}
              </span>
            </div>
            <label>
              信心值
              <input name="confidence" type="range" min="1" max="5" defaultValue="3" />
            </label>
            <label className="checkbox-row">
              <input name="corrected" type="checkbox" />
              已完成訂正並開寶箱
            </label>
            <div className="study-rule-note full">
              <strong>信心值與訂正的作用</strong>
              <span>信心 1-2 會標記弱點重刷；信心 3 以上會幫年度星數判定更穩。勾選完成訂正後，Boss 會多扣血，並依本次分數發金幣讓你選裝備。</span>
            </div>
            <label className="full">
              筆記
              <textarea name="notes" rows={3} placeholder="記下不懂的單元、錯題類型或下次策略" />
            </label>
            <button type="submit" className="primary-button">
              <Save size={18} />
              記錄並攻擊 Boss
            </button>
          </form>
        </aside>
      </section>

    </main>
  )
}

function WorldMap({
  cycles,
  activeCycle,
  worldMapState,
  progress,
  motionEnabled,
  onEnterLevel,
  onEnterYear,
}: {
  cycles: CampaignCycle[]
  activeCycle: CampaignCycle
  worldMapState: ReturnType<typeof deriveWorldMapState>
  progress: ReturnType<typeof deriveGameProgress>
  motionEnabled: boolean
  onEnterLevel: (cycle: CampaignCycle) => void
  onEnterYear: (year: number) => void
}) {
  const finalBossCycle = cycles.find((cycle) => cycle.mode === 'final-boss') ?? cycles.at(-1) ?? activeCycle
  const worldRoute =
    'M74 224 C126 86 206 95 254 210 S318 258 344 112 S454 65 438 205 S512 255 535 120 S602 68 630 212 S715 264 718 104 S780 92 850 232'

  return (
    <section className={`world-map-panel ${motionEnabled ? 'motion-on' : 'motion-off'}`} aria-label="世界大地圖">
      <div className="world-map-copy">
        <div>
          <p className="eyebrow">世界大地圖</p>
          <h2>觀察最終魔王：會考核心王</h2>
          <p>
            先完成 2017-2026 一刷，再二刷，再三刷；提前闖關也會直接記錄在地圖節點上。
          </p>
        </div>
        <div className="final-boss-readout">
          <span>總星數 {worldMapState.totalStars}/{worldMapState.maxStars}</span>
          <strong>護盾 {worldMapState.finalBossShield}%</strong>
          <button type="button" className="icon-button" onClick={() => onEnterLevel(finalBossCycle)}>
            <Sparkles size={18} />
            <span>觀察 Boss</span>
          </button>
        </div>
      </div>

      <svg className="world-map-svg" viewBox="0 0 940 320" role="img" aria-label="2017 到 2026 會考世界大地圖">
        <defs>
          <linearGradient id="worldRouteGradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#2a9d8f" />
            <stop offset="50%" stopColor="#ffd166" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <radialGradient id="finalBossGlow">
            <stop offset="0%" stopColor="#ffd166" stopOpacity="0.8" />
            <stop offset="52%" stopColor="#ef4444" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#172033" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect className="world-sky" x="12" y="12" width="916" height="296" rx="16" />
        <path className="world-horizon" d="M28 218 C132 166 198 184 284 142 S448 146 540 120 S714 142 912 98 V292 H28 Z" />
        <path className="world-grass" d="M28 226 C126 192 236 218 328 184 S480 202 582 164 S754 190 912 152 V292 H28 Z" />
        <g className="block-clouds" aria-hidden="true">
          <rect x="76" y="54" width="56" height="20" rx="6" />
          <rect x="112" y="40" width="42" height="26" rx="7" />
          <rect x="680" y="52" width="70" height="22" rx="7" />
          <rect x="728" y="38" width="48" height="28" rx="7" />
        </g>
        <path className="world-route-shadow" d={worldRoute} />
        <path className="world-route" d={worldRoute} />

        {motionEnabled && (
          <g className="world-scout">
            <animateMotion dur="9s" repeatCount="indefinite" path={worldRoute} />
            <circle r="8" />
            <path d="M-10 0 L-22 -6 L-17 0 L-22 6 Z" />
          </g>
        )}

        {EXAM_YEARS.map((year) => {
          const position = worldNodePositions[year]
          const yearProgress = progress.years.find((item) => item.year === year)
          const visited = worldMapState.visitedYears.includes(year)
          const active = activeCycle.targetYear === year

          return (
            <g
              key={year}
              className={`world-year-node ${visited ? 'visited' : ''} ${active ? 'active' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`進入 ${year} 年大地圖節點`}
              onClick={() => onEnterYear(year)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onEnterYear(year)
              }}
            >
              <circle cx={position.x} cy={position.y} r="24" />
              <text x={position.x} y={position.y - 2} textAnchor="middle">
                {String(year).slice(2)}
              </text>
              <text className="world-node-stars" x={position.x} y={position.y + 36} textAnchor="middle">
                {yearProgress?.stars ? '★'.repeat(yearProgress.stars) : visited ? '已闖' : '未闖'}
              </text>
            </g>
          )
        })}

        <g className={`final-boss-observatory ${worldMapState.finalBossUnlocked ? 'unlocked' : 'locked'}`}>
          <circle className="final-boss-aura" cx="820" cy="92" r="86" />
          <circle className="final-boss-ring outer" cx="820" cy="92" r="64" />
          <circle className="final-boss-ring inner" cx="820" cy="92" r="46" />
          <rect className="final-boss-body" x="782" y="57" width="76" height="76" rx="14" />
          <rect className="final-boss-eye" x="800" y="82" width="12" height="12" rx="2" />
          <rect className="final-boss-eye" x="830" y="82" width="12" height="12" rx="2" />
          <path className="final-boss-mouth" d="M802 114 H840" />
          <text x="820" y="22" textAnchor="middle">
            最終 Boss
          </text>
          <text className="final-boss-shield" x="820" y="158" textAnchor="middle">
            護盾 {worldMapState.finalBossShield}%
          </text>
        </g>
      </svg>
    </section>
  )
}

function Battlefield({
  progress,
  selectedYear,
  selectedSubject,
  motionEnabled,
  lastEvent,
  hero,
  loadout,
  storyChapter,
  onSelectYear,
}: {
  progress: ReturnType<typeof deriveGameProgress>
  selectedYear: number
  selectedSubject: ExamSubject
  motionEnabled: boolean
  lastEvent: 'bossDamage' | 'towerUpgrade' | 'yearCleared'
  hero: HeroState
  loadout: Partial<Record<'weapon' | 'armor' | 'trinket', EquipmentItem>>
  storyChapter: ActiveStoryChapter
  onSelectYear: (year: number) => void
}) {
  const selectedYearProgress = progress.years.find((year) => year.year === selectedYear)
  const activeTower = subjectPositions[selectedSubject] ?? subjectPositions.math

  return (
    <section className={`battlefield ${motionEnabled ? 'motion-on' : 'motion-off'}`}>
      <div className="battlefield-header">
        <div>
          <p className="eyebrow">動態塔防地圖</p>
          <h2>{selectedYear} 年 Boss 戰</h2>
        </div>
        <div className={`event-badge ${lastEvent}`}>
          <Sparkles size={18} />
          {getEventLabel(lastEvent)}
        </div>
      </div>

      <svg className="map-svg" viewBox="0 0 900 360" role="img" aria-label="年度戰線塔防地圖">
        <defs>
          <linearGradient id="pathGlow" x1="0" x2="1">
            <stop offset="0%" stopColor="#2a9d8f" />
            <stop offset="52%" stopColor="#f4a261" />
            <stop offset="100%" stopColor="#e76f51" />
          </linearGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect className="stage-sky" x="0" y="0" width="900" height="360" rx="8" />
        <path className="stage-hills" d="M0 226 C118 156 214 192 312 128 S514 176 604 116 S758 122 900 72 V360 H0 Z" />
        <path className="stage-grass" d="M0 244 C110 208 210 236 322 198 S520 214 632 182 S770 202 900 166 V360 H0 Z" />

        <path
          id="enemyPath"
          className="enemy-path"
          d="M60 255 C155 82 260 92 340 190 S520 310 610 172 S730 72 842 148"
        />
        <path
          className="enemy-path-glow"
          d="M60 255 C155 82 260 92 340 190 S520 310 610 172 S730 72 842 148"
        />

        <BlockHero x={74} y={176} hero={hero} loadout={loadout} />

        {EXAM_YEARS.map((year, index) => {
          const yearProgress = progress.years.find((item) => item.year === year)
          const x = 70 + index * 82
          const y = index % 2 === 0 ? 305 : 48
          return (
            <g
              key={year}
              className={`year-node ${selectedYear === year ? 'selected' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`選擇 ${year} 年`}
              onClick={() => onSelectYear(year)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onSelectYear(year)
              }}
            >
              <circle cx={x} cy={y} r="21" />
              <text x={x} y={y + 5} textAnchor="middle">
                {String(year).slice(2)}
              </text>
              <text className="star-label" x={x} y={y + (y < 100 ? 42 : -32)} textAnchor="middle">
                {'★'.repeat(yearProgress?.stars ?? 0)}
              </text>
            </g>
          )
        })}

        {TRACKED_SUBJECTS.map(({ subject, shortLabel }) => {
          const position = subjectPositions[subject]
          const tower = progress.towers.find((item) => item.subject === subject)
          return (
            <g key={subject} className={`tower ${selectedSubject === subject ? 'active' : ''}`}>
              <rect x={position.x - 22} y={position.y - 22} width="44" height="44" rx="8" />
              <text x={position.x} y={position.y + 5} textAnchor="middle">
                {shortLabel}
              </text>
              <text className="tower-level" x={position.x} y={position.y + 42} textAnchor="middle">
                Lv.{tower?.level ?? 1}
              </text>
            </g>
          )
        })}

        <line
          className="laser"
          x1={activeTower.x}
          y1={activeTower.y}
          x2="780"
          y2="155"
          filter="url(#softGlow)"
        />

        <g className="enemy-squad" aria-label={`${storyChapter.monster.name} 小怪`}>
          <g className="monster-runner">
            {motionEnabled && (
              <animateMotion dur="5.2s" repeatCount="indefinite" path="M205 245 C260 110 305 132 340 190 S520 310 610 172 S730 72 842 148" />
            )}
            <BlockMonster color="#ef476f" accent="#ffd166" scale={0.72} />
          </g>
          <g className="monster-runner">
            {motionEnabled && (
              <animateMotion
                begin="1.1s"
                dur="5.2s"
                repeatCount="indefinite"
                path="M205 245 C260 110 305 132 340 190 S520 310 610 172 S730 72 842 148"
              />
            )}
            <BlockMonster color="#8b5cf6" accent="#a7f3d0" scale={0.52} />
          </g>
        </g>

        <g className="boss" aria-label={storyChapter.monster.name}>
          <rect x="780" y="116" width="86" height="86" rx="12" />
          <rect x="796" y="136" width="15" height="15" rx="2" />
          <rect x="835" y="136" width="15" height="15" rx="2" />
          <path d="M803 181 H847" />
          <text x="823" y="166" textAnchor="middle">
            {storyChapter.monster.name.slice(0, 2)}
          </text>
          <rect className="boss-hp-bg" x="746" y="218" width="120" height="12" rx="6" />
          <rect
            className="boss-hp-fill"
            x="746"
            y="218"
            width={Math.max(4, ((selectedYearProgress?.bossHp ?? 100) / 100) * 120)}
            height="12"
            rx="6"
          />
        </g>
      </svg>
      <div className="game-hotbar" aria-label="角色裝備快捷欄">
        <div className="hotbar-slot hero-slot">
          <span>Lv.{hero.level}</span>
          <strong>{hero.name}</strong>
        </div>
        {(['weapon', 'armor', 'trinket'] as const).map((slot) => (
          <div key={slot} className={`hotbar-slot ${loadout[slot] ? 'equipped' : ''}`}>
            <span>{getSlotLabel(slot)}</span>
            <strong>{loadout[slot]?.name ?? '空'}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}

function BlockHero({
  x,
  y,
  hero,
  loadout,
}: {
  x: number
  y: number
  hero: HeroState
  loadout: Partial<Record<'weapon' | 'armor' | 'trinket', EquipmentItem>>
}) {
  const armorColor = loadout.armor?.color ?? '#2a9d8f'
  const weaponColor = loadout.weapon?.color ?? '#90e0ef'
  const trinketColor = loadout.trinket?.color ?? '#ffd166'
  return (
    <g className="block-hero" transform={`translate(${x} ${y})`} aria-label={hero.name}>
      <g className="block-hero-sprite">
        <rect className="hero-shadow" x="-25" y="58" width="74" height="12" rx="6" />
        <rect className="hero-leg left" x="-13" y="32" width="15" height="31" rx="3" />
        <rect className="hero-leg right" x="17" y="32" width="15" height="31" rx="3" />
        <rect className="hero-body" x="-20" y="-3" width="58" height="43" rx="7" style={{ fill: armorColor }} />
        {loadout.armor && <rect className="hero-armor-plate" x="-9" y="7" width="36" height="21" rx="4" />}
        <rect className="hero-head" x="-10" y="-43" width="40" height="40" rx="8" />
        <rect className="hero-eye" x="0" y="-27" width="7" height="7" rx="2" />
        <rect className="hero-eye" x="17" y="-27" width="7" height="7" rx="2" />
        <rect className="hero-arm left" x="-37" y="2" width="16" height="37" rx="4" />
        <rect className="hero-arm right" x="39" y="-2" width="16" height="37" rx="4" />
        <rect className="hero-sword" x="51" y="-31" width="8" height="68" rx="3" style={{ fill: weaponColor }} />
        <rect className="hero-sword-tip" x="47" y="-41" width="16" height="14" rx="3" style={{ fill: weaponColor }} />
        {loadout.trinket && <circle className="hero-trinket" cx="-29" cy="-9" r="8" fill={trinketColor} />}
        <text className="hero-label" x="10" y="84" textAnchor="middle">
          Lv.{hero.level} {hero.name}
        </text>
      </g>
    </g>
  )
}

function BlockMonster({
  color,
  accent,
  scale,
}: {
  color: string
  accent: string
  scale: number
}) {
  return (
    <g className="block-monster">
      <g className="block-monster-sprite" transform={`scale(${scale})`}>
        <rect className="monster-shadow" x="-28" y="34" width="56" height="11" rx="6" />
        <rect x="-30" y="-22" width="60" height="58" rx="10" fill={color} />
        <rect x="-42" y="-8" width="18" height="32" rx="5" fill={color} />
        <rect x="24" y="-8" width="18" height="32" rx="5" fill={color} />
        <rect x="-18" y="-7" width="11" height="11" rx="2" fill="#172033" />
        <rect x="7" y="-7" width="11" height="11" rx="2" fill="#172033" />
        <rect x="-14" y="17" width="28" height="6" rx="3" fill={accent} />
        <rect x="-18" y="-35" width="16" height="19" rx="4" fill={accent} />
        <rect x="2" y="-35" width="16" height="19" rx="4" fill={accent} />
      </g>
    </g>
  )
}

function StoryPanel({
  hero,
  chapter,
  selectedSubject,
}: {
  hero: HeroState
  chapter: ActiveStoryChapter
  selectedSubject: ExamSubject
}) {
  return (
    <section className="story-panel">
      <div className="section-title">
        <MessageSquare size={18} />
        <strong>劇情任務</strong>
      </div>
      <div className="story-scene">
        <div className="hero-card">
          <div className="mini-hero" aria-hidden="true">
            <span className="mini-hero-head" />
            <span className="mini-hero-body" />
            <span className="mini-hero-arm left" />
            <span className="mini-hero-arm right" />
          </div>
          <div>
            <strong>{hero.name}</strong>
            <span>
              Lv.{hero.level} · {hero.title}
            </span>
          </div>
        </div>
        <div className="monster-card">
          <span className="mini-monster" aria-hidden="true" />
          <div>
            <strong>{chapter.monster.name}</strong>
            <span>弱點：{chapter.monster.weakness}</span>
          </div>
        </div>
      </div>
      <div className="story-copy">
        <strong>{chapter.title}</strong>
        <p>{chapter.objective}</p>
        <p>
          <Crown size={15} /> {chapter.heroLine}
        </p>
        <p>
          <Sparkles size={15} /> {chapter.monsterLine}
        </p>
        <small>
          目前裝備：{RESOURCE_LABELS[selectedSubject]}砲塔 · {chapter.cleared ? '本章已修復' : '完成並訂正即可修復本章'}
        </small>
      </div>
    </section>
  )
}

function CapSystemPanel({ rule }: { rule: CapSubjectRule }) {
  return (
    <section className="cap-system-panel">
      <div className="section-title">
        <Shield size={18} />
        <strong>2026 制度基準</strong>
      </div>
      <div className="cap-rule-grid">
        <div>
          <span>科目</span>
          <strong>{rule.label}</strong>
        </div>
        <div>
          <span>題型</span>
          <strong>{rule.type}</strong>
        </div>
        <div>
          <span>題數</span>
          <strong>{rule.questionRange}</strong>
        </div>
        <div>
          <span>時間</span>
          <strong>{rule.minutes} 分鐘</strong>
        </div>
      </div>
    </section>
  )
}

function LevelMap({
  cycle,
  chapter,
  hero,
  loadout,
  motionEnabled,
  dateRange,
  selectedSubject,
  selectedWave,
}: {
  cycle: CampaignCycle
  chapter: ActiveStoryChapter
  hero: HeroState
  loadout: Partial<Record<'weapon' | 'armor' | 'trinket', EquipmentItem>>
  motionEnabled: boolean
  dateRange: string
  selectedSubject: ExamSubject
  selectedWave: SubjectWave | undefined
}) {
  const waveLabel = getSubjectWaveLabel(selectedSubject)
  const subjectLabel = RESOURCE_LABELS[selectedSubject]

  return (
    <section className={`level-map-panel ${motionEnabled ? 'motion-on' : 'motion-off'}`} aria-label="關卡地圖">
      <div className="level-map-header">
        <div>
          <p className="eyebrow">進入關卡地圖</p>
          <h2>
            第 {cycle.cycleNo} 關：{chapter.mapNode}
          </h2>
          <p>
            {dateRange} · {cycle.targetYear} 年 · {waveLabel} · {subjectLabel} · {getModeLabel(cycle.mode)}
          </p>
        </div>
        <span className="boss-chip">
          {selectedWave ? `第 ${selectedWave.waveNo} 波` : '本波'}：{subjectLabel}小王
        </span>
      </div>
      <div className="level-map-stage">
        <ForwardRunView
          chapter={chapter}
          hero={hero}
          loadout={loadout}
          motionEnabled={motionEnabled}
          selectedSubject={selectedSubject}
          selectedWave={selectedWave}
        />
        <div className="level-map-brief">
          <strong>{chapter.title}</strong>
          <p>{chapter.objective}</p>
          <p>
            本關共有 7 波：國文、英閱、英聽、數學、社會、自然、寫作。現在是 {waveLabel}，完成
            {subjectLabel}並訂正即可拿金幣選裝備。
          </p>
        </div>
      </div>
    </section>
  )
}

function ForwardRunView({
  chapter,
  hero,
  loadout,
  motionEnabled,
  selectedSubject,
  selectedWave,
}: {
  chapter: ActiveStoryChapter
  hero: HeroState
  loadout: Partial<Record<'weapon' | 'armor' | 'trinket', EquipmentItem>>
  motionEnabled: boolean
  selectedSubject: ExamSubject
  selectedWave: SubjectWave | undefined
}) {
  const armorColor = loadout.armor?.color ?? '#16a34a'
  const weaponColor = loadout.weapon?.color ?? '#90e0ef'
  const trinketColor = loadout.trinket?.color ?? '#ffd166'
  const subjectLabel = RESOURCE_LABELS[selectedSubject]

  return (
    <div className={`runner-view ${motionEnabled ? 'motion-on' : 'motion-off'}`} aria-label="第一人稱前進闖關畫面">
      <div className="runner-hud">
        <span>{selectedWave ? `第 ${selectedWave.waveNo} 波` : '本波'}</span>
        <strong>
          {subjectLabel}小王：{chapter.monster.name}
        </strong>
        <span>1:15</span>
      </div>
      <div className="runner-skyline" aria-hidden="true">
        <span className="runner-cloud cloud-a" />
        <span className="runner-cloud cloud-b" />
        <span className="runner-tree tree-a" />
        <span className="runner-tree tree-b" />
      </div>
      <div className="runner-road" aria-hidden="true">
        <span className="runner-road-lines" />
        <span className="runner-lane left" />
        <span className="runner-lane right" />
      </div>
      <div className="runner-boss-gate">
        <span className="runner-boss-label">小王</span>
        <BlockyRunnerMonster color={chapter.monster.role === 'final' ? '#ef4444' : '#f97316'} accent="#ffd166" />
      </div>
      <div className="runner-creep creep-a">
        <BlockyRunnerMonster color="#0ea5e9" accent="#bfdbfe" />
      </div>
      <div className="runner-creep creep-b">
        <BlockyRunnerMonster color="#22c55e" accent="#bbf7d0" />
      </div>
      <div className="runner-creep creep-c">
        <BlockyRunnerMonster color="#8b5cf6" accent="#ddd6fe" />
      </div>
      <BlockyRunnerAvatar className="squadmate squad-left" bodyColor="#0ea5e9" />
      <BlockyRunnerAvatar className="squadmate squad-right" bodyColor="#f97316" />
      <div className="camera-hands" aria-label={`玩家視角：${hero.name}`}>
        <span className="camera-arm left" />
        <span className="camera-arm right" />
        <span className="camera-weapon" style={{ backgroundColor: weaponColor }} />
        <span className="camera-armor" style={{ backgroundColor: armorColor }} />
        {loadout.trinket && <span className="camera-trinket" style={{ backgroundColor: trinketColor }} />}
      </div>
    </div>
  )
}

function BlockyRunnerAvatar({ className, bodyColor }: { className: string; bodyColor: string }) {
  return (
    <div className={`runner-avatar ${className}`} aria-hidden="true">
      <span className="runner-avatar-head" />
      <span className="runner-avatar-body" style={{ backgroundColor: bodyColor }} />
      <span className="runner-avatar-arm left" />
      <span className="runner-avatar-arm right" />
      <span className="runner-avatar-leg left" />
      <span className="runner-avatar-leg right" />
    </div>
  )
}

function BlockyRunnerMonster({ color, accent }: { color: string; accent: string }) {
  return (
    <div className="runner-monster" aria-hidden="true" style={{ backgroundColor: color }}>
      <span className="runner-monster-horn left" style={{ backgroundColor: accent }} />
      <span className="runner-monster-horn right" style={{ backgroundColor: accent }} />
      <span className="runner-monster-eye left" />
      <span className="runner-monster-eye right" />
      <span className="runner-monster-mouth" style={{ backgroundColor: accent }} />
    </div>
  )
}

function RewardChoicePanel({
  coins,
  choices,
  onChooseReward,
}: {
  coins: number
  choices: EquipmentItem[]
  onChooseReward: (reward: EquipmentItem) => void
}) {
  return (
    <section className="reward-panel" aria-label="通關寶物">
      <div className="section-title">
        <Gift size={18} />
        <strong>分數商店：本次得到 {coins} 金幣</strong>
      </div>
      <div className="reward-grid">
        {choices.map((choice) => {
          const affordable = canAffordReward(choice, coins)
          return (
            <button
              type="button"
              key={choice.id}
              className={`reward-card ${affordable ? 'affordable' : 'locked'}`}
              onClick={() => onChooseReward(choice)}
              disabled={!affordable}
            >
              <span className={`reward-icon ${choice.slot}`} style={{ backgroundColor: choice.color }}>
                <Gem size={22} />
              </span>
              <strong>{choice.name}</strong>
              <small>
                {getSlotLabel(choice.slot)} · {choice.cost} 金幣
              </small>
              <p>{affordable ? choice.bonus : `還差 ${choice.cost - coins} 金幣，分數提高後可購買。`}</p>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function ResourceList({
  resources,
  selectedSubject,
}: {
  resources: Array<{ label: string; url: string; subject: ExamSubject }>
  selectedSubject: ExamSubject
}) {
  return (
    <section className="resource-box">
      <div className="section-title">
        <FileText size={18} />
        <strong>{RESOURCE_LABELS[selectedSubject]}資源</strong>
      </div>
      <div className="resource-list">
        {resources.slice(0, 6).map((resource) => (
          <a key={`${resource.label}-${resource.url}`} href={resource.url} target="_blank" rel="noreferrer">
            <span>{resource.label}</span>
            <ExternalLink size={15} />
          </a>
        ))}
      </div>
    </section>
  )
}

function CycleTimeline({
  cycles,
  currentCycle,
  activeCycleNo,
  onEnterLevel,
}: {
  cycles: CampaignCycle[]
  currentCycle: CampaignCycle
  activeCycleNo: number
  onEnterLevel: (cycle: CampaignCycle) => void
}) {
  return (
    <section className="panel timeline-panel">
      <div className="section-title">
        <CalendarDays size={18} />
        <strong>兩週戰役節奏</strong>
      </div>
      <div className="timeline">
        {cycles.map((cycle) => (
          <button
            type="button"
            key={cycle.cycleNo}
            className={`timeline-item ${cycle.cycleNo === currentCycle.cycleNo ? 'current' : ''} ${
              cycle.cycleNo === activeCycleNo ? 'selected' : ''
            }`}
            onClick={() => onEnterLevel(cycle)}
            title={`進入第 ${cycle.cycleNo} 關`}
          >
            <span>{cycle.cycleNo}</span>
            <strong>{cycle.targetYear}</strong>
            <small>{getModeShortLabel(cycle.mode)}</small>
            <em>{formatCycleDateRange(cycle)}</em>
          </button>
        ))}
      </div>
    </section>
  )
}

function AttemptLog({ attempts }: { attempts: StudyAttempt[] }) {
  const recent = attempts.slice(-6).reverse()

  return (
    <section className="panel">
      <div className="section-title">
        <BookOpen size={18} />
        <strong>最近攻擊紀錄</strong>
      </div>
      <div className="attempt-log">
        {recent.length === 0 ? (
          <p className="muted">完成一份題本後，在右側輸入分數，Boss 血量就會下降。</p>
        ) : (
          recent.map((attempt) => (
            <div key={attempt.id} className="attempt-row">
              <div>
                <strong>
                  {attempt.year} {RESOURCE_LABELS[attempt.subject]}
                </strong>
                <span>
                  第 {attempt.attemptNo} 刷 · {attempt.score}/{attempt.maxScore}
                  {attempt.standardMinutes ? ` · ${attempt.minutes}/${attempt.standardMinutes} 分` : ''}
                </span>
              </div>
              <small>
                {attempt.withinTime === false ? '超時' : attempt.corrected ? '已訂正' : '待訂正'}
              </small>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function TowerSummary({
  selectedSubject,
  tower,
  loadout,
}: {
  selectedSubject: ExamSubject
  tower: ReturnType<typeof deriveGameProgress>['towers'][number] | undefined
  loadout: Partial<Record<'weapon' | 'armor' | 'trinket', EquipmentItem>>
}) {
  return (
    <section className="panel tower-panel">
      <div className="section-title">
        <Trophy size={18} />
        <strong>{RESOURCE_LABELS[selectedSubject]}砲塔</strong>
      </div>
      <div className="tower-readout">
        <span>Lv.{tower?.level ?? 1}</span>
        <p>最佳命中率 {Math.round((tower?.bestScoreRate ?? 0) * 100)}%</p>
        <p>累積刷題 {tower?.attempts ?? 0} 次</p>
      </div>
      <div className="loadout-list">
        {(['weapon', 'armor', 'trinket'] as const).map((slot) => (
          <div key={slot} className="loadout-row">
            <span>{getSlotLabel(slot)}</span>
            <strong>{loadout[slot]?.name ?? '尚未裝備'}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="metric">
      {icon}
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}

function getResources(exam: ExamYear, subject: ExamSubject) {
  const direct = exam.resources.filter((resource) => resource.subject === subject)
  const support = exam.resources.filter((resource) => ['answer', 'info', 'levels'].includes(resource.subject))
  return [...direct, ...support]
}

function getNextAttemptNo(attempts: StudyAttempt[], year: number, subject: ExamSubject): number {
  return attempts.filter((attempt) => attempt.year === year && attempt.subject === subject).length + 1
}

function getBestScore(attempts: StudyAttempt[], year: number, subject: ExamSubject): number {
  return attempts
    .filter((attempt) => attempt.year === year && attempt.subject === subject)
    .reduce((best, attempt) => Math.max(best, attempt.score), 0)
}

function getModeLabel(mode: CampaignCycle['mode']): string {
  if (mode === 'first-pass') return '第一刷'
  if (mode === 'second-pass') return '第二刷'
  if (mode === 'third-pass') return '第三刷'
  if (mode === 'weak-review') return '弱點重刷'
  return '最終 Boss'
}

function getModeShortLabel(mode: CampaignCycle['mode']): string {
  if (mode === 'first-pass') return '一刷'
  if (mode === 'second-pass') return '二刷'
  if (mode === 'third-pass') return '三刷'
  if (mode === 'weak-review') return '補強'
  return 'Boss'
}

function getEventLabel(event: 'bossDamage' | 'towerUpgrade' | 'yearCleared'): string {
  if (event === 'towerUpgrade') return '砲塔升級'
  if (event === 'yearCleared') return '年度突破'
  return 'Boss 扣血'
}

function getSlotLabel(slot: EquipmentItem['slot']): string {
  if (slot === 'weapon') return '武器'
  if (slot === 'armor') return '護甲'
  return '寶物'
}

function loadAttempts(): StudyAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StudyAttempt[]) : []
  } catch {
    return []
  }
}

function loadEquipment(): EquipmentItem[] {
  try {
    const raw = localStorage.getItem(EQUIPMENT_KEY)
    return raw ? (JSON.parse(raw) as EquipmentItem[]) : []
  } catch {
    return []
  }
}

function loadMotionPreference(): boolean {
  try {
    const raw = localStorage.getItem(MOTION_KEY)
    if (!raw) return true
    return Boolean(JSON.parse(raw).motionEnabled)
  } catch {
    return true
  }
}

function createId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default App
