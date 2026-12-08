import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useRulesStore } from '../../../store/rulesStore'
import { RulesCard } from '../RulesCard'

describe('RulesCard', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    })
  })

  it('muestra mensaje vacío cuando no existen reglas registradas', () => {
    useRulesStore.setState({ rules: [] })
    render(<RulesCard />)

    expect(
      screen.getByText(/no hay reglas registradas actualmente/i),
    ).toBeInTheDocument()
  })

  it('pagina correctamente cuando existen más de 6 reglas en escritorio', async () => {
    const user = userEvent.setup()
    useRulesStore.setState({
      rules: Array.from({ length: 8 }, (_, idx) => ({
        id: idx + 1,
        description: `Regla de prueba #${idx + 1}`,
      })),
    })

    render(<RulesCard />)

    expect(screen.getByText('1/2')).toBeInTheDocument()
    expect(screen.getByText('Regla de prueba #1')).toBeInTheDocument()
    expect(screen.queryByText('Regla de prueba #7')).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /ver siguientes reglas/i }),
    )

    expect(screen.getByText('2/2')).toBeInTheDocument()
    expect(screen.getByText('Regla de prueba #7')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /ver reglas anteriores/i }),
    )
    expect(screen.getByText('1/2')).toBeInTheDocument()
  })
})
