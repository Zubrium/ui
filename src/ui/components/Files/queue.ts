import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Asset, UploadAdapter, UploadContext } from '../shared/contracts'
export type Limits = {
  accept?: readonly string[]
  maxCount?: number
  maxBytes?: number
  maxTotal?: number
  parallel?: number
}
export type UploadItem = {
  id: string
  file: File
  state: 'local' | 'queued' | 'sending' | 'paused' | 'cancelled' | 'error' | 'done'
  sent: number
  total?: number
  checkpoint?: string
  asset?: Asset
  error?: string
}
export class FileQueue {
  private rows: UploadItem[] = []
  private listeners = new Set<() => void>()
  private waiting = new Set<string>()
  private pumping = false
  private jobs = new Map<string, AbortController>()
  private adapter?: UploadAdapter
  private limits: Limits
  constructor(adapter?: UploadAdapter, limits: Limits = {}) {
    this.adapter = adapter
    this.limits = limits
  }
  configure(adapter?: UploadAdapter, limits: Limits = {}) {
    this.adapter = adapter
    const changed = this.limits.maxBytes !== limits.maxBytes || this.limits.maxCount !== limits.maxCount ||
      this.limits.accept?.join(',') !== limits.accept?.join(',')
    this.limits = limits
    if (changed) this.publish([...this.rows])
    if (adapter && this.rows.some((r) => r.state === 'local'))
      this.publish(this.rows.map((r) => (r.state === 'local' ? { ...r, state: 'queued' } : r)))
    this.pump()
  }
  getLimits = (): Readonly<Limits> => this.limits
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
  snapshot = () => this.rows
  private publish(rows: UploadItem[]) {
    const queued = new Set(rows.filter((r) => r.state === 'queued').map((r) => r.id))
    for (const id of this.waiting) if (!queued.has(id)) this.waiting.delete(id)
    for (const id of queued) this.waiting.add(id)
    this.rows = rows
    this.listeners.forEach((f) => f())
  }
  private update(id: string, patch: Partial<UploadItem>) {
    this.publish(this.rows.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }
  add = (files: readonly File[]) => {
    const rejected: { file: File; reason: string }[] = []
    const { accept, maxBytes = Infinity, maxTotal = Infinity, maxCount = Infinity } = this.limits
    let total = this.rows.reduce((n, r) => n + r.file.size, 0)
    const rows = [...this.rows]
    for (const file of files) {
      const matches = accept?.some((t) =>
        t.startsWith('.')
          ? file.name.toLowerCase().endsWith(t.toLowerCase())
          : t.endsWith('/*')
            ? file.type.startsWith(t.slice(0, -1))
            : file.type === t,
      )
      const reason =
        accept?.length && !matches
          ? 'Формат файла'
          : file.size > maxBytes
            ? 'Размер файла'
            : rows.length >= maxCount
              ? 'Число файлов'
              : total + file.size > maxTotal
                ? 'Общий размер'
                : ''
      if (reason) {
        rejected.push({ file, reason })
        continue
      }
      total += file.size
      rows.push({ file, id: crypto.randomUUID(), sent: 0, state: this.adapter ? 'queued' : 'local' })
    }
    this.publish(rows)
    this.pump()
    return rejected
  }
  restore(file: File, checkpoint: string) {
    if (!this.adapter?.resume || !checkpoint) throw Error('Сессия не поддерживает продолжение')
    const validated = new FileQueue(undefined, this.limits)
    validated.publish(this.rows)
    const rejected = validated.add([file])
    if (rejected.length) throw Error(rejected[0].reason)
    const row = validated.snapshot().at(-1)!
    this.publish([...this.rows, { ...row, checkpoint, state: 'paused' }])
    return row.id
  }
  private pump() {
    if (!this.adapter || this.pumping) return
    this.pumping = true
    try {
      const parallel = this.limits.parallel ?? 3
      const limit = Number.isFinite(parallel) ? Math.max(1, Math.floor(parallel)) : 3
      for (const id of this.waiting) {
        if (this.jobs.size >= limit) break
        const row = this.rows.find((item) => item.id === id)
        if (row && !this.jobs.has(id)) void this.send(row)
      }
    } finally {
      this.pumping = false
    }
  }
  private async send(item: UploadItem) {
    const adapter = this.adapter
    if (!adapter) return
    const { id, file, checkpoint } = item
    const controller = new AbortController()
    this.jobs.set(id, controller)
    const valid = () => this.jobs.get(id) === controller
    const ctx: UploadContext = {
      requestId: crypto.randomUUID(),
      signal: controller.signal,
      checkpoint,
      report: (sent, total) => {
        if (valid() && Number.isFinite(sent) && sent >= 0) {
          const known = total !== undefined && Number.isFinite(total) && total > 0 ? total : undefined
          this.update(id, { sent: known ? Math.min(sent, known) : sent, total: known })
        }
      },
      saveCheckpoint: (token) => {
        if (valid()) this.update(id, { checkpoint: token })
      },
    }
    this.update(id, { state: 'sending', error: undefined })
    try {
      if (!valid()) return
      const asset = await (checkpoint && adapter.resume
        ? adapter.resume(file, { ...ctx, checkpoint })
        : adapter.upload(file, ctx))
      if (valid())
        this.update(id, { state: 'done', asset, checkpoint: undefined, sent: file.size, total: file.size })
    } catch (e) {
      if (valid())
        this.update(id, { state: 'error', error: e instanceof Error ? e.message : 'Ошибка передачи' })
    } finally {
      if (valid()) {
        this.jobs.delete(id)
        this.pump()
      }
    }
  }
  canPause = (r: UploadItem) => !!(r.checkpoint && this.adapter?.resume && r.state === 'sending')
  stop = (id: string, pause = false) => {
    const row = this.rows.find((r) => r.id === id)
    if (!row || row.asset || (pause && !this.canPause(row))) return
    const job = this.jobs.get(id)
    this.jobs.delete(id)
    job?.abort()
    if (!pause && row.checkpoint) void this.adapter?.discard?.(row.checkpoint).catch(() => {})
    this.update(id, pause ? { state: 'paused' } : { state: 'cancelled', checkpoint: undefined, sent: 0 })
    this.pump()
  }
  retry = (id: string, restart = false) => {
    const row = this.rows.find((r) => r.id === id)
    if (!this.adapter || !row || !['cancelled', 'error', 'paused'].includes(row.state)) return
    if (restart) this.stop(id)
    this.update(id, { state: 'queued', error: undefined })
    this.pump()
  }
  remove = (id: string) => {
    this.stop(id)
    this.publish(this.rows.filter((r) => r.id !== id))
  }
  move = (id: string, index: number) => {
    const copy = [...this.rows],
      i = copy.findIndex((r) => r.id === id)
    if (i < 0) return
    copy.splice(Math.max(0, index), 0, ...copy.splice(i, 1))
    this.publish(copy)
  }
  sort = () => this.publish([...this.rows].sort((a, b) => a.file.name.localeCompare(b.file.name)))
  dispose = () => {
    const jobs = [...this.jobs.values()]
    this.jobs.clear()
    jobs.forEach((j) => j.abort())
    this.publish([])
  }
}
export function useFileQueue(adapter?: UploadAdapter, limits?: Limits) {
  const [queue] = useState(() => new FileQueue(adapter, limits))
  useEffect(() => queue.configure(adapter, limits), [queue, adapter, limits])
  useEffect(() => () => queue.dispose(), [queue])
  return queue
}
export function useUploadItems(queue: FileQueue) {
  return useSyncExternalStore(queue.subscribe, queue.snapshot, queue.snapshot)
}
