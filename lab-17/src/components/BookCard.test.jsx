import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { GENRE_LABELS } from '../genres'
import { BookCard } from './BookCard'

const [sampleGenreKey, sampleGenreLabel] = Object.entries(GENRE_LABELS)[0]

const BOOK = {
  id: 'book-42',
  title: 'Соляріс',
  author: 'Станіслав Лем',
  year: 1961,
  genre: sampleGenreKey,
}

describe('BookCard', () => {
  test('відображає назву як заголовок, автора, рік видання та жанр', () => {
    render(
      <BookCard book={BOOK} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(screen.getByRole('article', { name: 'Соляріс' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Соляріс' })).toBeInTheDocument()
    expect(screen.getByText(/Станіслав Лем/)).toBeInTheDocument()
    expect(screen.getByText(/1961/)).toBeInTheDocument()
    expect(screen.getByText(sampleGenreLabel)).toBeInTheDocument()
  })

  test('кнопка «В обране» відображає стан isFavorite через aria-pressed', () => {
    const onToggleFavorite = vi.fn()
    const { rerender } = render(
      <BookCard
        book={BOOK}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    expect(
      screen.getByRole('button', { name: /В обране/i, pressed: false }),
    ).toBeInTheDocument()

    rerender(
      <BookCard
        book={BOOK}
        isFavorite={true}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    expect(
      screen.getByRole('button', { name: /В обране/i, pressed: true }),
    ).toBeInTheDocument()
  })

  test('натискання кнопки «В обране» викликає onToggleFavorite з id книжки', async () => {
    const user = userEvent.setup()
    const onToggleFavorite = vi.fn()

    render(
      <BookCard
        book={BOOK}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /В обране/i, pressed: false }),
    )

    expect(onToggleFavorite).toHaveBeenCalledTimes(1)
    expect(onToggleFavorite).toHaveBeenCalledWith('book-42')
  })
})
