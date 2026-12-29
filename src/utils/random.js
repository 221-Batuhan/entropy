export function secureRandomInt(maxExclusive) {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new RangeError('maxExclusive must be a positive integer')
  }
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('The Web Crypto API is unavailable')
  }

  const maxUint = 0x100000000
  const limit = maxUint - (maxUint % maxExclusive)
  const buffer = new Uint32Array(1)

  do {
    globalThis.crypto.getRandomValues(buffer)
  } while (buffer[0] >= limit)

  return buffer[0] % maxExclusive
}

export function secureShuffle(items) {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1)
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
