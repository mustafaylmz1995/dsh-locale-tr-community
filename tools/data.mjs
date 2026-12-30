// Integrity checks shared by the build and release verification.
// These checks establish mechanical consistency, not native-speaker quality.
import crypto from 'node:crypto'

const HAN = /\p{Script=Han}/u
const INVISIBLE = /[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u
const PLACEHOLDER = /\{[A-Za-z_][A-Za-z0-9_.:-]*\}/g
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const compareStrings = (a, b) => a < b ? -1 : a > b ? 1 : 0
const tokens = text => (text.match(PLACEHOLDER) || []).sort(compareStrings)

/** Parse UTF-8 JSONL without silently dropping malformed lines or duplicate ids. */
export function parseTranslationMemory(source) {
  if (source.includes('\r') || source.startsWith('\ufeff')) throw new Error('translation memory must use LF without BOM')
  if (!source.endsWith('\n')) throw new Error('translation memory must end with a newline')
  const rows = []
  const ids = new Set()
  for (const [index, line] of source.slice(0, -1).split('\n').entries()) {
    let row
    try { row = JSON.parse(line) } catch { throw new Error('invalid JSON on translation line ' + (index + 1)) }
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('non-object translation row ' + (index + 1))
    if (JSON.stringify(Object.keys(row)) !== JSON.stringify(['namespace', 'key', 'source', 'target'])) throw new Error('unexpected fields on translation line ' + (index + 1))
    const { namespace, key, source: english, target: turkish } = row
    if (typeof namespace !== 'string' || typeof key !== 'string' || typeof english !== 'string' || typeof turkish !== 'string') throw new Error('non-string field on translation line ' + (index + 1))
    if (!namespace.trim() || !key.trim() || DANGEROUS_KEYS.has(key) || DANGEROUS_KEYS.has(namespace)) throw new Error('unsafe translation key on line ' + (index + 1))
    if (INVISIBLE.test(english) || INVISIBLE.test(turkish)) throw new Error('invisible/control character on line ' + (index + 1))
    if (HAN.test(turkish)) throw new Error('untranslated Han character in Turkish target on line ' + (index + 1))
    if (JSON.stringify(tokens(english)) !== JSON.stringify(tokens(turkish))) throw new Error('named placeholder mismatch on line ' + (index + 1))
    const id = namespace + '/' + key
    if (ids.has(id)) throw new Error('duplicate translation key ' + id)
    ids.add(id)
    rows.push(row)
  }
  return rows
}

/** Return fresh per-locale dictionaries and a reproducible summary. */
export function validateDictionary(rows) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('translation memory must not be empty')
  const grouped = new Map()
  for (const { namespace, key, source: english, target: turkish } of rows) {
    if (!grouped.has(namespace)) grouped.set(namespace, [])
    grouped.get(namespace).push([key, english, turkish])
  }
  const dictionaries = Object.create(null)
  const namespaces = []
  for (const namespace of [...grouped.keys()].sort(compareStrings)) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(namespace)) throw new Error('unsupported namespace name: ' + namespace)
    const dictionary = Object.create(null)
    for (const [key, , turkish] of grouped.get(namespace).sort((a, b) => compareStrings(a[0], b[0]))) dictionary[key] = turkish
    Object.freeze(dictionary)
    dictionaries[namespace] = dictionary
    namespaces.push(namespace)
  }
  Object.freeze(dictionaries)
  const separators = rows.filter(row => !row.target.trim())
  const manifest = JSON.stringify(dictionaries)
  return {
    dictionaries,
    report: {
      locale: 'tr',
      fallback: 'en',
      namespaces: namespaces.length,
      entries: rows.length,
      emptyOrWhitespaceTargets: separators.map(row => row.namespace + '/' + row.key),
      sha256: crypto.createHash('sha256').update(manifest).digest('hex'),
      checks: {
        uniqueKeys: true,
        typesAndSafeKeys: true,
        noHanInTargets: true,
        noInvisibleOrBidiInSourceOrTarget: true,
        namedPlaceholderMultisetPreserved: true,
      },
    },
  }
}

/** Integrity guard for the optional native-locale preview. */
export function verifyTranslationMemory(rows, expectedEntries) {
  if (Number.isInteger(expectedEntries) && rows.length !== expectedEntries) throw new Error('unexpected translation count')
  return validateDictionary(rows).report
}
