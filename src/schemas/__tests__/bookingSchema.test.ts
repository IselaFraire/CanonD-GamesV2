import { describe, expect, it } from 'vitest'
import { bookingFormSchema, cancelLookupSchema } from '../bookingSchema'

describe('bookingSchema', () => {
  const baseValidBooking = {
    nickname: 'PlayerOne',
    phone: '4921181610',
    email: '',
    cancellationPin: '1234',
    sessionType: 'Entrenamiento' as const,
    allowVersus: false,
    partnerName: '',
    streamFacebookLive: false,
  }

  describe('bookingFormSchema', () => {
    it('acepta una reserva estándar de entrenamiento individual', () => {
      const result = bookingFormSchema.safeParse(baseValidBooking)
      expect(result.success).toBe(true)
    })

    it('valida formato estricto de teléfono (10 dígitos) y PIN (4 dígitos)', () => {
      expect(
        bookingFormSchema.safeParse({ ...baseValidBooking, phone: '12345' })
          .success,
      ).toBe(false)
      expect(
        bookingFormSchema.safeParse({
          ...baseValidBooking,
          cancellationPin: '12ab',
        }).success,
      ).toBe(false)
    })

    it('exige partnerName cuando sessionType es "Online match"', () => {
      const missingRival = bookingFormSchema.safeParse({
        ...baseValidBooking,
        sessionType: 'Online match',
        partnerName: '',
      })
      expect(missingRival.success).toBe(false)

      const withRival = bookingFormSchema.safeParse({
        ...baseValidBooking,
        sessionType: 'Online match',
        partnerName: 'Rival_MX',
      })
      expect(withRival.success).toBe(true)
    })

    it('exige partnerName cuando allowVersus está activo en sesión normal', () => {
      const missingPartner = bookingFormSchema.safeParse({
        ...baseValidBooking,
        sessionType: 'Entrenamiento',
        allowVersus: true,
        partnerName: '',
      })
      expect(missingPartner.success).toBe(false)

      const withPartner = bookingFormSchema.safeParse({
        ...baseValidBooking,
        sessionType: 'Entrenamiento',
        allowVersus: true,
        partnerName: 'PlayerTwo',
      })
      expect(withPartner.success).toBe(true)
    })
  })

  describe('cancelLookupSchema', () => {
    it('valida búsqueda de reservas por teléfono de 10 dígitos y PIN de 4 dígitos', () => {
      expect(
        cancelLookupSchema.safeParse({ phone: '4921181610', pin: '9876' })
          .success,
      ).toBe(true)
      expect(
        cancelLookupSchema.safeParse({ phone: '492118', pin: '98' }).success,
      ).toBe(false)
    })
  })
})
