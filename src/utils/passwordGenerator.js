import { secureRandomInt, secureShuffle } from './random'

export const CHARACTER_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{};:,.<>?',
}

export function filterAmbiguous(characters) {
  return characters.replace(/[l1Io0O]/g, '')
}

export function generateRandomPassword({
  length,
  selectedSets,
  excludeAmbiguous,
  guarantee,
}) {
  const pools = {}
  for (const name of selectedSets) {
    let pool = CHARACTER_SETS[name]
    if (excludeAmbiguous) pool = filterAmbiguous(pool)
    if (!pool) throw new Error(`The ${name} character set is empty`)
    pools[name] = pool
  }

  const combined = Object.values(pools).join('')
  if (!combined) throw new Error('At least one character set is required')

  if (length < selectedSets.length && guarantee) {
    throw new Error('Password length is too short to guarantee every character set')
  }

  const characters = []
  if (guarantee) {
    for (const name of selectedSets) {
      characters.push(pools[name][secureRandomInt(pools[name].length)])
    }
  }

  while (characters.length < length) {
    characters.push(combined[secureRandomInt(combined.length)])
  }

  return secureShuffle(characters).join('')
}
