import { getAppointments } from './appointments'
import { getHolidays, getProviderRegularSessions, sessionActiveOnDate, type MRHoliday, type MRRegularSession } from './sessions'
import { getProviders, providerOffersMode } from './providers'
import { typeMinutes } from './booking-types'
import { intervalMinutes, type ConsultationMode } from '@/lib/stripe/fee'

const PRACTICE_TIMEZONE = process.env.PRACTICE_TIMEZONE ?? 'Australia/Sydney'

// Returns "YYYY-MM-DDTHH:MM" in practice local time
function getPracticeNow(): string {
  return new Date()
    .toLocaleString('sv-SE', { timeZone: PRACTICE_TIMEZONE })
    .replace(' ', 'T')
    .slice(0, 16)
}

function generateSlotsFromSessions(date: string, durationMinutes: number, sessions: MRRegularSession[]): string[] {
  const active = sessions.filter(s => sessionActiveOnDate(s, date))
  if (active.length === 0) return []

  const slotSet = new Set<string>()
  for (const s of active) {
    const [startH, startM] = s.startTime.split(':').map(Number)
    const [endH, endM] = s.endTime.split(':').map(Number)
    let cur = startH * 60 + startM
    const end = endH * 60 + endM
    while (cur + durationMinutes <= end) {
      const h = Math.floor(cur / 60)
      const m = cur % 60
      slotSet.add(`${date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      cur += durationMinutes
    }
  }
  return Array.from(slotSet).sort()
}

type Booked = { start: string; end: string }[] // "YYYY-MM-DDTHH:MM", end not included

function addMinutes(time: string, minutes: number): string {
  const total = Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16)) + minutes
  return `${time.slice(0, 11)}${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`
}

// Consults run 10 or 20 minutes, so a booking can cover more than its own start time
async function toBooked(appointments: Awaited<ReturnType<typeof getAppointments>>): Promise<Booked> {
  const byType = await typeMinutes().catch(() => new Map<string, number>())
  return appointments
    .filter(a => a.appointmentStatus !== 8)
    .map(a => {
      const start = a.scheduleTime.slice(0, 16)
      const minutes = intervalMinutes(a.appointmentIntervalCode) ?? byType.get(a.appointmentTypeId) ?? 10
      return { start, end: addMinutes(start, minutes) }
    })
}

function overlapsBooking(booked: Booked, slot: string, durationMinutes: number): boolean {
  const end = addMinutes(slot, durationMinutes)
  return booked.some(b => slot < b.end && b.start < end)
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

// Days off count as one long booking. An entry without dates is skipped, so it can't take the whole calendar down.
function daysOff(holidays: MRHoliday[], doctorId: string): Booked {
  return holidays
    .filter(h => (!h.userId || h.userId === doctorId) && h.startDate && h.endDate)
    .map(h => {
      const until = h.endTime?.slice(0, 5)
      return {
        start: `${h.startDate!.slice(0, 10)}T${h.startTime?.slice(0, 5) || '00:00'}`,
        end: `${h.endDate!.slice(0, 10)}T${!until || until === '00:00' ? '24:00' : until}`,
      }
    })
}

interface SlotQuery {
  mode: ConsultationMode
  appointmentTypeId: string
  durationMinutes: number
  providerId?: string // none = "No preferred doctor": any doctor who takes this appointment type
}

type Calendar = { sessions: MRRegularSession[]; booked: Booked }

async function getCalendars(query: SlotQuery, from: string, to: string): Promise<Calendar[]> {
  const { providerId, mode, appointmentTypeId } = query
  const [appointments, holidays, doctorIds] = await Promise.all([
    getAppointments({ appointmentDateRangeStart: `${from}T00:00`, appointmentDateRangeEnd: `${to}T23:59`, providerId }),
    getHolidays(),
    providerId ? [providerId] : getProviders().then(all => all.map(p => p.id).filter(id => providerOffersMode(id, mode))),
  ])

  return Promise.all(doctorIds.map(async id => ({
    sessions: (await getProviderRegularSessions(id)).filter(s => !s.excludedTypes?.some(t => t.id === appointmentTypeId)),
    // A booking nobody is assigned to yet could still land on this doctor
    booked: [...await toBooked(appointments.filter(a => !a.providerId || a.providerId === id)), ...daysOff(holidays, id)],
  })))
}

function slotsOn(date: string, durationMinutes: number, calendars: Calendar[]): { time: string; available: boolean }[] {
  const now = getPracticeNow()
  const slots = new Map<string, boolean>()
  for (const { sessions, booked } of calendars) {
    for (const slot of generateSlotsFromSessions(date, durationMinutes, sessions)) {
      const free = slot > now && !overlapsBooking(booked, slot, durationMinutes)
      slots.set(slot, free || (slots.get(slot) ?? false))
    }
  }
  return Array.from(slots, ([time, available]) => ({ time, available })).sort((a, b) => (a.time < b.time ? -1 : 1))
}

export async function getAvailableSlots(opts: SlotQuery & { date: string }): Promise<{ time: string; available: boolean }[]> {
  return slotsOn(opts.date, opts.durationMinutes, await getCalendars(opts, opts.date, opts.date))
}

export async function isSlotTaken(opts: SlotQuery & { scheduleTime: string }): Promise<boolean> {
  const slots = await getAvailableSlots({ ...opts, date: opts.scheduleTime.slice(0, 10) })
  return !slots.some(s => s.time === opts.scheduleTime && s.available)
}

export async function getAvailableDatesForMonth(opts: SlotQuery & { year: number; month: number }): Promise<string[]> {
  const daysInMonth = new Date(opts.year, opts.month, 0).getDate()
  const dates = Array.from({ length: daysInMonth }, (_, i) => `${opts.year}-${pad2(opts.month)}-${pad2(i + 1)}`)
  const calendars = await getCalendars(opts, dates[0], dates[daysInMonth - 1])
  return dates.filter(date => slotsOn(date, opts.durationMinutes, calendars).some(s => s.available))
}
