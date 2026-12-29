import rawWordlist from '../eff_large_wordlist.txt?raw'
import { secureRandomInt } from './random'

export const WORDLIST = rawWordlist
  .split(/\r?\n/)
  .map((line) => line.trim().split(/\s+/)[1])
  .filter(Boolean)

export function generatePassphrase({ wordCount, separator, capitalize, includeNumber }) {
  let words = Array.from({ length: wordCount }, () =>
    WORDLIST[secureRandomInt(WORDLIST.length)],
  )

  if (capitalize) {
    words = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  }

  let passphrase = words.join(separator)
  if (includeNumber) {
    passphrase += separator + String(secureRandomInt(10000)).padStart(4, '0')
  }
  return passphrase
}
