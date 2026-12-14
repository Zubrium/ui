import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Calendar } from '@/ui/components/Calendar'

describe('Calendar family', () => {
  it('uses the same calendar in a date-picker presentation', () => {
    render(
      <Calendar
        mode="single"
        presentation="popover"
        placeholder="Choose a date"
      />,
    )

    expect(screen.getByRole('button', { name: /choose a date/i })).toBeInTheDocument()
  })
})
