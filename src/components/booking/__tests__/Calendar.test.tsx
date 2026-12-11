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

  it('autocorrige selectedDate al día actual si tenía el día anterior seleccionado y deshabilita días pasados y domingo', () => {
    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-10', // Ayer (martes)
    })

    render(<Calendar />)

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-11')

    const yesterdayButton = screen.getByRole('button', { name: /10\/11\/2026/i })
    const todayButton = screen.getByRole('button', { name: /11\/11\/2026/i })
    const sundayButton = screen.getByRole('button', { name: /15\/11\/2026/i })

    expect(yesterdayButton).toBeDisabled()
    expect(yesterdayButton.className).toContain('hidden')
    expect(yesterdayButton.className).toContain('md:flex')
    expect(sundayButton).toBeDisabled()
    expect(todayButton).not.toBeDisabled()
    expect(todayButton.className).not.toContain('hidden')
  })

  it('permite cambiar a otro día hábil posterior dentro de la semana actual', () => {
    useBookingStore.setState({
      selectedMachine: 'machine-1',
      selectedDate: '2026-11-11',
    })

    render(<Calendar />)

    const fridayButton = screen.getByRole('button', { name: /13\/11\/2026/i })
    fireEvent.click(fridayButton)

    expect(useBookingStore.getState().selectedDate).toBe('2026-11-13')
  })
})
