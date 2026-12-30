import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { composeClient } from '../tools/compose.mjs'
import { parseTranslationMemory, validateDictionary } from '../tools/data.mjs'
import { PACKAGE_ID, LANGUAGE, inject, apply, registerTurkish } from '../src/client.js'

const root = path.resolve(import.meta.dirname, '..')
const sample = Object.freeze({
  alpha: Object.freeze({ one: 'Bir' }),
  chat: Object.freeze({ greeting: 'Merhaba {name}', separator: ' ', omittedPrefix: '' }),
  common: Object.freeze({ cancel: 'İptal' }),
})

/**
 * A deliberately small test double that records ownership like the locale
 * API. It is not DSH. The opt-in official-runtime test covers the real class.
 */
function fakeLocale(initial = 'en') {
  const catalog = new Map([['zh', Object.freeze({ id: 'zh', fallback: 'en' })], ['en', Object.freeze({ id: 'en' })]])
  const dictionaries = new Map()
  const calls = []
  let active = initial
  const locale = {
    addLanguage(input) {
      calls.push(['addLanguage', input.id])
      if (catalog.has(input.id)) throw new Error(`locale "${input.id}" is already registered`)
      if (!catalog.has(input.fallback)) throw new Error('missing fallback')
      const language = Object.freeze({ ...input, fallback: input.fallback.toLowerCase() })
      catalog.set(input.id, language)
      return () => {
        if (catalog.get(input.id) !== language) return
        catalog.delete(input.id)
        if (active === input.id) active = 'en'
      }
    },
    register(namespace, id, dictionary) {
      calls.push(['register', namespace, id, dictionary])
      const key = namespace + '/' + id
      if (dictionaries.has(key)) throw new Error(`locale namespace "${namespace}" already has locale "${id}"`)
      dictionaries.set(key, dictionary)
      return () => {
        if (dictionaries.get(key) === dictionary) dictionaries.delete(key)
      }
    },
  }
  return {
    locale, catalog, dictionaries, calls,
    get active() { return active },
    activate(id) { if (!catalog.has(id)) throw new Error('unavailable locale ' + id); active = id },
    text(namespace, key) { return dictionaries.get(namespace + '/' + active)?.[key] },
  }
}

test('the public browser entry exports its identity and declares only the locale service', () => {
  assert.equal(PACKAGE_ID, 'dsh-locale-tr-community')
  assert.deepEqual(LANGUAGE, { id: 'tr', label: 'Türkçe', fallback: 'en' })
  assert.ok(Object.isFrozen(LANGUAGE))
  assert.deepEqual(inject, ['locale'])
})

test('registration adds one language and all dictionaries; disposal is ordered, idempotent and ownership-based', () => {
  const fake = fakeLocale('zh')
  const dispose = registerTurkish(fake.locale, sample)
  assert.equal(fake.calls[0][0], 'addLanguage')
  assert.deepEqual(fake.calls.slice(1).map(call => call.slice(0, 3)), [
    ['register', 'alpha', 'tr'], ['register', 'chat', 'tr'], ['register', 'common', 'tr'],
  ])
  assert.equal(fake.calls.at(-1)[3], sample.common, 'the string map is registered directly')
  assert.equal(fake.active, 'zh', 'installing must not switch the current language')
  fake.activate('tr')
  assert.equal(fake.text('alpha', 'one'), 'Bir')
  assert.equal(fake.text('chat', 'greeting'), 'Merhaba {name}')
  assert.equal(fake.text('chat', 'separator'), ' ', 'literal space is a real value')
  assert.equal(fake.text('chat', 'omittedPrefix'), '', 'empty string is a real value and must not be pruned')
  assert.equal(fake.dictionaries.size, 3)
  dispose()
  assert.equal(fake.catalog.has('tr'), false)
  assert.equal(fake.dictionaries.size, 0)
  assert.equal(fake.catalog.has('zh'), true)
  assert.equal(fake.catalog.has('en'), true)
  dispose()
  assert.equal(fake.dictionaries.size, 0)
})

test('an existing Turkish language is never claimed, overwritten or removed', () => {
  const fake = fakeLocale()
  const original = Object.freeze({ id: 'tr', label: 'Başka paket', fallback: 'en' })
  fake.catalog.set('tr', original)
  assert.throws(() => registerTurkish(fake.locale, sample), /already registered/)
  assert.equal(fake.catalog.get('tr'), original)
  assert.equal(fake.calls.some(call => call[0] === 'register'), false)
  assert.equal(fake.dictionaries.size, 0)
})

test('a mid-install collision rolls back only the registrations made by this call', () => {
  const fake = fakeLocale('en')
  const foreign = Object.freeze({ greeting: 'Başka paket' })
  fake.dictionaries.set('chat/tr', foreign)
  assert.throws(() => registerTurkish(fake.locale, sample), /already has locale "tr"/)
  assert.equal(fake.catalog.has('tr'), false, 'the language added by this call is removed')
  assert.equal(fake.dictionaries.has('alpha/tr'), false, 'earlier registrations are rolled back')
  assert.equal(fake.dictionaries.has('common/tr'), false, 'later registrations were never attempted')
  assert.equal(fake.dictionaries.get('chat/tr'), foreign, 'the foreign dictionary is untouched')
  assert.equal(fake.dictionaries.size, 1)
})

