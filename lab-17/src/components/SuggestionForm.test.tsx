import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { describe, expect, test, vi } from 'vitest'
import type { Suggestion } from '../types'
import { SuggestionForm } from './SuggestionForm'

describe('SuggestionForm', () => {
  test('після надсилання порожньої форми кожне поле невалідне і має текст помилки в описі', async () => {
    const user = userEvent.setup()
    const onSubmit = vi
      .fn<(suggestion: Suggestion) => Promise<void>>()
      .mockResolvedValue(undefined)

    render(<SuggestionForm onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    const titleInput = screen.getByLabelText('Назва')
    const authorInput = screen.getByLabelText('Автор')
    const emailInput = screen.getByLabelText('Ваш email')

    expect(titleInput).toBeInvalid()
    expect(titleInput).toHaveAccessibleDescription('Вкажіть назву книжки')

    expect(authorInput).toBeInvalid()
    expect(authorInput).toHaveAccessibleDescription('Вкажіть автора')

    expect(emailInput).toBeInvalid()
    expect(emailInput).toHaveAccessibleDescription('Вкажіть email')

    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('форму без автора або з некоректним email не надіслано', async () => {
    const user = userEvent.setup()
    const onSubmit = vi
      .fn<(suggestion: Suggestion) => Promise<void>>()
      .mockResolvedValue(undefined)

    render(<SuggestionForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Нейромант')
    await user.type(screen.getByLabelText('Ваш email'), 'invalid-email')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(screen.getByLabelText('Автор')).toBeInvalid()
    expect(screen.getByLabelText('Ваш email')).toBeInvalid()
    expect(screen.getByLabelText('Ваш email')).toHaveAccessibleDescription(
      'Email має містити символ @',
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('заповнена форма викликає onSubmit зі значеннями полів і показує подяку', async () => {
    const user = userEvent.setup()
    const onSubmit = vi
      .fn<(suggestion: Suggestion) => Promise<void>>()
      .mockResolvedValue(undefined)

    render(<SuggestionForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Фундація')
    await user.type(screen.getByLabelText('Автор'), 'Айзек Азімов')
    await user.type(screen.getByLabelText('Ваш email'), 'reader@example.com')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Фундація',
      author: 'Айзек Азімов',
      email: 'reader@example.com',
    })

    const thanks = await screen.findByRole('status')
    expect(thanks).toHaveTextContent('Дякуємо! Ми розглянемо вашу пропозицію.')
    expect(screen.getByLabelText('Назва')).toHaveValue('')
  })

  test('коли на формі показано помилки, axe-core не знаходить порушень доступності', async () => {
    const user = userEvent.setup()
    const onSubmit = vi
      .fn<(suggestion: Suggestion) => Promise<void>>()
      .mockResolvedValue(undefined)
    const { container } = render(<SuggestionForm onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))
    expect(screen.getByLabelText('Назва')).toBeInvalid()

    const results = await axe.run(container)
    expect(results.violations).toEqual([])
  })
})
