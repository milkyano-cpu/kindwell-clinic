import { mrClient } from './client'
import { redis } from '@/lib/redis'

const PRACTICE_ID = process.env.MEDIRECORDS_PRACTICE_ID!

export interface MRRegularSession {
  id: string
  userId: string
  dayOfWeek: number // 1=Sun 2=Mon 3=Tue 4=Wed 5=Thu 6=Fri 7=Sat 8=Mon-Sat
  startTime: string // "HH:MM"
  endTime: string   // "HH:MM"
  startDate: string // "YYYY-MM-DD"
  excludedTypes?: { id: string }[] | null // appointment types this session doesn't take
  endDate: string   // "YYYY-MM-DD"
}

export async function getProviderRegularSessions(providerId: string): Promise<MRRegularSession[]> {
  const cacheKey = `sessions:v2:${PRACTICE_ID}:${providerId}`

  if (redis) {
    const cached = await redis.get<MRRegularSession[]>(cacheKey)
    if (cached) return cached
  }

  const res = await mrClient.get<{ data: MRRegularSession[] }>(
    `/v1/practices/${PRACTICE_ID}/regular-sessions?userId=${providerId}&size=100`,
  )
  const sessions = res.data ?? []

  // 5 minutes, so schedule edits the clinic makes in MediRecords show up soon
  if (redis && sessions.length > 0) {
    await redis.set(cacheKey, sessions, { ex: 300 })
  }

  return sessions
}

// A "Holiday" session: days the clinic marks a doctor, or the whole practice, as away in MediRecords.
// shortcut: field names follow regular sessions; none existed to check against on 24 Dec 2026, so confirm with the clinic's first entry
export interface MRHoliday {
  userId?: string | null // empty = the whole practice
  startDate?: string
  endDate?: string
  startTime?: string | null
  endTime?: string | null
}

export async function getHolidays(): Promise<MRHoliday[]> {
  const cacheKey = `holidays:${PRACTICE_ID}`

  if (redis) {
    const cached = await redis.get<MRHoliday[]>(cacheKey)
    if (cached) return cached
  }

  const res = await mrClient.get<{ data: MRHoliday[] }>(`/v1/practices/${PRACTICE_ID}/holiday-sessions?size=200`)
  const holidays = res.data ?? []
  if (redis) await redis.set(cacheKey, holidays, { ex: 300 })

  return holidays
}

// Returns true if the session covers the given date (YYYY-MM-DD)
export function sessionActiveOnDate(session: MRRegularSession, date: string): boolean {
  if (date < session.startDate || date > session.endDate) return false
  // Use noon to avoid DST edge cases
  const jsDay = new Date(`${date}T12:00:00`).getDay() // 0=Sun..6=Sat
  const mrDay = jsDay + 1 // align to MediRecords: 1=Sun..7=Sat
  if (session.dayOfWeek === 8) return jsDay >= 1 && jsDay <= 6 // Mon-Sat
  return session.dayOfWeek === mrDay
}
