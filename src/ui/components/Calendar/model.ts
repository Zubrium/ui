export type Appointment = {
  id: string
  title: string
  start: string
  end: string
  zone: string
  allDay: boolean
  rule?: string
  exclude?: string[]
}

export type CalendarEdit = {
  action: 'save' | 'delete'
  event: Appointment
  scope: 'series' | 'occurrence'
  originalStart?: string
}
