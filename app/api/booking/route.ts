import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { createPatient, createPatientAddress, createPatientRelationship, createPatientSettings, findPatientIdByEmail, findPatientIdByMobile, normalizeMobile, deletePatient } from '@/lib/medirecords/patients'
import { MediRecordsError } from '@/lib/medirecords/client'
import { createAppointment, hasCompletedAppointment } from '@/lib/medirecords/appointments'
import { isSlotTaken } from '@/lib/medirecords/availability'
import { getFeeSchedule } from '@/lib/stripe/fee'
import { logger } from '@/lib/logger'
import { redis } from '@/lib/redis'
import { getIntakeSubmission, submissionLink } from '@/lib/jotform'
import { providerOffersMode } from '@/lib/medirecords/providers'
import { intakeFormFor } from '@/lib/booking/intake-config'

const IDEMPOTENCY_TTL = 1800 // 30 min — matches slot lock window (Stripe checkout minimum expiry)

const PRACTICE_ID = process.env.MEDIRECORDS_PRACTICE_ID!

// GET /v1/code-system/title-code
const TITLE_CODES: Record<string, number> = {
  Mr: 315890000,
  Mrs: 315890001,
  Ms: 315890002,
  Miss: 315890003,
  Dr: 315890004,
  Prof: 315890005,
  Mx: 315890012,
}


function resolveAppointmentTypeId(
  mode: 'telehealth' | 'face-to-face',
  appointmentType: 'initial' | 'follow-up',
  service: 'alternative-medicine' | 'smoking-cessation',
  duration?: number,
): string {
  let key: string

  if (appointmentType === 'follow-up') {
    const modeKey = mode === 'telehealth' ? 'TH' : 'F2F'
    const svcKey = service === 'alternative-medicine' ? 'ALT_MED' : 'SMK_CES'
    key = `MEDIRECORDS_APPT_TYPE_${svcKey}_${modeKey}_FU`
  } else {
    // initial
    if (mode === 'telehealth' && service === 'alternative-medicine') {
      // Variable duration: 10, 15, or 20 min
      const min = duration ?? 20
      key = `MEDIRECORDS_APPT_TYPE_ALT_MED_TH_${min}`
    } else if (mode === 'face-to-face' && service === 'alternative-medicine') {
      key = 'MEDIRECORDS_APPT_TYPE_ALT_MED_F2F'
    } else {
      // smoking-cessation initial (only F2F offered)
      key = 'MEDIRECORDS_APPT_TYPE_SMK_CES_F2F'
    }
  }

  const val = process.env[key]
  if (!val) throw new Error(`Missing env: ${key}`)
  return val
}

const schema = z.object({
  scheduleTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Format: YYYY-MM-DDTHH:mm'),
  consultationMode: z.enum(['telehealth', 'face-to-face']),
  appointmentType: z.enum(['initial', 'follow-up']),
  serviceCategory: z.enum(['alternative-medicine', 'smoking-cessation']),
  duration: z.number().int().optional(),
  providerId: z.string().uuid().optional(),
  notes: z.string().optional(),
  intakeRef: z.string().uuid().optional(),
  // Follow-up patients (already in MediRecords) only need email — all other fields optional
  patient: z.object({
    email: z.string().email().max(100).optional().or(z.literal('')),
    title: z.string().min(1).optional(),
    firstName: z.string().min(1).nullable().optional(),
    lastName: z.string().min(1).max(40).optional(),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    gender: z.number().int().min(1).max(3).optional(),
    mobilePhone: z.string().regex(/^04\d{8}$/).optional(),
    address1: z.string().min(1).max(50).optional(),
    suburb: z.string().min(1).max(60).optional(),
    state: z.string().min(1).optional(),
    postcode: z.string().regex(/^\d{4}$/).optional(),
    emergencyContactName: z.string().min(1).optional(),
    emergencyContactPhone: z.string().min(1).optional(),
    emergencyRelationshipCode: z.number().int().min(1).optional(),
    medicareNumber: z.string().regex(/^\d{11}$/).optional(),
    ihiNumber: z.string().regex(/^\d{16}$/).optional(),
  }),
})

