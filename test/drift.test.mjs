import test from 'node:test'
import assert from 'node:assert/strict'
import { compare } from '../tools/drift.mjs'

const rows = ['same', 'changed', 'gone'].map(key => ({ namespace: 'chat', key, source: key }))
rows.push({ namespace: 'optional', key: 'hidden', source: 'hidden' })

test('compare English source by namespace and key without treating unloaded modules as deleted', () => {
  const snapshot = { chat: { same: 'same', changed: 'new', extra: '' }, another: { same: 'same' } }
  assert.deepEqual(compare(rows, snapshot), {
    added: ['another/same', 'chat/extra'], changed: ['chat/changed'],
    removed: ['chat/gone'], unobserved: ['optional'],
  })
})

test('incomplete or malformed snapshots cannot pass silently', () => {
  for (const input of [{}, { chat: [] }, { chat: {} }, { chat: { key: 3 } }, { unrelated: { a: 'a' } }]) {
    assert.throws(() => compare(rows, input), /snapshot/)
  }
})
