import { useState } from 'react'
import { Calendar, Scheduler, type Appointment } from './index'
export default { title: 'Components/Planning' }
export const Expanded = {
  render: function Example() {
    const [date, set] = useState<Date>()
    return <Calendar expandable mode="single" selected={date} onSelect={set} />
  },
}
export const Schedule = {
  render: function Example() {
    const [events, set] = useState<Appointment[]>([
      {
        id: '1',
        title: 'Презентация',
        start: '2026-12-14T09:00:00Z',
        end: '2026-12-14T10:00:00Z',
        allDay: false,
        zone: 'Europe/Moscow',
      },
    ])
    return (
      <Scheduler
        events={events}
        initialDate="2026-12-14"
        zone="Europe/Moscow"
        onEdit={({ action, event, originalStart, scope }) => {
          const row = events.find((e) => e.id === event.id)
          if (row?.rule && scope === 'occurrence' && originalStart) {
            const next = events.map((e) =>
              e === row ? { ...row, exclude: [...(row.exclude ?? []), originalStart] } : e,
            )
            set(
              action === 'delete' ? next : [...next, { ...event, id: crypto.randomUUID(), rule: undefined }],
            )
          } else set([...events.filter((e) => e.id !== event.id), ...(action === 'save' ? [event] : [])])
        }}
      />
    )
  },
}
