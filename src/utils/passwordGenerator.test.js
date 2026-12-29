import { describe, expect, it } from 'vitest'
import { generateRandomPassword, filterAmbiguous } from './passwordGenerator'
import { randomPasswordEntropy, passphraseEntropy } from './entropy'

describe('password generation', () => {
  it('honors length and guaranteed character sets', () => {
    const password = generateRandomPassword({
      length: 20,
      selectedSets: ['uppercase', 'lowercase', 'numbers', 'symbols'],
      excludeAmbiguous: false,
      guarantee: true,
    })

    expect(password).toHaveLength(20)
    expect(password).toMatch(/[A-Z]/)
    expect(password).toMatch(/[a-z]/)
    expect(password).toMatch(/[0-9]/)
    expect(password).toMatch(/[^A-Za-z0-9]/)
  })

  it('excludes ambiguous characters', () => {
    expect(filterAmbiguous('l1I o0O')).not.toMatch(/[l1Io0O]/)
  })

  it('uses unconstrained entropy formula when guarantees are off', () => {
    expect(randomPasswordEntropy({
      length: 20,
      selectedSets: ['lowercase'],
      excludeAmbiguous: false,
      guarantee: false,
    })).toBeCloseTo(20 * Math.log2(26))
  })

  it('includes random number entropy for passphrases', () => {
    expect(passphraseEntropy(5, 7776, true)).toBeGreaterThan(passphraseEntropy(5, 7776, false))
  })
})
