import { useEffect, useState } from 'preact/hooks'
import type { Item } from '../shared/schemas'
import { api } from './api'

export function App() {
  const [items, setItems] = useState<Item[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Kraft')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function ladeEintraege() {
    const neueEintraege = await api.list()
    setItems(neueEintraege)
  }

  useEffect(() => {
    ladeEintraege()
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function add(e: Event) {
    e.preventDefault()
    const saubererTitel = title.trim()
    const saubereKategorie = category.trim()

    if (!saubererTitel) {
      setError('Bitte gib einen Titel für deine Trainingseinheit ein.')
      return
    }

    try {
      setError('')
      await api.create({
        title: saubererTitel,
        category: saubereKategorie || 'Allgemein',
        note: '',
        difficulty: 3,
      })
      setTitle('')
      setCategory('Kraft')
      await ladeEintraege()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function toggleDone(item: Item) {
    try {
      setError('')
      await api.update(item.id, { done: !item.done })
      await ladeEintraege()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function remove(id: number) {
    try {
      setError('')
      await api.remove(id)
      await ladeEintraege()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <main class="mx-auto min-h-screen max-w-3xl p-4 sm:p-6">
      <header class="rounded-2xl bg-brand p-6 text-white shadow-lg">
        <p class="text-sm font-semibold uppercase tracking-widest text-green-100">Mein Trainingstagebuch</p>
        <h1 class="mt-1 text-3xl font-bold">Sportplan</h1>
        <p class="mt-2 text-green-50">Plane Übungen, setze Ziele und halte deinen Fortschritt fest.</p>
      </header>

      {error && (
        <p role="alert" class="mt-4 rounded-lg border border-red-200 bg-red-100 p-3 text-red-800">
          {error}
        </p>
      )}

      <form onSubmit={add} noValidate class="my-6 flex flex-col gap-3 sm:flex-row">
        <input
          class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-brand focus:ring-2 focus:ring-green-100"
          value={title}
          onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
          placeholder="Neue Übung, z. B. Kniebeugen"
          aria-label="Titel der Trainingseinheit"
        />
        <input
          class="rounded-lg border border-slate-300 bg-white p-3 sm:w-40"
          value={category}
          onInput={(e) => setCategory((e.target as HTMLInputElement).value)}
          placeholder="Kategorie"
          aria-label="Kategorie"
        />
        <button class="rounded-lg bg-brand px-5 py-3 font-semibold text-white shadow hover:bg-brand-dark">
          Hinzufügen
        </button>
      </form>

      {loading ? (
        <p class="py-8 text-center text-slate-500">Trainingseinheiten werden geladen …</p>
      ) : (
        <ul class="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              class="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleDone(item)}
                class="mt-1 size-5 accent-brand"
                aria-label={`${item.title} als erledigt markieren`}
              />
              <div class="min-w-0 flex-1">
                <span class="text-xs font-bold uppercase tracking-wide text-brand">{item.category}</span>
                <h2 class={`font-semibold ${item.done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                  {item.title}
                </h2>
                {item.note && <p class="text-sm text-slate-600">{item.note}</p>}
                <p class="mt-1 text-sm text-slate-600">Schwierigkeit: {item.difficulty}/5</p>
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                class="shrink-0 rounded border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Löschen
              </button>
            </li>
          ))}
          {items.length === 0 && !error && (
            <li class="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
              Noch keine Trainingseinheiten – lege deine erste Übung an.
            </li>
          )}
        </ul>
      )}
    </main>
  )
}
