/**
 * Generates a simple device hash for anti-fraud purposes.
 * Not a security guarantee — just a UX-level deterrent for internal polls.
 */
export function getDeviceHash(): string {
  const stored = localStorage.getItem('qm_device_hash')
  if (stored) return stored

  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 0,
  ].join('|')

  // Simple hash function (djb2)
  let hash = 5381
  for (let i = 0; i < components.length; i++) {
    hash = (hash * 33) ^ components.charCodeAt(i)
  }
  const deviceHash = Math.abs(hash).toString(36) + Date.now().toString(36)

  localStorage.setItem('qm_device_hash', deviceHash)
  return deviceHash
}

export function hasVoted(votingId: string): boolean {
  const key = `qm_voted_${votingId}`
  return localStorage.getItem(key) === 'true'
}

export function markAsVoted(votingId: string): void {
  const key = `qm_voted_${votingId}`
  localStorage.setItem(key, 'true')
}
