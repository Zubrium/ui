import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../primitives/actions/button'

export type Step = { id: string; label: string; content: ReactNode; validate?: () => boolean | Promise<boolean> }
export type StepsProps = {
  steps: readonly Step[]; current: string; onChange: (id: string) => void
  onComplete?: () => void; errors?: readonly string[]
}
export function Steps({ steps, current, onChange, onComplete, errors = [] }: StepsProps) {
  const index = steps.findIndex(s => s.id === current)
  const [visited, setVisited] = useState<string[]>([])
  const [failed, setFailed] = useState<string>()
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const latest = useRef(current)
  useEffect(() => { latest.current = current }, [current])
  async function next() {
    if (lock.current || index < 0) return
    lock.current = true
    setBusy(true)
    const id = current
    try {
      const valid = await (steps[index].validate?.() ?? true)
      if (latest.current !== id) return
      if (!valid || errors.includes(id)) { setFailed(id); return }
      setFailed(undefined)
      setVisited(v => [...new Set([...v, id])])
      if (index + 1 < steps.length) onChange(steps[index + 1].id)
      else onComplete?.()
    } catch { setFailed(id) }
    finally { lock.current = false; setBusy(false) }
  }
  if (index < 0) return null
  return <section className="ui-steps" aria-label="Шаги">
    <ol className="ui-step-list">{steps.map((step, i) => <li key={step.id}
      data-state={errors.includes(step.id) || failed === step.id ? 'error' : i === index ? 'current' : visited.includes(step.id) ? 'complete' : 'pending'}>
      <button type="button" aria-current={i === index ? 'step' : undefined} disabled={busy || (i !== index && !visited.includes(step.id)) || i > index}
        onClick={() => onChange(step.id)}><span>{i + 1}</span>{step.label}</button>
    </li>)}</ol>
    <progress aria-label="Прогресс" max={steps.length} value={index + 1} />
    <div key={current} className="ui-step-content">{steps[index].content}</div>
    {(failed === current || errors.includes(current)) && <p role="alert">Проверьте данные текущего шага.</p>}
    <div className="ui-step-actions">
      <Button variant="neutral" disabled={index === 0 || busy} onClick={() => onChange(steps[index - 1].id)}>Назад</Button>
      <Button disabled={busy} onClick={() => void next()}>{index === steps.length - 1 ? 'Завершить' : 'Далее'}</Button>
    </div>
  </section>
}
