import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as Kit from '@/index'

describe('form and feedback primitives', () => {
  it('exports the seven new primitive families from the package entry point', () => {
    expect(Object.keys(Kit)).toEqual(expect.arrayContaining([
      'Field', 'Switch', 'Slider', 'Alert', 'AlertDialog', 'Progress', 'Spinner',
    ]))
  })

  it('associates the field label, help and validation message with an Input', () => {
    render(
      <Kit.Field invalid>
        <Kit.FieldLabel>Рабочая почта</Kit.FieldLabel>
        <Kit.Input type="email" />
        <Kit.FieldDescription>Используйте почту проекта.</Kit.FieldDescription>
        <Kit.FieldError match>Введите почту.</Kit.FieldError>
      </Kit.Field>,
    )

    const input = screen.getByRole('textbox', { name: 'Рабочая почта' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Используйте почту проекта. Введите почту.')
  })

  it('submits the switch value with a native form only while checked', () => {
    render(
      <form aria-label="Настройки">
        <Kit.Switch aria-label="Уведомления" name="notifications" value="enabled" />
      </form>,
    )

    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Настройки' })
    const control = screen.getByRole('switch', { name: 'Уведомления' })
    expect(new FormData(form).has('notifications')).toBe(false)
    fireEvent.click(control)
    expect(control).toBeChecked()
    expect(new FormData(form).get('notifications')).toBe('enabled')
  })

  it('gives each range thumb its own accessible name and value', () => {
    render(
      <Kit.Slider defaultValue={[25, 75]}>
        <Kit.SliderControl>
          <Kit.SliderTrack><Kit.SliderIndicator /></Kit.SliderTrack>
          <Kit.SliderThumb index={0} getAriaLabel={() => 'Минимум'} />
          <Kit.SliderThumb index={1} getAriaLabel={() => 'Максимум'} />
        </Kit.SliderControl>
      </Kit.Slider>,
    )

    expect(screen.getByRole('slider', { name: 'Минимум' })).toHaveValue('25')
    expect(screen.getByRole('slider', { name: 'Максимум' })).toHaveValue('75')
  })

  it('opens a named alert dialog and restores focus after cancellation', async () => {
    render(
      <Kit.AlertDialog>
        <Kit.AlertDialogTrigger>Удалить</Kit.AlertDialogTrigger>
        <Kit.AlertDialogContent>
          <Kit.AlertDialogTitle>Удалить проект?</Kit.AlertDialogTitle>
          <Kit.AlertDialogDescription>Проект будет удалён из списка.</Kit.AlertDialogDescription>
          <Kit.AlertDialogCancel>Отмена</Kit.AlertDialogCancel>
        </Kit.AlertDialogContent>
      </Kit.AlertDialog>,
    )

    const trigger = screen.getByRole('button', { name: 'Удалить' })
    trigger.focus()
    fireEvent.click(trigger)
    expect(screen.getByRole('alertdialog', { name: 'Удалить проект?' })).toHaveAccessibleDescription('Проект будет удалён из списка.')
    fireEvent.click(screen.getByRole('button', { name: 'Отмена' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('exposes a progress value only when completion is known', () => {
    const { rerender } = render(<Kit.Progress aria-label="Загрузка" value={45} />)
    expect(screen.getByRole('progressbar', { name: 'Загрузка' })).toHaveAttribute('aria-valuenow', '45')

    rerender(<Kit.Progress aria-label="Загрузка" value={null} />)
    expect(screen.getByRole('progressbar', { name: 'Загрузка' })).not.toHaveAttribute('aria-valuenow')
  })

  it('announces a labelled spinner and hides a decorative spinner', () => {
    const { rerender } = render(<Kit.Spinner />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    rerender(<Kit.Spinner label="Сохранение" />)
    expect(screen.getByRole('status')).toHaveTextContent('Сохранение')
  })
})
