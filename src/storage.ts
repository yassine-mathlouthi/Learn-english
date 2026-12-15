import { settings } from './content'

export type RecordRun = { date: number; times: number[] }
export function load(key: string): RecordRun[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter(
      (r) =>
        Number.isFinite(r?.date) &&
        Array.isArray(r.times) &&
        r.times.every(
          (t: number, i: number) =>
            Number.isFinite(t) &&
            t >= 0 &&
            t < settings.seconds * 1000 &&
            (!i || t >= r.times[i - 1]),
        ),
    )
  } catch {
    return []
  }
}
export function best(history: RecordRun[]) {
  return history.reduce(
    (leader, r) => (r.times.length > leader.length ? r.times : leader),
    [] as number[],
  )
}
export function save(key: string, times: number[]) {
  const history = load(key)
  history.push({ date: Date.now(), times })
  const leader = best(history)
  const recent = history.slice(-25)
  const record = history.find((r) => r.times === leader)
  if (record && !recent.includes(record)) recent.unshift(record)
  try {
    localStorage.setItem(key, JSON.stringify(recent))
  } catch {
    return false
  }
  return true
}
