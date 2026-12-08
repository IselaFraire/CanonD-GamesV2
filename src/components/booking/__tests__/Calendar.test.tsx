import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookingStore } from '../../../store/bookingStore'
import { Calendar } from '../Calendar'

describe('Calendar', () => {
  beforeEach(() => {
    localStorage.clear()
    // Miércoles 11 de noviembre de 2026
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 11, 9, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('autocorrige selectedDate al día actual si tenía el día anterior seleccionado', () => {
    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-10', // Ayer (martes)
    })

    render(<Calendar />)

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-11')
    expect(screen.getByText('11/11/2026')).toBeInTheDocument()

    const yesterdayButton = screen.getByRole('button', { name: '10' })
    const todayButton = screen.getByRole('button', { name: '11' })

    expect(yesterdayButton).toBeDisabled()
    expect(todayButton).not.toBeDisabled()
  })

  it('permite cambiar a otro día hábil posterior dentro de la semana actual', () => {
    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-11',
    })

    render(<Calendar />)

    const fridayButton = screen.getByRole('button', { name: '13' })
    fireEvent.click(fridayButton)

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-13')
    expect(screen.getByText('13/11/2026')).toBeInTheDocument()
  })
})
