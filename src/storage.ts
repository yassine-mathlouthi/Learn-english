import type { Point } from './engine'

export type RecordRun = { date: number; progress: Point[] }
export function load(key: string): RecordRun[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter(
      (r) =>
        Number.isFinite(r?.date) &&
        Array.isArray(r.progress) &&
        r.progress.at(-1)?.distance === 1 &&
        r.progress.every(
          (p: Point, i: number) =>
            Number.isFinite(p?.ms) &&
            p.ms >= 0 &&
            Number.isFinite(p.distance) &&
            p.distance > 0 &&
            (!i ||
              (p.ms >= r.progress[i - 1].ms &&
                p.distance > r.progress[i - 1].distance)),
        ),
    )
  } catch {
    return []
  }
}
export function best(history: RecordRun[]) {
  return history.reduce(
    (leader, r) =>
      r.progress.at(-1)!.ms < (leader.at(-1)?.ms ?? Infinity)
        ? r.progress
        : leader,
    [] as Point[],
  )
}
export function save(key: string, progress: Point[]) {
  const history = load(key)
  history.push({ date: Date.now(), progress })
  const leader = best(history)
  const recent = history.slice(-25)
  const record = history.find((r) => r.progress === leader)
  if (record && !recent.includes(record)) recent.unshift(record)
  try {
    localStorage.setItem(key, JSON.stringify(recent))
  } catch {
    return false
  }
  return true
}
