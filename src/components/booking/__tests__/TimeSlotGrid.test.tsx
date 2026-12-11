import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookingStore } from '../../../store/bookingStore'
import { TimeSlotGrid } from '../TimeSlotGrid'

describe('TimeSlotGrid', () => {
  beforeEach(() => {
    // Fijar reloj en miércoles 11 de noviembre de 2026 a las 10:00 AM (4h30m antes del primer turno 2:30 PM)
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 11, 10, 0, 0))

    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-11',
      selectedDuration: 60, // 2 bloques consecutivos de 30 min
      selectedSlots: [],
      bookings: [],
      blockedSlots: [],
      isInitialized: true,
      isLoading: false,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('selecciona bloques consecutivos según la duración activa (60 min = 2 bloques)', () => {
    render(<TimeSlotGrid />)

    const firstSlotBtn = screen.getByRole('button', {
      name: /2:30 PM - 3:00 PM/i,
    })
    fireEvent.click(firstSlotBtn)

    expect(useBookingStore.getState().selectedSlots).toEqual(['14:30', '15:00'])
  })

  it('impide seleccionar un rango colisionado, muestra aviso de duración y oculta el motivo interno de mantenimiento', () => {
    useBookingStore.setState({
      blockedSlots: [
        {
          id: 'blk-1',
          machineId: 'machine-1',
          date: '2026-11-11',
          time: '15:00',
          durationMinutes: 30,
          reason: 'Mantenimiento de sensores',
          blockedBy: 'Admin',
          createdAt: '2026-11-11T10:00:00.000Z',
        },
      ],
    })

    render(<TimeSlotGrid />)

    expect(
      screen.queryByText(/mantenimiento de sensores/i),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('Mantenimiento')).toHaveLength(1)

    // Intentar seleccionar 14:30 con duración de 60 min (requiere 14:30 y 15:00, pero 15:00 está en mantenimiento)
    const slot1430 = screen.getByRole('button', {
      name: /2:30 PM - 3:00 PM/i,
    })
    fireEvent.click(slot1430)

    expect(useBookingStore.getState().selectedSlots).toEqual([])
    expect(
      screen.getByText(/no alcanzan 1h seguidas porque el turno de las 3:00 PM no está libre/i),
    ).toBeInTheDocument()
  })

  it('inhabilita la interacción de la cuadrícula en domingos', () => {
    useBookingStore.setState({
      selectedDate: '2026-11-15', // Domingo de esa semana
    })

    const { container } = render(<TimeSlotGrid />)
    expect(container.querySelector('.pointer-events-none')).toBeInTheDocument()
  })

  it('marca todos los bloques como Finalizado después de las 10:00 PM del día actual', () => {
    vi.setSystemTime(new Date(2026, 10, 11, 23, 0, 0)) // 11:00 PM
    useBookingStore.setState({
      selectedDate: '2026-11-11',
      selectedDuration: 60,
      selectedSlots: [],
    })

    render(<TimeSlotGrid />)

    expect(
      screen.getByText(/el horario de hoy ya concluyó/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /9:30 PM - 10:00 PM/i }),
    ).not.toBeInTheDocument()
  })

  it('muestra únicamente el texto "Ocupado" en horarios reservados sin nombres de jugadores', () => {
    useBookingStore.setState({
      bookings: [
        {
          id: 'bk-1',
          machineId: 'machine-1',
          date: '2026-11-11',
          time: '16:00',
          durationMinutes: 60, // 2 bloques ocupados (16:00 y 16:30)
          bookedBy: { nickname: 'JugadorUno', phone: '4921112233' },
          cancellationPin: '1234',
          allowVersus: true,
          partnerName: 'JugadorDos',
          sessionType: 'Entrenamiento',
          streamFacebookLive: false,
          createdAt: '2026-11-11T10:00:00.000Z',
        },
      ],
    })

    render(<TimeSlotGrid />)

    expect(screen.queryByText(/JugadorUno/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/JugadorDos/i)).not.toBeInTheDocument()
    expect(screen.getAllByText('Ocupado')).toHaveLength(2)
  })

  it('inhabilita bloques dentro del colchón de 4 horas con etiqueta "Requiere 4h antes" y habilita a partir de +4h', () => {
    // A la 1:00 PM (13:00), los bloques de 2:30 PM a 4:30 PM (5 bloques) quedan inhabilitados y 5:00 PM queda libre
    vi.setSystemTime(new Date(2026, 10, 11, 13, 0, 0))
    useBookingStore.setState({
      selectedDate: '2026-11-11',
      selectedDuration: 60,
      selectedSlots: [],
    })

    render(<TimeSlotGrid />)

    expect(screen.getAllByText('Requiere 4h antes')).toHaveLength(5)
    expect(
      screen.queryByRole('button', { name: /4:30 PM - 5:00 PM/i }),
    ).not.toBeInTheDocument()

    const slot1700 = screen.getByRole('button', {
      name: /5:00 PM - 5:30 PM/i,
    })
    fireEvent.click(slot1700)
    expect(useBookingStore.getState().selectedSlots).toEqual(['17:00', '17:30'])
  })

  it('muestra aviso superior cuando hoy ya no tiene bloques con 4 horas de anticipación (ej. después de las 5:30 PM)', () => {
    vi.setSystemTime(new Date(2026, 10, 11, 18, 0, 0)) // 6:00 PM (local abierto, pero último bloque es 9:30 PM)
    useBookingStore.setState({
      selectedDate: '2026-11-11',
      selectedDuration: 60,
      selectedSlots: [],
    })

    render(<TimeSlotGrid />)

    expect(
      screen.getByText(
        /las reservaciones requieren al menos 4 horas de anticipación/i,
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /9:30 PM - 10:00 PM/i }),
    ).not.toBeInTheDocument()
  })
})
