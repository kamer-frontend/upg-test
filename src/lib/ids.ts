export function createId(prefix: string): string {
  const t = Date.now().toString(36).toUpperCase()
  const r = Math.random().toString(36).slice(2, 11).toUpperCase()
  return `${prefix}-${t}-${r}`
}