// Age on today's date in the clinic's timezone (the server may run on UTC)
function ageOn(dob: string): number {
  const [y, m, d] = dob.split('-').map(Number)
  const [ty, tm, td] = new Date()
    .toLocaleDateString('en-CA', { timeZone: process.env.PRACTICE_TIMEZONE ?? 'Australia/Melbourne' })
    .split('-').map(Number)
  let age = ty - y
  if (tm < m || (tm === m && td < d)) age--
  return age
}

export const POST = withACL(
  async (req, body: z.infer<typeof schema>) => {
    const idempKey = req.headers.get('Idempotency-Key')

    if (idempKey && redis) {
      const cached = await redis.get<object>(`idempotency:booking:${idempKey}`)
      if (cached) return NextResponse.json(cached, { status: 201 })
    }

    if (body.patient.dob && ageOn(body.patient.dob) < 18) {
      return NextResponse.json(
        { error: 'You must be 18 or older to book.', type: 'under_age' },
        { status: 422 },
      )
    }

    if (body.providerId && !providerOffersMode(body.providerId, body.consultationMode)) {
      return NextResponse.json(
        { error: 'This doctor only consults by telehealth. Please pick another doctor.', type: 'provider_mode' },
        { status: 422 },
      )
    }

    const fee = getFeeSchedule(body.consultationMode, body.appointmentType, body.serviceCategory, body.duration)
    const appointmentTypeId = resolveAppointmentTypeId(body.consultationMode, body.appointmentType, body.serviceCategory, body.duration)

    const taken = await isSlotTaken({
      scheduleTime: body.scheduleTime,
      providerId: body.providerId,
    })
    if (taken) {
      return NextResponse.json(
        { error: 'This slot has just been booked. Please pick another time.', type: 'slot_taken' },
        { status: 409 },
      )
    }

    const existingPatientId =
      (body.patient.mobilePhone
        ? await findPatientIdByMobile(body.patient.mobilePhone).catch(() => null)
        : null) ??
      (body.patient.email
        ? await findPatientIdByEmail(body.patient.email).catch(() => null)
        : null)

    const isReturning = existingPatientId
      ? await hasCompletedAppointment(existingPatientId, body.serviceCategory).catch(() => false)
      : false
    const expectedVisitType = isReturning ? 'follow-up' : 'initial'
    if (body.appointmentType !== expectedVisitType) {
      return NextResponse.json(
        {
          error: isReturning
            ? 'You have a previous completed visit. Please book as a follow-up.'
            : 'No previous completed visits found. Please book as an initial consultation.',
          type: 'visit_type_mismatch',
          expectedVisitType,
        },
        { status: 422 },
      )
    }

    // Same rule as /api/payment, checked before anything is written to MediRecords
    const intakeSubmissionId = body.intakeRef ? await getIntakeSubmission(body.intakeRef) : null
    if (body.appointmentType === 'initial' && intakeFormFor(body.serviceCategory) && !intakeSubmissionId) {
      return NextResponse.json(
        { error: 'Please complete the intake form before booking.', type: 'intake_required' },
        { status: 403 },
      )
    }

    let patientId: string
    let identifierFallback: string | null = null

    if (existingPatientId) {
      patientId = existingPatientId
    } else {
      const p = body.patient
      if (!p.title || !p.lastName || !p.dob || p.gender == null ||
          !p.address1 || !p.suburb || !p.state || !p.postcode ||
          !p.emergencyContactName || !p.emergencyContactPhone || !p.emergencyRelationshipCode) {
        return NextResponse.json({ error: 'Patient details required for new patients.' }, { status: 400 })
      }
      const created = await createPatient({
        defaultPracticeId: PRACTICE_ID,
        usualDoctorId: body.providerId ?? null,
        titleCode: TITLE_CODES[p.title],
        firstName: p.firstName ?? null,
        lastName: p.lastName,
        gender: p.gender,
        dob: p.dob,
        patientStatusCode: 1,
        email: p.email || null,
        mobilePhone: p.mobilePhone ? normalizeMobile(p.mobilePhone) : null,
        contactMethod: 1,
      })
      patientId = created.id

      try {
        await createPatientAddress(patientId, {
          addressType: 1,
          addressLine1: p.address1,
          cityCode: p.suburb,
          postcode: p.postcode,
          stateCode: p.state,
          countryCode: 'AU',
        })
      } catch (err) {
        // Rollback: delete the just-created patient so there's no orphaned record
        await deletePatient(patientId).catch(() => null)

        if (err instanceof MediRecordsError) {
          const mrBody = err.body as { errors?: { parameter: string; message: string }[] }
          const addrErr = mrBody?.errors?.find((e) =>
            ['cityCode', 'stateCode', 'postcode'].includes(e.parameter)
          )
          if (addrErr) {
            return NextResponse.json(
              { error: addrErr.message, type: 'address_validation' },
              { status: 422 },
            )
          }
        }
        throw err
      }

      await createPatientRelationship(patientId, {
        relationshipCode: p.emergencyRelationshipCode,
        contactName: p.emergencyContactName,
        contactMethod: 3,
        mobilePhone: p.emergencyContactPhone,
        isEmergency: true,
        isNOK: true,
        isFamily: false,
        isHeadOfFamily: false,
      })
    }

    // Runs for existing patients too: a patient whose earlier checkout expired is "existing" but still initial
    const { medicareNumber, ihiNumber } = body.patient
    if (medicareNumber || ihiNumber) {
      try {
        await createPatientSettings(patientId, {
          medicareNo: medicareNumber?.slice(0, 10) ?? null,
          medicareIRN: medicareNumber?.slice(10) ?? null,
          ihiNo: ihiNumber ?? null,
        })
      } catch {
        // Don't lose the slot over this: hand the numbers to the clinic in the appointment notes instead
        identifierFallback = [
          medicareNumber && `Medicare (incl. IRN): ${medicareNumber}`,
          ihiNumber && `IHI: ${ihiNumber}`,
        ].filter(Boolean).join('\n')
        await logger.log({ event: 'booking.patient_settings_failed' })
      }
    }

    const notes = [body.notes, intakeSubmissionId && `Intake form: ${submissionLink(intakeSubmissionId)}`, identifierFallback]
      .filter(Boolean).join('\n') || null

    const appointment = await createAppointment({
      patientId,
      appointmentTypeId,
      scheduleTime: body.scheduleTime,
      appointmentStatus: 2,
      appointmentIntervalCode: fee.intervalCode,
      providerId: body.providerId ?? null,
      notes,
      allowDoubleBookingForPatient: false,
      allowDoubleBookingForProvider: false,
      emailReminder: true,
      reminderMethod: 1,
      reminderType: 7,
    })

    await logger.log({
      event: 'booking.slot_locked',
      appointmentId: appointment.id,
      scheduleTime: body.scheduleTime,
      consultationMode: body.consultationMode,
      serviceCategory: body.serviceCategory,
    })

    // Track slot lock so cron only deletes appointments created by this app
    if (redis) {
      await redis.zadd('slot-locks', { score: Date.now(), member: appointment.id })
    }

    // Return only what the client needs — no PII
    const result = {
      appointmentId: appointment.id,
      patientId,
      scheduleTime: appointment.scheduleTime,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }

    if (idempKey && redis) {
      await redis.set(`idempotency:booking:${idempKey}`, result, { ex: IDEMPOTENCY_TTL })
    }

    return NextResponse.json(result, { status: 201 })
  },
  {
    schema,
    rateLimit: 'booking',
  },
)
