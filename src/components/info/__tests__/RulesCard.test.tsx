import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useRulesStore } from '../../../store/rulesStore'
import { RulesCard } from '../RulesCard'

describe('RulesCard', () => {
  it('muestra mensaje vacío cuando no existen reglas registradas', () => {
    useRulesStore.setState({ rules: [] })
    render(<RulesCard />)

    expect(
      screen.getByText(/no hay reglas adicionales registradas por el momento/i),
    ).toBeInTheDocument()
  })

  it('renderiza todas las reglas registradas numeradas en la tarjeta', () => {
    useRulesStore.setState({
      rules: Array.from({ length: 8 }, (_, idx) => ({
        id: idx + 1,
        description: `Regla de prueba #${idx + 1}`,
      })),
    })

    render(<RulesCard />)

    expect(screen.getByText('Regla de prueba #1')).toBeInTheDocument()
    expect(screen.getByText('Regla de prueba #8')).toBeInTheDocument()
  })
})
