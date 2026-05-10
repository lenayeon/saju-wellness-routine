export type GoalCategory =
  | 'wealth'
  | 'love'
  | 'health'
  | 'career'
  | 'study'
  | 'self'

export interface Profile {
  user_id: string
  nickname: string
  birthdate: string
  birthtime: BirthTime
  goals: GoalCategory[]
  goal_text?: string
  saju_summary?: SajuSummary
  created_at: string
  updated_at: string
}

export type BirthTime =
  | '자시' | '축시' | '인시' | '묘시' | '진시' | '사시'
  | '오시' | '미시' | '신시' | '유시' | '술시' | '해시'
  | '모름'

export interface SajuSummary {
  eight_chars: string
  day_master: string
  missing_elements: string[]
  personality_key: string
}

export interface RoutineSlot {
  title: string
  action: string
  reason: string
  duration?: string
}

export interface DailyRoutines {
  morning: RoutineSlot
  afternoon: RoutineSlot
  evening: RoutineSlot
  goal_action: RoutineSlot
  mantra: string
  missing_element: string
  saju_one_line: string
}

export interface DailyRoutineRow {
  id: string
  user_id: string
  date: string
  routines: DailyRoutines
  created_at: string
}

export type SlotType = 'morning' | 'afternoon' | 'evening' | 'goal_action'

export interface CheckRecord {
  id: string
  user_id: string
  date: string
  slot: SlotType
  checked: boolean
  checked_at: string
}

export interface ApiResponse<T> {
  data?: T
  error?: string
}

export interface DashboardData {
  profile: Profile
  routine: DailyRoutineRow
  checks: Record<SlotType, boolean>
  streak: number
  completedToday: number
}