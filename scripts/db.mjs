// Local dev database helper: start/stop an embedded PostgreSQL instance.
// Usage: node scripts/db.mjs start|stop|create
import EmbeddedPostgres from 'embedded-postgres'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const DATA_DIR = resolve(process.cwd(), '.pgdata')
const DB_NAME = process.env.PGDATABASE || 'elty'
const PGUSER = process.env.PGUSER || 'postgres'
const PGPASSWORD = process.env.PGPASSWORD || 'postgres'
const PORT = Number(process.env.PGPORT || 5433)

const isRunning = async () => {
  try {
    const { Client } = await import('pg')
    const c = new Client({ port: PORT, user: PGUSER, password: PGPASSWORD })
    await c.connect()
    await c.end()
    return true
  } catch {
    return false
  }
}

const main = async () => {
  const cmd = process.argv[2] || 'start'
  mkdirSync(DATA_DIR, { recursive: true })
  const pg = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: PGUSER,
    password: PGPASSWORD,
    port: PORT,
    persistent: true,
  })

  if (cmd === 'create') {
    if (!(await isRunning())) {
      await pg.initialise()
      await pg.start()
      await pg.createDatabase(DB_NAME)
      await pg.stop()
    } else {
      const { Client } = await import('pg')
      const c = new Client({ port: PORT, user: PGUSER, password: PGPASSWORD })
      await c.connect()
      await c.query(`CREATE DATABASE ${DB_NAME}`).catch(() => {})
      await c.end()
    }
    console.log(`database "${DB_NAME}" ready on port ${PORT}`)
    return
  }

  if (cmd === 'stop') {
    if (await isRunning()) await pg.stop()
    console.log('stopped')
    return
  }

  // start
  if (await isRunning()) {
    console.log(`already running on :${PORT}`)
    return
  }
  if (!existsSync(resolve(DATA_DIR, 'PG_VERSION'))) {
    await pg.initialise()
    await pg.start()
    await pg.createDatabase(DB_NAME).catch(() => {})
  } else {
    await pg.start()
    // ensure db exists
    const { Client } = await import('pg')
    const c = new Client({ port: PORT, user: PGUSER, password: PGPASSWORD })
    await c.connect()
    await c.query(`CREATE DATABASE ${DB_NAME}`).catch(() => {})
    await c.end()
  }
  console.log(`postgres running on 127.0.0.1:${PORT}, db=${DB_NAME}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