test('cleanup continues when one disposer throws and the original installation error is preserved', () => {
  const fake = fakeLocale()
  const originalRegister = fake.locale.register
  fake.locale.register = function (namespace, id, dictionary) {
    if (namespace === 'common') throw new Error('install failed here')
    const dispose = originalRegister.call(this, namespace, id, dictionary)
    if (namespace === 'alpha') return () => { dispose(); throw new Error('disposer failed') }
    return dispose
  }
  assert.throws(() => registerTurkish(fake.locale, sample), /install failed here/)
  assert.equal(fake.dictionaries.has('alpha/tr'), false, 'a failing disposer must not prevent the others from running')
  assert.equal(fake.catalog.has('tr'), false)
  assert.equal(fake.dictionaries.size, 0)
})

test('invalid payloads and an unavailable service fail before mutating locale state', () => {
  const unsafe = JSON.parse('{"__proto__":"gölge"}')
  const badPayloads = [null, undefined, [], {}, { common: {} }, { common: [] }, { common: null },
    { common: { cancel: 1 } }, { common: { cancel: null } }, { common: { '': 'boş' } }, { common: { '   ': 'boşluk' } },
    { common: unsafe }, { common: { constructor: 'x' } }, { '../common': { cancel: 'İptal' } }, { 'common space': { cancel: 'İptal' } }]
  for (const payload of badPayloads) {
    const fake = fakeLocale()
    assert.throws(() => registerTurkish(fake.locale, payload), TypeError)
    assert.deepEqual(fake.calls, [], 'no service method may be called for an invalid payload')
    assert.equal(fake.catalog.has('tr'), false)
  }
  for (const service of [undefined, null, {}, { addLanguage() {} }, { register() {} }]) {
    assert.throws(() => registerTurkish(service, sample), /locale service is unavailable/)
  }
})

test('the plugin context uses exactly one Cordis effect with an idempotent cleanup', () => {
  const fake = fakeLocale()
  const effects = []
  const ctx = { locale: fake.locale, effect(factory, label) { effects.push({ label, dispose: factory() }); return effects.at(-1) } }
  apply(ctx, sample)
  assert.equal(effects.length, 1)
  assert.match(effects[0].label, /^dsh-locale-tr-community:/)
  assert.equal(fake.catalog.has('tr'), true)
  effects[0].dispose()
  effects[0].dispose()
  assert.equal(fake.catalog.has('tr'), false)
  assert.equal(fake.dictionaries.size, 0)
})

test('the checked-in browser bundle is reproducible and loads without importing any runtime module', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const rows = parseTranslationMemory(fs.readFileSync(path.join(root, 'data/core/en-tr.jsonl'), 'utf8'))
  const { dictionaries, report } = validateDictionary(rows)
  const source = fs.readFileSync(path.join(root, 'src/client.js'), 'utf8')
  const first = composeClient(manifest.name, source, dictionaries)
  const second = composeClient(manifest.name, source, dictionaries)
  assert.equal(first.code, second.code, 'composition is deterministic')
  assert.equal(first.code, fs.readFileSync(path.join(root, 'lib/client.js'), 'utf8'), 'checked-in bundle is up to date with source and data')
  assert.equal(JSON.stringify(dictionaries).includes('\u2028'), false)
  assert.equal(JSON.stringify(dictionaries).includes('\u2029'), false)
  assert.throws(() => composeClient(manifest.name, 'import x from "x"\nexport const a = x\n', dictionaries), /cannot contain/)

  const registrations = []
  new Function('window', first.code)({ __ModuleLoader__: { load(value) { registrations.push(value) } } })
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].id, PACKAGE_ID)
  const blocked = id => { throw new Error('runtime import attempted: ' + id) }
  const built = registrations[0].factory(blocked)
  assert.equal(built.PACKAGE_ID, PACKAGE_ID)
  assert.deepEqual(built.LANGUAGE, LANGUAGE)
  assert.deepEqual(built.inject, inject)
  const fake = fakeLocale()
  const effects = []
  built.apply({ locale: fake.locale, effect(factory) { effects.push(factory()); return effects.at(-1) } })
  assert.equal(fake.catalog.has('tr'), true)
  assert.equal(fake.dictionaries.size, 91)
  let total = 0
  for (const row of rows) {
    assert.equal(fake.dictionaries.get(row.namespace + '/tr')[row.key], row.target, 'row ' + row.namespace + '/' + row.key)
    total++
  }
  assert.equal(total, 5552)
  assert.equal(report.namespaces, 91)
  effects[0]()
  assert.equal(fake.catalog.has('tr'), false)
  assert.equal(fake.dictionaries.size, 0)
})
test('cleanup calls each foreign disposer once even if reentered or repeated', () => {
  const calls = []
  const dispose = registerTurkish({
    addLanguage: () => () => calls.push('language'),
    register: name => () => {
      calls.push(name)
      if (calls.length === 1) dispose()
    },
  }, sample)
  dispose()
  dispose()
  assert.deepEqual(calls, [...Object.keys(sample).reverse(), 'language'])
})
