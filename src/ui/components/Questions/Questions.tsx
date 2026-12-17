import { useId, type ReactNode } from 'react'

export type ChoiceOption = { value: string; label: string; image?: string; description?: string; disabled?: boolean }
export type ChoiceCardsProps = {
  label: string
  options: readonly ChoiceOption[]
  value: readonly string[]
  onChange: (value: string[]) => void
  multiple?: boolean
  required?: boolean
  disabled?: boolean
  error?: string
  description?: ReactNode
}

export function ChoiceCards({ label, options, value, onChange, multiple = false, required, disabled, error, description }: ChoiceCardsProps) {
  const id = useId()
  return <fieldset className="ui-question" disabled={disabled} aria-describedby={error ? id + '-error' : description ? id + '-desc' : undefined}>
    <legend>{label}{required && ' *'}</legend>
    {description && <div id={id + '-desc'} className="ui-question-note">{description}</div>}
    <div className="ui-choice-cards">
      {options.map(option => <label key={option.value} className="ui-choice-card" data-selected={value.includes(option.value)} data-disabled={!!option.disabled}>
        <input type={multiple ? 'checkbox' : 'radio'} name={id} value={option.value}
          checked={value.includes(option.value)} disabled={option.disabled} required={required && (!multiple || (!value.length && option.value === options.find(o => !o.disabled)?.value))}
          aria-invalid={!!error} onChange={e => onChange(multiple
            ? e.target.checked ? [...value, option.value] : value.filter(v => v !== option.value)
            : [option.value])} />
        {option.image && <img src={option.image} alt="" />}
        <span><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span>
      </label>)}
    </div>
    {error && <span id={id + '-error'} role="alert" className="ui-question-error">{error}</span>}
  </fieldset>
}

export type RatingScaleProps = {
  label: string; value?: number; onChange: (value: number) => void; max?: 5 | 10
  lowLabel?: string; highLabel?: string; required?: boolean; disabled?: boolean; error?: string
}
export function RatingScale({ label, value, onChange, max = 5, lowLabel, highLabel, required, disabled, error }: RatingScaleProps) {
  const id = useId()
  return <fieldset className="ui-question" disabled={disabled} aria-describedby={error ? id + '-error' : undefined}>
    <legend>{label}{required && ' *'}</legend>
    <div className="ui-rating-scale">
      {Array.from({ length: max }, (_, i) => i + 1).map(n => <label key={n} data-selected={value === n}>
        <input type="radio" name={id} value={n} checked={value === n} required={required} aria-invalid={!!error} onChange={() => onChange(n)} />
        <span>{n}</span>
      </label>)}
    </div>
    <div className="ui-scale-labels"><span>{lowLabel}</span><span>{highLabel}</span></div>
    {error && <span id={id + '-error'} role="alert" className="ui-question-error">{error}</span>}
  </fieldset>
}

export const susQuestions = [
  'Я хотел бы часто пользоваться этой системой.',
  'Система кажется мне неоправданно сложной.',
  'Я считаю систему простой в использовании.',
  'Мне потребуется помощь специалиста, чтобы пользоваться системой.',
  'Функции системы хорошо связаны между собой.',
  'В системе слишком много несогласованности.',
  'Большинство людей быстро научатся пользоваться системой.',
  'Система неудобна в использовании.',
  'Я чувствую себя уверенно при работе с системой.',
  'Мне пришлось многое изучить перед началом работы.',
] as const

export function SusQuestions({ value, onChange, disabled, errors = {} }: {
  value: readonly (number | undefined)[]; onChange: (value: (number | undefined)[]) => void
  disabled?: boolean; errors?: Readonly<Record<number, string>>
}) {
  return <div className="ui-question-list">{susQuestions.map((question, i) =>
    <RatingScale key={question} label={question} value={value[i]} max={5} required disabled={disabled}
      lowLabel="Полностью не согласен" highLabel="Полностью согласен" error={errors[i]}
      onChange={n => { const next = Array.from({ length: 10 }, (_, j) => value[j]); next[i] = n; onChange(next) }} />
  )}</div>
}
