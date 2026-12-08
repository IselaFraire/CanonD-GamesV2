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

  it('mantiene activo el bloque 9:30 PM - 10:00 PM a las 9:45 PM y lo cierra automáticamente al dar las 10:00 PM', () => {
    vi.setSystemTime(new Date(2026, 10, 30, 21, 45, 0))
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

    // A las 9:45 PM solo queda 1 bloque libre (21:30 - 22:00) en cada una de las 2 máquinas
    expect(screen.getAllByText('1 Libres')).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /reservar/i })).toHaveLength(2)

    // Avanzar 15 minutos hasta las 10:00 PM exactas
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000)
    })

    expect(screen.getAllByText('0 Libres')).toHaveLength(2)
    expect(
      screen.queryByRole('button', { name: /reservar/i }),
    ).not.toBeInTheDocument()
  })
})
