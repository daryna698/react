import { describe, expect, test } from 'vitest'
import { filterBooks } from './filterBooks'
import type { Book } from './types'

const BOOKS: Book[] = [
  {
    id: '1',
    title: 'Космос',
    author: 'Карл Саган',
    year: 1980,
    genre: 'science',
  },
  {
    id: '2',
    title: 'Коротка історія часу',
    author: 'Стівен Гокінг',
    year: 1988,
    genre: 'science',
  },
  {
    id: '3',
    title: 'Дюна',
    author: 'Френк Герберт',
    year: 1965,
    genre: 'fantasy',
  },
  {
    id: '4',
    title: 'Sapiens: Людина розумна',
    author: 'Ювал Ной Харарі',
    year: 2011,
    genre: 'history',
  },
]

const titlesOf = (books: readonly Book[]) => books.map((book) => book.title)

describe('filterBooks', () => {
  test('знаходить книжку за частиною назви', () => {
    const result = filterBooks(BOOKS, 'історія', 'all')

    expect(titlesOf(result)).toEqual(['Коротка історія часу'])
  })

  test('знаходить книжку за частиною імені автора', () => {
    const result = filterBooks(BOOKS, 'Герберт', 'all')

    expect(titlesOf(result)).toEqual(['Дюна'])
  })

  test('пошук не залежить від регістру та обрізає пробіли по краях', () => {
    expect(titlesOf(filterBooks(BOOKS, 'КОСМОС', 'all'))).toEqual(['Космос'])
    expect(titlesOf(filterBooks(BOOKS, '  саган  ', 'all'))).toEqual(['Космос'])
  })

  test('обраний жанр залишає лише книжки цього жанру', () => {
    const result = filterBooks(BOOKS, '', 'science')

    expect(titlesOf(result)).toEqual(['Космос', 'Коротка історія часу'])
  })

  test('пошук і жанр разом залишають лише книжки, які відповідають обом умовам', () => {
    const matchingBoth = filterBooks(BOOKS, 'Ко', 'science')
    const wrongGenre = filterBooks(BOOKS, 'Ко', 'fantasy')

    expect(titlesOf(matchingBoth)).toEqual(['Космос', 'Коротка історія часу'])
    expect(titlesOf(wrongGenre)).toEqual([])
  })

  test('порожній пошук і жанр all повертають усі книжки', () => {
    const result = filterBooks(BOOKS, '', 'all')

    expect(titlesOf(result)).toEqual([
      'Космос',
      'Коротка історія часу',
      'Дюна',
      'Sapiens: Людина розумна',
    ])
  })
})
