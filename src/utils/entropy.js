import { CHARACTER_SETS, filterAmbiguous } from './passwordGenerator'

export function randomPasswordEntropy({
  length,
  selectedSets,
  excludeAmbiguous,
  guarantee,
}) {
  let combinedSize = 0
  let guaranteedEntropy = 0

  for (const name of selectedSets) {
    let pool = CHARACTER_SETS[name]
    if (excludeAmbiguous) pool = filterAmbiguous(pool)
    if (pool) {
      combinedSize += pool.length
      guaranteedEntropy += Math.log2(pool.length)
    }
  }

  if (!guarantee) return length * Math.log2(combinedSize)

  const fillLength = length - selectedSets.length
  const shuffleEntropy = length > 1
    ? Array.from({ length }, (_, i) => i + 1)
        .slice(1)
        .reduce((sum, n) => sum + Math.log2(n), 0)
    : 0

  return guaranteedEntropy + fillLength * Math.log2(combinedSize) + shuffleEntropy
}

export function passphraseEntropy(wordCount, wordlistSize, includeNumber) {
  const numberEntropy = includeNumber ? Math.log2(10000) : 0
  return wordCount * Math.log2(wordlistSize) + numberEntropy
}
