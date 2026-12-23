import { getAppointmentTypes } from './appointment-types'
import { appointmentTypeCandidates } from './appointments'
import { getProviderRegularSessions } from './sessions'
import { getFeeSchedule, type AppointmentType, type ConsultationMode, type ServiceCategory } from '@/lib/stripe/fee'

export interface BookingType {
  appointmentTypeId: string
  durationMinutes: number // slot length, from the MediRecords appointment type
  priceDurationMinutes?: number // picks the Stripe price where one service has several durations
}

// Appointment type durations as set in MediRecords ("20 minutes"); cached briefly so clinic edits show up soon
const TYPES_TTL = 5 * 60 * 1000
let typesCache: { at: number; minutes: Map<string, number> } | null = null

export async function typeMinutes(): Promise<Map<string, number>> {
  if (typesCache && Date.now() - typesCache.at < TYPES_TTL) return typesCache.minutes
  const minutes = new Map<string, number>()
  for (const t of await getAppointmentTypes()) {
    const m = parseInt(String(t.duration), 10)
    if (m > 0) minutes.set(t.id, m)
  }
  typesCache = { at: Date.now(), minutes }
  return minutes
}

/**
 * Which MediRecords appointment type this booking uses, and how long its slots are.
 * A doctor offers a type unless every one of their regular sessions excludes it, so the clinic controls
 * per-doctor durations and modes in MediRecords (e.g. exclude the 20-minute type to make a doctor 10-minute).
 * Returns null when the doctor offers none of the matching types (or has no sessions at all).
 */
export async function resolveBookingType(
  service: ServiceCategory,
  mode: ConsultationMode,
  type: AppointmentType,
  providerId?: string,
): Promise<BookingType | null> {
  let candidates = appointmentTypeCandidates(service, mode, type) // standard length first
  if (!candidates.length) return null

  if (providerId) {
    const sessions = await getProviderRegularSessions(providerId)
    if (!sessions.length) return null
    candidates = candidates.filter((c) => sessions.some((s) => !(s.excludedTypes ?? []).some((e) => e.id === c.id)))
    if (!candidates.length) return null
  }

  const pick = candidates[0]
  const fromMediRecords = (await typeMinutes().catch(() => new Map<string, number>())).get(pick.id)
  return {
    appointmentTypeId: pick.id,
    durationMinutes: fromMediRecords ?? pick.durationMinutes ?? getFeeSchedule(mode, type, service).durationMinutes,
    priceDurationMinutes: pick.durationMinutes,
  }
}
