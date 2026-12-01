import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

export async function openDb(path = process.env.DATABASE_PATH ?? './data/app.db') {
  const resolvedPath = resolve(path)
  await mkdir(dirname(resolvedPath), { recursive: true })

  const db = drizzle(createClient({ url: pathToFileURL(resolvedPath).href }))
  await migrate(db, { migrationsFolder: './drizzle' })
  return db
}
