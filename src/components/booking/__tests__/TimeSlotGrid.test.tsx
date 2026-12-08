import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookingStore } from '../../../store/bookingStore'
import { TimeSlotGrid } from '../TimeSlotGrid'

describe('TimeSlotGrid', () => {
  beforeEach(() => {
    // Fijar reloj en miércoles 11 de noviembre de 2026 a las 12:00
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 11, 12, 0, 0))

    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-11',
      selectedDuration: 60, // 2 bloques consecutivos de 30 min
      selectedSlots: [],
      bookings: [],
      blockedSlots: [],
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

  it('impide seleccionar un rango colisionado y muestra solo "Mantenimiento" sin variable de motivo', () => {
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
    expect(
      screen.queryByText(/mantenimiento \/ bloqueado/i),
    ).not.toBeInTheDocument()
    // Aparece tanto en la celda bloqueada como en la leyenda inferior
    expect(screen.getAllByText('Mantenimiento')).toHaveLength(2)

    // Intentar seleccionar 14:30 con duración de 60 min (requiere 14:30 y 15:00, pero 15:00 está en mantenimiento)
    const slot1430 = screen.getByRole('button', {
      name: /2:30 PM - 3:00 PM/i,
    })
    fireEvent.click(slot1430)

    expect(useBookingStore.getState().selectedSlots).toEqual([])
  })

  it('muestra aviso de horarios inhabilitados en domingos', () => {
    useBookingStore.setState({
      selectedDate: '2026-11-15', // Domingo de esa semana
    })

    render(<TimeSlotGrid />)
    expect(screen.getByText(/horarios inhabilitados/i)).toBeInTheDocument()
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
      screen.getByText(/horario de reservaciones por hoy ha finalizado/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /9:30 PM - 10:00 PM/i }),
    ).not.toBeInTheDocument()
  })

  it('muestra únicamente el texto "Ocupado" en horarios reservados y en la leyenda sin nombres de jugadores', () => {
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
    // 2 bloques ocupados + 1 etiqueta en la leyenda = 3 coincidencias exactas de "Ocupado"
    expect(screen.getAllByText('Ocupado')).toHaveLength(3)
  })
})
