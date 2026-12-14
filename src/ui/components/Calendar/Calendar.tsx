'use client'

import { ru } from 'react-day-picker/locale'
import * as React from 'react'
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react'
import { DayPicker, getDefaultClassNames, type DayButton } from 'react-day-picker'
import { cn } from '@/lib/utils'
import { buttonVariants, Button } from '@/ui/primitives/actions/button'

function CalendarGrid({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant']
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      locale={ru}
      showOutsideDays={showOutsideDays}
      className={cn(
        'group/calendar ui-card-surface rounded-2xl p-3 [--cell-size:var(--day-size)] [[data-slot=popover-content]_&]:shadow-none [[data-slot=popover-content]_&]:bg-none [[data-slot=card-content]_&]:shadow-none [[data-slot=card-content]_&]:bg-none [[data-slot=card-content]_&]:border-transparent [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:border-transparent [[data-slot=popover-content]_&]:bg-transparent',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString('ru-RU', { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-fit', defaultClassNames.root),
        months: cn('relative flex flex-col gap-4 md:flex-row', defaultClassNames.months),
        month: cn('flex w-full flex-col gap-4', defaultClassNames.month),
        nav: cn('absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1', defaultClassNames.nav),
        button_previous: cn(buttonVariants({ variant: buttonVariant }), 'size-(--cell-size) select-none p-0 aria-disabled:opacity-50', defaultClassNames.button_previous),
        button_next: cn(buttonVariants({ variant: buttonVariant }), 'size-(--cell-size) select-none p-0 aria-disabled:opacity-50', defaultClassNames.button_next),
        month_caption: cn('flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)', defaultClassNames.month_caption),
        dropdowns: cn('flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium', defaultClassNames.dropdowns),
        dropdown_root: cn('relative rounded-md border border-input bg-control has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-(--focus-offset) has-[:focus-visible]:outline-ring', defaultClassNames.dropdown_root),
        dropdown: cn('absolute inset-0 opacity-0', defaultClassNames.dropdown),
        caption_label: cn('select-none font-medium', captionLayout === 'label' ? 'text-sm' : 'flex h-8 items-center gap-1 rounded-md pl-2 pr-1 text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground', defaultClassNames.caption_label),
        // table class provided by default styles
        month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
        weekdays: cn('flex', defaultClassNames.weekdays),
        weekday: cn('flex-1 select-none rounded-md text-(length:--type-compact) font-normal text-muted-foreground', defaultClassNames.weekday),
        week: cn('mt-2 flex w-full', defaultClassNames.week),
        week_number_header: cn('w-(--cell-size) select-none', defaultClassNames.week_number_header),
        week_number: cn('select-none text-(length:--type-compact) text-muted-foreground', defaultClassNames.week_number),
        day: cn('group/day relative aspect-square h-full w-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-full [&:last-child[data-selected=true]_button]:rounded-r-full', defaultClassNames.day),
        range_start: cn('rounded-l-full bg-selection', defaultClassNames.range_start),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn('rounded-r-full bg-selection', defaultClassNames.range_end),
        today: cn('rounded-md bg-selection text-accent-link data-[selected=true]:rounded-none', defaultClassNames.today),
        outside: cn('text-muted-foreground aria-selected:text-muted-foreground', defaultClassNames.outside),
        disabled: cn('text-muted-foreground opacity-50', defaultClassNames.disabled),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />,
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === 'left') return <ChevronLeft className={cn('size-4', className)} {...props} />
          if (orientation === 'right') return <ChevronRight className={cn('size-4', className)} {...props} />
          return <ChevronDown className={cn('size-4', className)} {...props} />
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => (
          <td {...props}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'relative flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal focus-visible:z-10 data-[range-end=true]:rounded-full data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-full [&>span]:text-xs [&>span]:opacity-70',
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  )
}

function Calendar({expandable=false,...props}:React.ComponentProps<typeof CalendarGrid> & {expandable?:boolean}) {
  const [month, setMonth] = React.useState(props.defaultMonth)
  const [open, setOpen] = React.useState(false)
  const dialog = React.useRef<HTMLDialogElement>(null)
  if (!expandable) return <CalendarGrid {...props} />
  const current = props.month ?? month
  const onMonthChange = (next:Date) => { setMonth(next); props.onMonthChange?.(next) }
  return <div>
    <CalendarGrid {...props} month={current} onMonthChange={onMonthChange} />
    <Button variant="ghost" onClick={()=>{setOpen(true);dialog.current?.showModal()}}>На весь экран</Button>
    <dialog ref={dialog} aria-label="Календарь" className="m-0 h-dvh w-screen max-h-none max-w-none bg-background text-foreground" onClose={()=>setOpen(false)}>
      <div className="grid min-h-full place-content-center justify-items-center gap-3">
        <Button variant="neutral" onClick={()=>dialog.current?.close()}>Свернуть</Button>
        {open && <CalendarGrid {...props} id={undefined} month={current} onMonthChange={onMonthChange} className={cn(props.className,'[--cell-size:min(12vw,10dvh)]')} />}
      </div>
    </dialog>
  </div>
}

export { Calendar, CalendarDayButton }
