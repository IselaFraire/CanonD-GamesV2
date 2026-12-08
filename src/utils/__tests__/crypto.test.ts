import { describe, expect, it } from 'vitest'
import { hashPassword } from '../crypto'

describe('crypto utils - hashPassword', () => {
  it('genera un hash SHA-256 hexadecimal determinista de 64 caracteres', async () => {
    const hash = await hashPassword('admin123')
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
    expect(hash).toBe(
      '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    )
  })

  it('produce hashes distintos para contraseñas diferentes', async () => {
    const hashA = await hashPassword('PumpMaster2024!')
    const hashB = await hashPassword('OtraClave2026!')
    expect(hashA).not.toBe(hashB)
  })
})
