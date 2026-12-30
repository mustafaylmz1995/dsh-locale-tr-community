import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseTranslationMemory } from './data.mjs'

// A profile need not load every optional plugin. Only compare observed namespaces.
export function compare(rows, snapshot) {
  const valid = value => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length
  if (!valid(snapshot) || !rows.some(row => Object.hasOwn(snapshot, row.namespace))) {
    throw new Error('empty or unrelated snapshot')
  }
  const unobserved = new Set()
  const remaining = new Map()
  for (const [namespace, dict] of Object.entries(snapshot)) {
    if (!valid(dict)) throw new Error('invalid snapshot dictionary: ' + namespace)
    for (const [key, value] of Object.entries(dict)) {
      if (typeof value !== 'string') throw new Error('invalid snapshot text: ' + key)
      remaining.set(namespace + '/' + key, value)
    }
  }
  const removed = [], changed = []
  for (const { namespace, key, source } of rows) {
    if (!Object.hasOwn(snapshot, namespace)) {
      unobserved.add(namespace)
      continue
    }
    const id = namespace + '/' + key
    if (!remaining.has(id)) removed.push(id)
    else if (remaining.get(id) !== source) changed.push(id)
    remaining.delete(id)
  }
  return { added: [...remaining.keys()].sort(), changed: changed.sort(), removed: removed.sort(), unobserved: [...unobserved].sort() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = parseTranslationMemory(fs.readFileSync(new URL('../data/core/en-tr.jsonl', import.meta.url), 'utf8'))
  const report = compare(rows, JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))
  const legacy = JSON.parse(fs.readFileSync(new URL('../data/core/legacy-keys.json', import.meta.url), 'utf8'))
  report.retainedForCompatibility = report.removed.filter(id => legacy.includes(id))
  report.removed = report.removed.filter(id => !legacy.includes(id))
  console.log(JSON.stringify(report, null, 2))
  if (report.added.length || report.changed.length || report.removed.length) process.exitCode = 1
}
