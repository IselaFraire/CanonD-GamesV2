import { describe, expect, it } from 'vitest'
import {
  calculateEndTime24,
  canCancelBooking,
  formatDateDMY,
  formatDateToISO,
  formatTime12,
  formatTime24,
  formatTimeSlotRange12,
  getCurrentWeekRange,
  getDefaultBookingDate,
  isDateInCurrentWeek,
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
  isTimeSlotWithinAdvanceBuffer,
  parseDMYToISO,
} from '../dateUtils'

describe('dateUtils', () => {
  describe('formatDateDMY', () => {
    it('retorna cadena vacía si la entrada es nula o vacía', () => {
      expect(formatDateDMY(null)).toBe('')
      expect(formatDateDMY(undefined)).toBe('')
      expect(formatDateDMY('')).toBe('')
    })

    it('mantiene el formato si ya es dd/mm/aaaa', () => {
      expect(formatDateDMY('09/11/2026')).toBe('09/11/2026')
    })

    it('convierte fechas YYYY-MM-DD e ISO con timestamp a dd/mm/aaaa', () => {
      expect(formatDateDMY('2026-11-09')).toBe('09/11/2026')
      expect(formatDateDMY('2026-03-05T14:30:00.000Z')).toBe('05/03/2026')
    })
  })

  describe('parseDMYToISO', () => {
    it('retorna cadena vacía ante entradas vacías o inválidas', () => {
      expect(parseDMYToISO(null)).toBe('')
      expect(parseDMYToISO('invalido')).toBe('')
    })

    it('conserva fechas que ya están en YYYY-MM-DD', () => {
      expect(parseDMYToISO('2026-11-09')).toBe('2026-11-09')
    })

    it('convierte dd/mm/aaaa y variantes con guiones o puntos a YYYY-MM-DD', () => {
      expect(parseDMYToISO('09/11/2026')).toBe('2026-11-09')
      expect(parseDMYToISO('5/3/2026')).toBe('2026-03-05')
      expect(parseDMYToISO('05.03.2026')).toBe('2026-03-05')
    })
  })

  describe('formatTime24 y formatTime12', () => {
    it('normaliza horas de 12h y 24h a HH:mm', () => {
      expect(formatTime24('')).toBe('')
      expect(formatTime24('2:30 PM')).toBe('14:30')
      expect(formatTime24('12:00 AM')).toBe('00:00')
      expect(formatTime24('12:30 p.m.')).toBe('12:30')
      expect(formatTime24('9:05')).toBe('09:05')
      expect(formatTime24('21:30')).toBe('21:30')
    })

    it('convierte formato 24h a formato legible de 12h', () => {
      expect(formatTime12('')).toBe('')
      expect(formatTime12('14:30')).toBe('2:30 PM')
      expect(formatTime12('00:00')).toBe('12:00 AM')
      expect(formatTime12('12:00')).toBe('12:00 PM')
      expect(formatTime12('09:15')).toBe('9:15 AM')
    })
  })

  describe('calculateEndTime24 y formatTimeSlotRange12', () => {
    it('calcula la hora de fin sumando minutos en formato 24h', () => {
      expect(calculateEndTime24('14:30', 30)).toBe('15:00')
      expect(calculateEndTime24('14:30', 90)).toBe('16:00')
      expect(calculateEndTime24('23:30', 60)).toBe('00:30')
    })

    it('genera rangos horarios en formato de 12 horas', () => {
      expect(formatTimeSlotRange12('14:30')).toBe('2:30 PM - 3:00 PM')
      expect(formatTimeSlotRange12('20:00', 120)).toBe('8:00 PM - 10:00 PM')
    })
  })

  describe('reglas de negocio semanales y cancelación', () => {
    // Miércoles 11 de noviembre de 2026 (Semana: Lun 09/11 al Dom 15/11)
    const wednesdayRef = new Date(2026, 10, 11, 12, 0, 0)

    it('obtiene lunes como inicio y domingo como fin de la semana actual', () => {
      const { startOfWeek, endOfWeek } = getCurrentWeekRange(wednesdayRef)
      expect(formatDateToISO(startOfWeek)).toBe('2026-11-09')
      expect(formatDateToISO(endOfWeek)).toBe('2026-11-15')

      // Si la referencia es domingo, sigue perteneciendo a la misma semana (Lun-Dom)
      const sundayRef = new Date(2026, 10, 15, 18, 0, 0)
      const sundayRange = getCurrentWeekRange(sundayRef)
      expect(formatDateToISO(sundayRange.startOfWeek)).toBe('2026-11-09')
      expect(formatDateToISO(sundayRange.endOfWeek)).toBe('2026-11-15')
    })

    it('permite reservar de hoy a sábado en la semana actual y rechaza pasados, domingos y semanas futuras', () => {
      expect(isDateWithinAllowedBookingWeek('2026-11-11', wednesdayRef)).toBe(true) // Hoy (miércoles)
      expect(isDateWithinAllowedBookingWeek('2026-11-14', wednesdayRef)).toBe(true) // Sábado actual
      expect(isDateWithinAllowedBookingWeek('2026-11-10', wednesdayRef)).toBe(false) // Martes pasado
      expect(isDateWithinAllowedBookingWeek('2026-11-15', wednesdayRef)).toBe(false) // Domingo inhabilitado
      expect(isDateWithinAllowedBookingWeek('2026-11-16', wednesdayRef)).toBe(false) // Lunes siguiente semana
    })

    it('calcula la fecha por defecto de reserva dentro de la semana hábil', () => {
      expect(getDefaultBookingDate(wednesdayRef)).toBe('2026-11-11')
    })

    it('valida pertenencia a la semana actual incluyendo días pasados', () => {
      expect(isDateInCurrentWeek('2026-11-09', wednesdayRef)).toBe(true)
      expect(isDateInCurrentWeek('2026-11-15', wednesdayRef)).toBe(true)
      expect(isDateInCurrentWeek('2026-11-16', wednesdayRef)).toBe(false)
    })

    it('permite cancelar únicamente hasta un día antes de la reserva', () => {
      expect(canCancelBooking('2026-11-12', wednesdayRef)).toBe(true) // Mañana -> permitido
      expect(canCancelBooking('2026-11-11', wednesdayRef)).toBe(false) // Mismo día -> bloqueado
      expect(canCancelBooking('2026-11-10', wednesdayRef)).toBe(false) // Pasado -> bloqueado
      expect(canCancelBooking('', wednesdayRef)).toBe(false)
    })

    it('deshabilita cada bloque al terminar su intervalo (ej. 21:30 cierra a las 22:00 / 10:00 PM)', () => {
      const at2159 = new Date(2026, 10, 30, 21, 59, 0) // 9:59 PM
      const at2200 = new Date(2026, 10, 30, 22, 0, 0) // 10:00 PM exactas
      const at2300 = new Date(2026, 10, 30, 23, 0, 0) // 11:00 PM

      // El último bloque 21:30 - 22:00 sigue activo a las 9:59 PM, pero expira a las 10:00 PM
      expect(isTimeSlotPast('2026-11-30', '21:30', 30, at2159)).toBe(false)
      expect(isTimeSlotPast('2026-11-30', '21:30', 30, at2200)).toBe(true)
      expect(isTimeSlotPast('2026-11-30', '21:30', 30, at2300)).toBe(true)

      // Día siguiente sigue disponible aunque hoy sean las 11:00 PM
      expect(isTimeSlotPast('2026-12-01', '14:30', 30, at2300)).toBe(false)
      // Día anterior siempre está vencido
      expect(isTimeSlotPast('2026-11-29', '21:30', 30, at2159)).toBe(true)
    })

    it('valida el colchón mínimo de 4 horas (240 min) respecto a la hora actual', () => {
      // Ejemplo 1: Si entra a las 10:00 AM (+4h = 2:00 PM), puede reservar a partir de las 2:00 PM / 2:30 PM
      const at1000 = new Date(2026, 10, 11, 10, 0, 45)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '13:30', 240, at1000)).toBe(true)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '14:00', 240, at1000)).toBe(false)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '14:30', 240, at1000)).toBe(false)

      // Minutos intermedios: a las 10:30 AM permite 2:30 PM; a las 10:31 AM o 10:40 AM exige 3:00 PM
      const at1030 = new Date(2026, 10, 11, 10, 30, 50)
      const at1040 = new Date(2026, 10, 11, 10, 40, 0)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '14:30', 240, at1030)).toBe(false)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '14:30', 240, at1040)).toBe(true)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '15:00', 240, at1040)).toBe(false)

      // Ejemplo 2: Si entra a la 1:00 PM (+4h = 5:00 PM), bloquea hasta 4:30 PM y permite desde las 5:00 PM
      const at1300 = new Date(2026, 10, 11, 13, 0, 0)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '16:30', 240, at1300)).toBe(true)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-11', '17:00', 240, at1300)).toBe(false)

      // Cruce de medianoche: a las 11:30 PM el día siguiente a las 2:30 PM cumple sobradamente las 4h
      const at2330 = new Date(2026, 10, 11, 23, 30, 0)
      expect(isTimeSlotWithinAdvanceBuffer('2026-11-12', '14:30', 240, at2330)).toBe(false)
    })
  })
})
