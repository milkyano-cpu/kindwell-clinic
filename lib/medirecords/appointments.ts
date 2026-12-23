import { mrClient } from './client'
import type { MRAppointment, MRAppointmentCreate, MRDeleteResponse, MRPage } from './types'

const PRACTICE_ID = process.env.MEDIRECORDS_PRACTICE_ID!

export async function getAppointments(opts: {
  appointmentDateRangeStart: string
  appointmentDateRangeEnd: string
  providerId?: string
  appointmentTypeId?: string
  appointmentStatus?: number
}): Promise<MRAppointment[]> {
  const params = new URLSearchParams({
    appointmentDateRangeStart: opts.appointmentDateRangeStart,
    appointmentDateRangeEnd: opts.appointmentDateRangeEnd,
    size: '200',
  })
  if (opts.providerId) params.set('providerId', opts.providerId)
  if (opts.appointmentTypeId) params.set('appointmentTypeId', opts.appointmentTypeId)
  if (opts.appointmentStatus !== undefined) params.set('appointmentStatus', String(opts.appointmentStatus))

  const res = await mrClient.get<MRPage<MRAppointment>>(
    `/v1/practices/${PRACTICE_ID}/appointments?${params}`,
  )
  return res.data ?? []
}

export async function createAppointment(data: MRAppointmentCreate): Promise<MRAppointment> {
  return mrClient.post<MRAppointment>(`/v1/practices/${PRACTICE_ID}/appointments`, data)
}

export async function getAppointmentById(appointmentId: string): Promise<MRAppointment> {
  return mrClient.get<MRAppointment>(
    `/v1/practices/${PRACTICE_ID}/appointments/${appointmentId}`,
  )
}

export async function updateAppointment(
  appointmentId: string,
  data: Partial<MRAppointmentCreate>,
): Promise<MRAppointment> {
  return mrClient.put<MRAppointment>(
    `/v1/practices/${PRACTICE_ID}/appointments/${appointmentId}`,
    data,
  )
}

export async function deleteAppointment(appointmentId: string): Promise<MRDeleteResponse> {
  return mrClient.delete<MRDeleteResponse>(
    `/v1/practices/${PRACTICE_ID}/appointments/${appointmentId}`,
  )
}

// On 10 Dec 2026 Kindwell renamed two old Alternative Medicine types in MediRecords (15 min telehealth initial, and
// transfer from another clinic) to smoking cessation telehealth. Earlier visits keep the same type ID but were Alternative Medicine.
const SMOKING_TELEHEALTH_FROM = '2026-12-11'

function completedVisitCounts(appt: MRAppointment, service: 'alternative-medicine' | 'smoking-cessation'): boolean {
  const info = appointmentTypeInfo(appt.appointmentTypeId)
  if (info?.service === 'smoking-cessation' && info.mode === 'telehealth' && appt.scheduleTime < SMOKING_TELEHEALTH_FROM) {
    return service === 'alternative-medicine' && info.type === 'initial' // a transfer never counted as a completed visit
  }
  return info?.service === service
}

export async function hasCompletedAppointment(
  patientId: string,
  service: 'alternative-medicine' | 'smoking-cessation',
): Promise<boolean> {
  const res = await mrClient.get<MRPage<MRAppointment>>(
    `/v1/practices/${PRACTICE_ID}/appointments?patientId=${encodeURIComponent(patientId)}&appointmentStatus=7&size=200`,
  )
  return (res.data ?? []).some(appt => completedVisitCounts(appt, service))
}

export interface AppointmentTypeInfo {
  service: 'alternative-medicine' | 'smoking-cessation'
  type: 'initial' | 'follow-up'
  mode: 'telehealth' | 'face-to-face'
  durationMinutes?: number
}

// Reverse of the booking route's appointment type lookup, so payment trusts what was booked, not the request body
const APPT_TYPE_INFO: Record<string, AppointmentTypeInfo> = {
  MEDIRECORDS_APPT_TYPE_ALT_MED_TH_10: { service: 'alternative-medicine', type: 'initial', mode: 'telehealth', durationMinutes: 10 },
  MEDIRECORDS_APPT_TYPE_ALT_MED_TH_15: { service: 'alternative-medicine', type: 'initial', mode: 'telehealth', durationMinutes: 15 },
  MEDIRECORDS_APPT_TYPE_ALT_MED_TH_20: { service: 'alternative-medicine', type: 'initial', mode: 'telehealth', durationMinutes: 20 },
  MEDIRECORDS_APPT_TYPE_ALT_MED_F2F: { service: 'alternative-medicine', type: 'initial', mode: 'face-to-face' },
  MEDIRECORDS_APPT_TYPE_SMK_CES_TH: { service: 'smoking-cessation', type: 'initial', mode: 'telehealth' },
  MEDIRECORDS_APPT_TYPE_SMK_CES_TH_FU: { service: 'smoking-cessation', type: 'follow-up', mode: 'telehealth' },
  MEDIRECORDS_APPT_TYPE_SMK_CES_F2F: { service: 'smoking-cessation', type: 'initial', mode: 'face-to-face' },
  MEDIRECORDS_APPT_TYPE_ALT_MED_TH_FU: { service: 'alternative-medicine', type: 'follow-up', mode: 'telehealth' },
  MEDIRECORDS_APPT_TYPE_ALT_MED_F2F_FU: { service: 'alternative-medicine', type: 'follow-up', mode: 'face-to-face' },
  MEDIRECORDS_APPT_TYPE_SMK_CES_F2F_FU: { service: 'smoking-cessation', type: 'follow-up', mode: 'face-to-face' },
}

/** Configured appointment types for this service, mode and visit, standard length first (e.g. telehealth initial 20, 15, 10). */
export function appointmentTypeCandidates(
  service: AppointmentTypeInfo['service'],
  mode: AppointmentTypeInfo['mode'],
  type: AppointmentTypeInfo['type'],
): (AppointmentTypeInfo & { id: string })[] {
  return Object.entries(APPT_TYPE_INFO)
    .filter(([key, info]) => process.env[key] && info.service === service && info.mode === mode && info.type === type)
    .map(([key, info]) => ({ ...info, id: process.env[key]! }))
    .sort((a, b) => (b.durationMinutes ?? 0) - (a.durationMinutes ?? 0))
}

export function appointmentTypeInfo(appointmentTypeId: string): AppointmentTypeInfo | null {
  const key = Object.keys(APPT_TYPE_INFO).find(k => process.env[k] === appointmentTypeId)
  return key ? APPT_TYPE_INFO[key] : null
}
