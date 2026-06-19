export type Mood = 'frustrated' | 'neutral' | 'happy' | 'fired_up'
export type Plan = 'free' | 'pro'

export interface DailyLog {
  id: string
  userId: string
  projectName: string
  date: string
  description: string
  duration: number
  mood: Mood
  learnings: string
  createdAt: string
}

export interface DailyLogInput {
  projectName: string
  date: string
  description: string
  duration: number
  mood: Mood
  learnings?: string
}

export interface WeeklySummary {
  id: string
  userId: string
  weekStart: string
  totalDuration: number
  projectBreakdown: Record<string, number>
  aiXPost: string
  aiInsights: string[]
  createdAt: string
}

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  plan: Plan
  createdAt: string
}

export const MOODS: { val: Mood; emoji: string; label: string }[] = [
  { val: 'frustrated', emoji: '😤', label: '詰まった' },
  { val: 'neutral',    emoji: '😐', label: '普通' },
  { val: 'happy',      emoji: '😊', label: '良かった' },
  { val: 'fired_up',   emoji: '🔥', label: '最高' },
]
