import { asc, eq } from 'drizzle-orm'
import type { Item, ItemInput, ItemPatch } from '../shared/schemas'
import { items } from './db/schema'
import type { Store } from './store'
import type { openDb } from './db'

type Db = Awaited<ReturnType<typeof openDb>>

export async function createSqliteStore(db: Db, seed: Item[] = []): Promise<Store> {
  if ((await db.select({ id: items.id }).from(items)).length === 0 && seed.length > 0) {
    await db.insert(items).values(seed)
  }

  return {
    async list() {
      return db.select().from(items).orderBy(asc(items.id))
    },
    async create(input: ItemInput) {
      const [row] = await db
        .insert(items)
        .values({ ...input, done: false, createdAt: new Date().toISOString() })
        .returning()
      return row
    },
    async update(id: number, patch: ItemPatch) {
      if (Object.keys(patch).length === 0) {
        const [row] = await db.select().from(items).where(eq(items.id, id))
        return row
      }

      const [row] = await db.update(items).set(patch).where(eq(items.id, id)).returning()
      return row
    },
    async remove(id: number) {
      const rows = await db.delete(items).where(eq(items.id, id)).returning({ id: items.id })
      return rows.length > 0
    },
  }
}
