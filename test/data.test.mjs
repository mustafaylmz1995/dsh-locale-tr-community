import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { parseTranslationMemory, validateDictionary, verifyTranslationMemory } from '../tools/data.mjs'

const root = path.resolve(import.meta.dirname, '..')
const memoryPath = path.join(root, 'data/core/en-tr.jsonl')
const source = fs.readFileSync(memoryPath, 'utf8')
const rows = parseTranslationMemory(source)
const jsonl = entries => entries.map(entry => JSON.stringify(entry)).join('\n') + '\n'
const base = { namespace: 'common', key: 'example', source: 'Example {value}', target: 'Örnek {value}' }
const mutated = changes => [{ ...base, ...changes }]

test('the reviewed core memory has the stated coverage, digest and preserved intentional values', () => {
  const { report, dictionaries } = validateDictionary(rows)
  assert.equal(report.locale, 'tr')
  assert.equal(report.fallback, 'en')
  assert.equal(report.namespaces, 91)
  assert.equal(report.entries, 5552)
  assert.deepEqual(report.emptyOrWhitespaceTargets, [
    'chat/message.stepProcess.sharedPrefix',
    'pluginManager/sentenceSeparator',
    'schedule.catalog/cron.part.join',
    'schedule.manager/cron.part.join',
  ])
  assert.equal(report.sha256, '0dc25d37ee52c70e47ac72cc600e0ff2f693891965a881622187e81e2337e14b')
  assert.ok(Object.values(report.checks).every(value => value === true))
  assert.equal(Object.keys(dictionaries).length, 91)
  assert.equal(dictionaries.chat['message.stepProcess.sharedPrefix'], '')
  assert.equal(dictionaries.pluginManager.sentenceSeparator, ' ')
  assert.equal(dictionaries['schedule.catalog']['cron.part.join'], ' ')
  assert.equal(dictionaries['schedule.manager']['cron.part.join'], ' ')
  assert.equal(dictionaries.common.cancel, 'İptal')
  assert.equal(dictionaries.common.save, 'Kaydet')
  assert.equal(dictionaries.common.close, 'Kapat')
  assert.equal(dictionaries.common.copy, 'Kopyala')
  assert.equal(dictionaries.common['number.thousand'], '{value} B')
  assert.equal(dictionaries.common['markdown.truncatedCharacters'], '… {total} karakterden sonra kısaltıldı')
  assert.equal(dictionaries.settings['desktop.channel.title'], 'Güncelleme kanalı')
  assert.equal(verifyTranslationMemory(rows, 5552).entries, 5552)
  assert.throws(() => verifyTranslationMemory(rows, 5541), /unexpected translation count/)
  const separators = JSON.parse(fs.readFileSync(path.join(root, 'data/core/intentional-separators.json'), 'utf8'))
  assert.equal(separators.count, 4)
  assert.equal(separators.entries.length, 4)
  for (const entry of separators.entries) {
    assert.equal(dictionaries[entry.namespace][entry.key], entry.target)
    assert.equal(rows.find(row => row.namespace === entry.namespace && row.key === entry.key).source, entry.source)
  }
})

test('valid rows with reordered named placeholders are accepted and dictionary output is sorted and frozen', () => {
  const input = jsonl([
    { namespace: 'z', key: 'b', source: '{name}: {value}', target: '{value} → {name}' },
    { namespace: 'a', key: 'z', source: 'One', target: 'Bir' },
    { namespace: 'a', key: 'a', source: '{value} {value}', target: '{value} / {value}' },
  ])
  const parsed = parseTranslationMemory(input)
  assert.equal(parsed.length, 3)
  const { dictionaries, report } = validateDictionary(parsed)
  assert.deepEqual(Object.keys(dictionaries), ['a', 'z'])
  assert.deepEqual(Object.keys(dictionaries.a), ['a', 'z'])
  assert.ok(Object.isFrozen(dictionaries) && Object.isFrozen(dictionaries.a))
  assert.equal(Object.getPrototypeOf(dictionaries), null)
  assert.equal(report.entries, 3)
  assert.deepEqual(report.emptyOrWhitespaceTargets, [])
})

