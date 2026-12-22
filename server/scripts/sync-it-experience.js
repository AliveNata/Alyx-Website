// Copies the IT role bullets from src/data/portfolio.js into the database, which
// is what the live site reads (seed.js skips tables that already have rows).
// Only `description` changes; every other field keeps its admin edits.
//
//   node scripts/sync-it-experience.js           show what would change
//   node scripts/sync-it-experience.js --apply   write it, all roles or none
//
// Prints the current bullets as JSON first, so they can be put back by hand.
// Run `npm run reindex` afterwards so the chatbot reads the new text.
import 'dotenv/config'
import { pool } from '../src/db.js'
import { experiencesIT } from '../../src/data/portfolio.js'

const apply = process.argv.includes('--apply')
const client = await pool.connect()
try {
  await client.query('BEGIN')
  for (const e of experiencesIT) {
    const { rows } = await client.query(
      `SELECT id, description FROM experiences WHERE exp_type = 'it' AND role = $1 AND company = $2 FOR UPDATE`,
      [e.role, e.company],
    )
    if (rows.length !== 1) throw new Error(`expected 1 row for "${e.role}" at "${e.company}", found ${rows.length}`)
    const { id, description } = rows[0]
    if (JSON.stringify(description) === JSON.stringify(e.description)) {
      console.log(`· ${e.role} already up to date`)
      continue
    }
    console.log(`${e.role} (id ${id}): ${description.length} -> ${e.description.length} bullets\n  before: ${JSON.stringify(description)}`)
    await client.query('UPDATE experiences SET description = $1 WHERE id = $2', [JSON.stringify(e.description), id])
  }
  await client.query(apply ? 'COMMIT' : 'ROLLBACK')
  console.log(apply ? '✓ saved' : 'Nothing saved. Run again with --apply to write it.')
} catch (err) {
  await client.query('ROLLBACK')
  console.error('! nothing saved:', err.message)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
