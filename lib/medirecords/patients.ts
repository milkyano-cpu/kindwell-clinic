import { mrClient } from './client'
import type { MRPatient, MRPatientCreate } from './types'

const IS_PROD = process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== '1'

export async function createPatient(data: MRPatientCreate): Promise<MRPatient> {
  const payload: MRPatientCreate = IS_PROD ? data : {
    ...data,
    firstName: data.firstName ? `_TEST_${data.firstName}` : null,
    lastName: `_TEST_${data.lastName}`,
  }
  return mrClient.post<MRPatient>('/v2/patients', payload)
}

export interface MRAddressCreate {
  addressType: number
  addressLine1: string
  addressLine2?: string | null
  addressLine3?: string | null
  cityCode: string
  postcode: string
  stateCode: string
  countryCode: string
}

export async function createPatientAddress(patientId: string, address: MRAddressCreate): Promise<void> {
  await mrClient.post(`/v1/patients/${patientId}/addresses`, address)
}

export interface MRRelationshipCreate {
  relationshipCode: number
  contactName: string
  contactMethod: number
  mobilePhone: string
  isEmergency: boolean
  isNOK: boolean
  isFamily: boolean
  isHeadOfFamily: boolean
}

export async function createPatientRelationship(patientId: string, relationship: MRRelationshipCreate): Promise<void> {
  await mrClient.post(`/v1/patients/${patientId}/relationships`, relationship)
}

// Medicare and IHI live on the patient's settings record, not on the patient itself
export interface MRPatientSettingsCreate {
  medicareNo?: string | null
  medicareIRN?: string | null
  ihiNo?: string | null
}

export async function createPatientSettings(patientId: string, settings: MRPatientSettingsCreate): Promise<void> {
  await mrClient.post(`/v1/patients/${patientId}/settings`, { patientId, ...settings })
}

export async function deletePatient(patientId: string): Promise<void> {
  await mrClient.delete(`/v1/patients/${patientId}`)
}

export function normalizeMobile(phone: string): string {
  return phone.replace(/\s/g, '')
}

export async function findPatientIdByEmail(email: string): Promise<string | null> {
  const results = await mrClient.get<{ id: string }[]>(
    `/v1/patients/exist?email=${encodeURIComponent(email)}`,
  )
  return results[0]?.id ?? null
}

export async function findPatientIdByMobile(mobile: string): Promise<string | null> {
  const normalized = normalizeMobile(mobile)
  const results = await mrClient.get<{ id: string }[]>(
    `/v1/patients/exist?mobileNumber=${encodeURIComponent(normalized)}`,
  )
  return results[0]?.id ?? null
}

/** First name for a greeting; null if MediRecords doesn't return one. */
export async function getPatientFirstName(patientId: string): Promise<string | null> {
  try {
    const p = await mrClient.get<{ firstName?: string | null }>(`/v1/patients/${patientId}`)
    // non-production patients carry a _TEST_ prefix (createPatient), never shown in a greeting
    return p.firstName?.replace(/^_TEST_/, '').trim() || null
  } catch {
    return null
  }
}
