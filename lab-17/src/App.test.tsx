import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'
import { server } from '../tests/server'
import { App } from './App'

describe('App', () => {
  test('показує індикатор завантаження, а після відповіді сервера — дванадцять книжок', async () => {
    render(<App />)

    expect(screen.getByText('Завантажуємо книжки…')).toBeInTheDocument()

    const articles = await screen.findAllByRole('article')
    expect(articles).toHaveLength(12)
    expect(screen.queryByText('Завантажуємо книжки…')).not.toBeInTheDocument()
  })

  test('пошук залишає лише відповідні книжки та показує повідомлення, якщо нічого не знайдено', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')

    const searchInput = screen.getByRole('searchbox', {
      name: /Пошук за назвою або автором/i,
    })
    await user.type(searchInput, 'космос')

    const filtered = screen.getAllByRole('article')
    expect(filtered).toHaveLength(1)
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, 'НеіснуючаКнигаXYZ')

    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument()
  })

  test('обраний жанр залишає в списку лише книжки цього жанру', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')

    const genreSelect = screen.getByLabelText('Жанр')
    await user.selectOptions(genreSelect, 'Наука')

    const scienceBooks = screen.getAllByRole('article')
    expect(scienceBooks.length).toBeGreaterThan(0)
    expect(scienceBooks.length).toBeLessThan(12)

    for (const card of scienceBooks) {
      expect(within(card).getByText('Наука')).toBeInTheDocument()
    }
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()

    await user.selectOptions(genreSelect, 'Усі жанри')
    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  test('пошук за автором і вибір жанру працюють одночасно', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')

    const searchInput = screen.getByRole('searchbox', {
      name: /Пошук за назвою або автором/i,
    })
    const genreSelect = screen.getByLabelText('Жанр')

    await user.type(searchInput, 'Саган')
    await user.selectOptions(genreSelect, 'Наука')

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()

    await user.selectOptions(genreSelect, 'Роман')

    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument()
  })

  test('натискання «В обране» змінює лічильник у шапці та стан кнопки', async () => {
    const user = userEvent.setup()
    render(<App />)

    const cosmosCard = await screen.findByRole('article', { name: 'Космос' })
    expect(screen.getByText('Обране: 0')).toBeInTheDocument()

    const favoriteButton = within(cosmosCard).getByRole('button', {
      name: /В обране/i,
      pressed: false,
    })

    await user.click(favoriteButton)
    expect(screen.getByText('Обране: 1')).toBeInTheDocument()
    expect(
      within(cosmosCard).getByRole('button', {
        name: /В обране/i,
        pressed: true,
      }),
    ).toBeInTheDocument()

    await user.click(favoriteButton)
    expect(screen.getByText('Обране: 0')).toBeInTheDocument()
    expect(
      within(cosmosCard).getByRole('button', {
        name: /В обране/i,
        pressed: false,
      }),
    ).toBeInTheDocument()
  })

  test('додавання кількох книжок в обране коректно змінює лічильник у шапці', async () => {
    const user = userEvent.setup()
    render(<App />)

    const [firstCard, secondCard] = await screen.findAllByRole('article')
    expect(screen.getByText('Обране: 0')).toBeInTheDocument()

    await user.click(
      within(firstCard).getByRole('button', {
        name: /В обране/i,
        pressed: false,
      }),
    )
    expect(screen.getByText('Обране: 1')).toBeInTheDocument()

    await user.click(
      within(secondCard).getByRole('button', {
        name: /В обране/i,
        pressed: false,
      }),
    )
    expect(screen.getByText('Обране: 2')).toBeInTheDocument()
    expect(
      within(firstCard).getByRole('button', {
        name: /В обране/i,
        pressed: true,
      }),
    ).toBeInTheDocument()

    await user.click(
      within(firstCard).getByRole('button', {
        name: /В обране/i,
        pressed: true,
      }),
    )
    expect(screen.getByText('Обране: 1')).toBeInTheDocument()
  })

  test('при помилці сервера показує повідомлення і повторно завантажує книжки по кнопці «Спробувати ще»', async () => {
    server.use(
      http.get('/api/books', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )

    const user = userEvent.setup()
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/Не вдалося завантажити книжки/i)

    await user.click(screen.getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findAllByRole('article')).toHaveLength(12)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('надсилання форми пропозиції відправляє дані на сервер і показує подяку', async () => {
    let sentPayload: unknown = null
    server.use(
      http.post(
        '/api/suggestions',
        async ({ request }) => {
          sentPayload = await request.json()
          return HttpResponse.json({ ok: true }, { status: 201 })
        },
        { once: true },
      ),
    )

    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')

    await user.type(screen.getByLabelText('Назва'), 'Гіперіон')
    await user.type(screen.getByLabelText('Автор'), 'Ден Сіммонс')
    await user.type(screen.getByLabelText('Ваш email'), 'user@example.com')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Дякуємо! Ми розглянемо вашу пропозицію.',
    )
    expect(sentPayload).toEqual({
      title: 'Гіперіон',
      author: 'Ден Сіммонс',
      email: 'user@example.com',
    })
  })

  test('при помилці сервера під час надсилання форми показує повідомлення про помилку', async () => {
    server.use(
      http.post(
        '/api/suggestions',
        () => new HttpResponse(null, { status: 500 }),
        { once: true },
      ),
    )

    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')

    await user.type(screen.getByLabelText('Назва'), 'Гіперіон')
    await user.type(screen.getByLabelText('Автор'), 'Ден Сіммонс')
    await user.type(screen.getByLabelText('Ваш email'), 'user@example.com')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося надіслати. Спробуйте ще раз.')
  })

  test('після завантаження книжок axe-core не знаходить порушень доступності', async () => {
    const { container } = render(<App />)

    await screen.findAllByRole('article')

    const results = await axe.run(container)
    expect(results.violations).toEqual([])
  })
})
