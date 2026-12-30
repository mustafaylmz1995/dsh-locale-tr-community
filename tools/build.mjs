// Build the installable browser entry from reviewed translation memory.
// Requires only Node.js built-ins. No runtime dependencies and no install scripts.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { parseTranslationMemory, validateDictionary } from './data.mjs'
import { composeClient } from './compose.mjs'
import { PACKAGE_FILES } from './package-files.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const rows = parseTranslationMemory(fs.readFileSync(path.join(root, 'data/core/en-tr.jsonl'), 'utf8'))
const { dictionaries, report } = validateDictionary(rows)
const { code, digest } = composeClient(manifest.name, fs.readFileSync(path.join(root, 'src/client.js'), 'utf8'), dictionaries)
const out = path.join(root, 'lib', 'client.js')
const temp = out + '.tmp'
fs.writeFileSync(temp, code, 'utf8')
fs.renameSync(temp, out)
// Record the reviewed distribution inputs so a release check can detect a
// single altered member, including documentation and license sidecars.
// build-info.json cannot hash itself; the external release checksum anchors it.
const members = {}
for (const relative of PACKAGE_FILES) {
  if (relative === 'build-info.json') continue
  const data = fs.readFileSync(path.join(root, ...relative.split('/')))
  if (!data.length) throw new Error('cannot record an empty package input: ' + relative)
  members[relative] = crypto.createHash('sha256').update(data).digest('hex')
}
const buildInfo = {
  schema: 'dsh-locale-tr-community/build-v1',
  package: manifest.name,
  version: manifest.version,
  bundle: { file: 'lib/client.js', bytes: Buffer.byteLength(code), sha256: digest },
  ...report,
  members,
  compatibilityClaim: 'Locale API and packaging only; not tested inside a running DSH GUI by this build.',
}
fs.writeFileSync(path.join(root, 'build-info.json'), JSON.stringify(buildInfo, null, 2) + '\n', 'utf8')
console.log(JSON.stringify(buildInfo, null, 2))
