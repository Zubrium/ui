'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { CalendarIcon } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { cn } from '@/lib/utils'
import { Button } from '@/ui/primitives/actions/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/primitives/overlays/popover'
import { Calendar } from './Calendar'

export interface DatePickerProps {
  value?: Date
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  expandable?: boolean
  disabled?: boolean
  className?: string
}

function DatePicker({ expandable,value, onChange, placeholder = 'Выберите дату', disabled, className }: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            data-empty={!value}
            className={cn('w-[280px] max-w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground data-[empty=true]:aria-expanded:text-foreground', className)}
          />
        }
      >
        <CalendarIcon className="size-4" />
        {value ? format(value, 'PPP', { locale: ru }) : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent aria-label="Выбор даты" className="max-h-[var(--available-height,80dvh)] w-auto overflow-auto p-0" align="start">
        <Calendar expandable={expandable} mode="single" selected={value} onSelect={onChange} autoFocus />
      </PopoverContent>
    </Popover>
  )
}

export interface DateRangePickerProps {
  value?: DateRange
  onChange?: (range: DateRange | undefined) => void
  placeholder?: string
  expandable?: boolean
  disabled?: boolean
  className?: string
  numberOfMonths?: number
}

function DateRangePicker({
  expandable,
  value,
  onChange,
  placeholder = 'Выберите период',
  disabled,
  className,
  numberOfMonths = 2,
}: DateRangePickerProps) {
  const label = React.useMemo(() => {
    if (value?.from && value?.to) return `${format(value.from, 'dd.MM.yyyy')} — ${format(value.to, 'dd.MM.yyyy')}`
    if (value?.from) return `${format(value.from, 'dd.MM.yyyy')} — ...`
    return null
  }, [value])

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            data-empty={!label}
            className={cn('w-[320px] max-w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground data-[empty=true]:aria-expanded:text-foreground', className)}
          />
        }
      >
        <CalendarIcon className="size-4" />
        {label ?? <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent aria-label="Выбор периода" className="max-h-[var(--available-height,80dvh)] w-auto overflow-auto p-0" align="start">
        <Calendar expandable={expandable} mode="range" defaultMonth={value?.from} selected={value} onSelect={onChange} numberOfMonths={numberOfMonths} />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, DateRangePicker }