test('line format, field names, types, uniqueness and safe keys are enforced', () => {
  const rejects = (text, pattern) => assert.throws(() => parseTranslationMemory(text), pattern)
  rejects('', /end with a newline/)
  rejects('\ufeff' + jsonl([base]), /LF without BOM/)
  rejects(jsonl([base]).replace('\n', '\r\n'), /LF without BOM/)
  rejects(jsonl([base]).trimEnd(), /end with a newline/)
  rejects('{]\n', /invalid JSON on translation line 1/)
  rejects('[]\n', /non-object/)
  rejects('null\n', /non-object/)
  rejects(jsonl([{ namespace: 'common', key: 'x', target: 'x', source: 'x' }]), /unexpected fields/)
  rejects(jsonl([{ ...base, extra: true }]), /unexpected fields/)
  rejects(jsonl([{ namespace: 'common', key: 'x', source: 'x' }]), /unexpected fields/)
  rejects(jsonl([{ ...base, target: 5 }]), /non-string/)
  rejects(jsonl([{ ...base, namespace: ' ' }]), /unsafe translation key/)
  rejects(jsonl([{ ...base, key: '  ' }]), /unsafe translation key/)
  rejects(jsonl([{ ...base, key: '__proto__' }]), /unsafe translation key/)
  rejects(jsonl([{ ...base, key: 'constructor' }]), /unsafe translation key/)
  rejects(jsonl([{ ...base, namespace: 'prototype' }]), /unsafe translation key/)
  rejects(jsonl([base, base]), /duplicate translation key common\/example/)
  // The same key in a different namespace is a distinct entry.
  assert.equal(parseTranslationMemory(jsonl([base, { ...base, namespace: 'other' }])).length, 2)
})

test('targets cannot smuggle Han text, invisible direction controls or inconsistent named placeholders', () => {
  const rejects = (changes, pattern) => assert.throws(() => parseTranslationMemory(jsonl(mutated(changes))), pattern)
  rejects({ target: '取消' }, /untranslated Han character/)
  rejects({ target: 'Örnek {value} 取消' }, /untranslated Han character/)
  rejects({ source: 'Example\u200b', target: 'Örnek' }, /invisible\/control/)
  rejects({ target: 'Örnek\u202e' }, /invisible\/control/)
  rejects({ target: '\ufeffÖrnek {value}' }, /invisible\/control/)
  rejects({ target: 'Örnek\u2060 {value}' }, /invisible\/control/)
  rejects({ target: 'Örnek' }, /placeholder mismatch/)
  rejects({ target: 'Örnek {value} {value}' }, /placeholder mismatch/)
  rejects({ target: 'Örnek {değer}' }, /placeholder mismatch/)
  rejects({ source: '{count} {other}', target: '{other}' }, /placeholder mismatch/)
  // A literal dollar before a named placeholder is not a second placeholder.
  assert.equal(parseTranslationMemory(jsonl(mutated({ source: 'Cost ${value}', target: 'Tutar ${value} TL' }))).length, 1)
})

test('dictionary validation rejects empty input and unsupported namespace names', () => {
  assert.throws(() => validateDictionary([]), /must not be empty/)
  for (const namespace of ['../common', 'common space', '-leading']) {
    const parsed = parseTranslationMemory(jsonl([{ ...base, namespace }]))
    assert.throws(() => validateDictionary(parsed), /unsupported namespace name/)
  }
})

test('the upstream MIT notice in the clean project matches the preserved original blob', () => {
  const notice = fs.readFileSync(path.join(root, 'licenses/DeepSeek-DSH-MIT.txt'))
  assert.equal(notice.toString('utf8').split('\n')[0], 'MIT License')
  assert.match(notice.toString('utf8'), /Copyright \(c\) 2026 DeepSeek/)
  assert.equal(notice.length, 1065)
  assert.equal(crypto.createHash('sha256').update(notice).digest('hex'), 'ebb4f09972aee8608be255debaf78451a68e95c290f55c240dec2ecfa16ea6be')
})
