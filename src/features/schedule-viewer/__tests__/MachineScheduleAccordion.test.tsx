import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookingStore } from '../../../store/bookingStore'
import { MachineScheduleAccordion } from '../MachineScheduleAccordion'

describe('MachineScheduleAccordion (Home dropdowns)', () => {
  beforeEach(() => {
    localStorage.clear()
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1280,
    })
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('deshabilita todos los horarios del día actual a las 11:00 PM (después del cierre 10:00 PM)', () => {
    // Lunes 30 de noviembre de 2026 a las 11:00 PM (23:00)
    vi.setSystemTime(new Date(2026, 10, 30, 23, 0, 0))
    useBookingStore.setState({
      selectedDate: '2026-11-30',
      bookings: [],
      blockedSlots: [],
    })

    render(
      <MemoryRouter>
        <MachineScheduleAccordion />
      </MemoryRouter>,
    )

    // Ningún botón "Reservar" debe mostrarse para hoy a las 11:00 PM
    expect(
      screen.queryByRole('button', { name: /reservar/i }),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('0 Libres')).toHaveLength(2)

    // Al cambiar al día siguiente (Martes 1 de diciembre), los 15 bloques de cada máquina están disponibles
    const tuesdayBtn = screen.getByRole('button', { name: /mar/i })
    fireEvent.click(tuesdayBtn)

    expect(screen.getAllByText('15 Libres')).toHaveLength(2)
    expect(
      screen.getAllByRole('button', { name: /reservar/i }).length,
    ).toBeGreaterThan(0)
  })

  it('aplica el colchón de 4 horas en tiempo real y deshabilita automáticamente el último bloque al cruzar las 5:31 PM', () => {
    // A las 5:15 PM (17:15), +4h = 9:15 PM -> solo el bloque 9:30 PM - 10:00 PM (21:30) cumple las 4h
    vi.setSystemTime(new Date(2026, 10, 30, 17, 15, 0))
    useBookingStore.setState({
      selectedDate: '2026-11-30',
      bookings: [],
      blockedSlots: [],
    })

    render(
      <MemoryRouter>
        <MachineScheduleAccordion />
      </MemoryRouter>,
    )

    // A las 5:15 PM solo queda 1 bloque reservable (21:30 - 22:00) en cada máquina
    expect(screen.getAllByText('1 Libres')).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /reservar/i })).toHaveLength(2)
    expect(
      screen.getAllByText(/requiere 4h de anticipación/i).length,
    ).toBeGreaterThan(0)

    // Avanzar 16 minutos hasta las 5:31 PM (ya faltan menos de 4h para las 9:30 PM)
    act(() => {
      vi.advanceTimersByTime(16 * 60 * 1000)
    })

    expect(screen.getAllByText('0 Libres')).toHaveLength(2)
    expect(
      screen.queryByRole('button', { name: /reservar/i }),
    ).not.toBeInTheDocument()
  })

  it('a la 1:00 PM permite reservar únicamente bloques a partir de las 5:00 PM (10 libres por máquina)', () => {
    vi.setSystemTime(new Date(2026, 10, 30, 13, 0, 0))
    useBookingStore.setState({
      selectedDate: '2026-11-30',
      bookings: [],
      blockedSlots: [],
    })

    render(
      <MemoryRouter>
        <MachineScheduleAccordion />
      </MemoryRouter>,
    )

    // De 14:30 a 16:30 (5 bloques por máquina = 10 en total) están dentro de las 4h
    expect(screen.getAllByText('Requiere 4h de anticipación')).toHaveLength(10)
    // De 17:00 a 21:30 (10 bloques por máquina) están libres
    expect(screen.getAllByText('10 Libres')).toHaveLength(2)
  })

  it('inicia con ambos acordeones cerrados en vista móvil y permite abrirlos al tocar su encabezado', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    })
    vi.setSystemTime(new Date(2026, 10, 30, 10, 0, 0))
    useBookingStore.setState({
      selectedDate: '2026-11-30',
      bookings: [],
      blockedSlots: [],
    })

    render(
      <MemoryRouter>
        <MachineScheduleAccordion hideReserveButtons />
      </MemoryRouter>,
    )

    // Ambos encabezados se ven con su conteo, pero ningún bloque horario está desplegado
    expect(screen.getAllByText('15 Libres')).toHaveLength(2)
    expect(screen.queryByText(/2:30 PM - 3:00 PM/i)).not.toBeInTheDocument()

    // Al tocar el encabezado de Máquina 1, se despliegan sus horarios mientras Máquina 2 sigue cerrada
    fireEvent.click(
      screen.getByRole('button', { name: /Phoenix 2 \(Máquina 1\)/i }),
    )
    expect(screen.getAllByText(/2:30 PM - 3:00 PM/i)).toHaveLength(1)
  })
})
