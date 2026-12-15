import { describe, expect, it } from 'vitest'
import { createApp } from './app'
import { createMemoryStore } from './store'

describe('API', () => {
  const app = () =>
    createApp(
      createMemoryStore([
        { id: 1, title: 'Test', category: 'A', note: '', difficulty: 2, done: false, createdAt: '2026-01-01T00:00:00.000Z' },
      ]),
    )

  it('health liefert ok', async () => {
    const res = await app().request('/api/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })

  it('GET /api/items liefert die Einträge', async () => {
    const res = await app().request('/api/items')
    const body = (await res.json()) as unknown[]
    expect(body).toHaveLength(1)
  })

  it('POST legt einen Eintrag an (201)', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Neu' }),
    })
    expect(res.status).toBe(201)
    const body = (await res.json()) as { id: number; title: string; difficulty: number }
    expect(body).toMatchObject({ title: 'Neu', difficulty: 3 })
  })

  it('POST mit leerem Titel liefert 400', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' }),
    })
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({
      error: 'Ungültige Eingabe',
      details: expect.any(Array),
    })
  })

  it('PATCH ändert einen vorhandenen Eintrag', async () => {
    const res = await app().request('/api/items/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Aktualisiert', done: true, difficulty: 5 }),
    })
    expect(res.status).toBe(200)
    expect((await res.json()) as { title: string; done: boolean; difficulty: number }).toMatchObject({
      title: 'Aktualisiert',
      done: true,
      difficulty: 5,
    })
  })

  it('PATCH mit Schwierigkeit außerhalb von 1 bis 5 liefert 400', async () => {
    const res = await app().request('/api/items/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ difficulty: 6 }),
    })
    expect(res.status).toBe(400)
  })

  it('PATCH eines unbekannten Eintrags liefert 404', async () => {
    const res = await app().request('/api/items/9999', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true }),
    })
    expect(res.status).toBe(404)
  })

  it('DELETE löscht einen Eintrag ohne Antwortinhalt', async () => {
    const testApp = app()
    const res = await testApp.request('/api/items/1', { method: 'DELETE' })
    expect(res.status).toBe(204)
    expect(await res.text()).toBe('')

    const repeated = await testApp.request('/api/items/1', { method: 'DELETE' })
    expect(repeated.status).toBe(404)
  })

  it('DELETE eines unbekannten Eintrags liefert 404', async () => {
    const res = await app().request('/api/items/999', { method: 'DELETE' })
    expect(res.status).toBe(404)
  })

  it('DELETE mit ungültiger ID liefert 400', async () => {
    const res = await app().request('/api/items/abc', { method: 'DELETE' })
    expect(res.status).toBe(400)
  })
})
