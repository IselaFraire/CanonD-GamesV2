import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BookingSlot } from '../../types'
import { formatDateToISO } from '../../utils/dateUtils'
import { useAuthStore } from '../authStore'
import {
  GUEST_BOOKING_USER,
  getCurrentBookingUser,
  useBookingStore,
} from '../bookingStore'

describe('useBookingStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null, isAuthenticated: false, isAdmin: false })
    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-12-02',
      selectedDuration: 60,
      selectedSlots: ['15:00', '15:30'],
      lastConfirmedBooking: null,
      bookings: [],
      blockedSlots: [],
      isLoading: false,
      isInitialized: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('limpia los horarios seleccionados al cambiar máquina, fecha o duración', () => {
    useBookingStore.getState().setSelectedMachine('machine-2')
    expect(useBookingStore.getState().selectedMachine).toBe('machine-2')
    expect(useBookingStore.getState().selectedSlots).toEqual([])

    useBookingStore.getState().setSelectedSlots(['16:00', '16:30'])
    useBookingStore.getState().setSelectedDuration(90)
    expect(useBookingStore.getState().selectedDuration).toBe(90)
    expect(useBookingStore.getState().selectedSlots).toEqual([])
  })

  it('retorna GUEST_BOOKING_USER si no hay sesión iniciada', () => {
    expect(getCurrentBookingUser()).toEqual(GUEST_BOOKING_USER)
  })

  it('agrega y cancela reservaciones sincronizando con el estado global', async () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    const booking: BookingSlot = {
      id: 'store-b-1',
      machineId: 'machine-1',
      date: formatDateToISO(tomorrow),
      time: '18:00',
      durationMinutes: 60,
      bookedBy: { nickname: 'Tester', phone: '4921112233' },
      cancellationPin: '1111',
      allowVersus: false,
      sessionType: 'Entrenamiento',
      streamFacebookLive: false,
      createdAt: new Date().toISOString(),
    }

    await useBookingStore.getState().addBooking(booking)
    expect(useBookingStore.getState().bookings).toHaveLength(1)
    expect(useBookingStore.getState().selectedSlots).toEqual([])

    const cancelRes = await useBookingStore
      .getState()
      .cancelBooking('store-b-1', '1111')
    expect(cancelRes.success).toBe(true)
    expect(useBookingStore.getState().bookings).toHaveLength(0)
  })

  it('reemplaza fechas pasadas guardadas en localStorage por el día actual al rehidratar', async () => {
    // Miércoles 11 de noviembre de 2026
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 11, 10, 0, 0))

    // Simular que en localStorage quedó guardado el día anterior (Martes 10 de noviembre)
    localStorage.setItem(
      'canond_booking_ui_state',
      JSON.stringify({
        state: {
          selectedMachine: 'machine-2',
          selectedDate: '2026-11-10',
          selectedDuration: 90,
        },
        version: 0,
      }),
    )

    await useBookingStore.persist.rehydrate()

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-11')
    expect(useBookingStore.getState().selectedMachine).toBe('machine-2')
    expect(useBookingStore.getState().selectedDuration).toBe(90)
  })

  it('conserva una fecha futura válida de la semana actual al rehidratar', async () => {
    // Miércoles 11 de noviembre de 2026
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 11, 10, 0, 0))

    // Viernes 13 de noviembre (misma semana hábil)
    localStorage.setItem(
      'canond_booking_ui_state',
      JSON.stringify({
        state: {
          selectedMachine: 'machine-1',
          selectedDate: '2026-11-13',
          selectedDuration: 60,
        },
        version: 0,
      }),
    )

    await useBookingStore.persist.rehydrate()

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-13')
  })
})
