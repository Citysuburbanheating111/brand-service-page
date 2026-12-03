// Local review server: next dev on port 3010 with drafts shown (LOCAL_SHOW_DRAFTS=1). The Viewer token is read
// from .env.local, or from the service pages worktree when .env.local has none yet. It is never printed.
import {existsSync, readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

// Run from the app folder, wherever this is started from.
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'))

const read = (f, name) => {
  if (!existsSync(f)) return ''
  const line = readFileSync(f, 'utf8').split(/\r?\n/).find((l) => l.startsWith(`${name}=`))
  const v = line ? line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '') : ''
  return /^(PASTE|paste|your_)/.test(v) ? '' : v
}
// LOCAL_SHOW_DRAFTS=0 shows published pages only, exactly as visitors see them.
const env = {...process.env, LOCAL_SHOW_DRAFTS: process.env.LOCAL_SHOW_DRAFTS ?? '1'}
for (const f of ['.env.local', 'C:/work/cs-sp-brand-live/.env.local']) {
  const t = read(f, 'SANITY_API_READ_TOKEN') || read(f, 'SANITY_API_WRITE_TOKEN')
  if (t) { env.SANITY_API_READ_TOKEN = t; break }
}
if (!env.SANITY_API_READ_TOKEN) console.warn('No Sanity token found: drafts will not load.')
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', process.env.PORT || '3010'], {stdio: 'inherit', env})
child.on('exit', (code) => process.exit(code ?? 0))
