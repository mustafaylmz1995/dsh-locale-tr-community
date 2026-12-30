// Opt-in compatibility test against the LocaleRuntime shipped in a locally
// installed DSH. Nothing is copied into this repository and no profile, app,
// browser, storage or network is touched. The runtime is evaluated in memory.
//
//   DSH_LOCALE_RUNTIME=/path/to/@deepseek-ai/dsh-client-locale/lib/client.js \
//     npm test
//
// This is the official API class, not the Cordis browser host or a rendered
// GUI. Passing it supports API compatibility only.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const runtimePath = process.env.DSH_LOCALE_RUNTIME
const root = path.resolve(import.meta.dirname, '..')
const options = runtimePath
  ? {}
  : { skip: 'Set DSH_LOCALE_RUNTIME to an installed @deepseek-ai/dsh-client-locale/lib/client.js to run the official-runtime check.' }

function loadBrowserRegistration(file) {
  const registrations = []
  new Function('window', fs.readFileSync(file, 'utf8'))({ __ModuleLoader__: { load(value) { registrations.push(value) } } })
  assert.equal(registrations.length, 1, 'expected one loader registration in ' + path.basename(file))
  return registrations[0]
}

function officialExports(label) {
  // The official browser file also declares React-rendered settings UI. Its
  // LocaleRuntime class itself uses no DOM. Inert stand-ins are sufficient to
  // evaluate the module and obtain that exported class; they are not shipped.
  const inert = new Proxy(function () {}, {
    get: (_target, key) => key === '__esModule' ? true : () => ({}),
    apply: () => ({}),
    construct: () => ({}),
  })
  const requireStub = id => {
    if (id === 'react') return inert
    if (id === 'react/jsx-runtime') return inert
    return inert
  }
  const registration = loadBrowserRegistration(runtimePath)
  assert.equal(registration.id, '@deepseek-ai/dsh-client-locale')
  return registration.factory(requireStub)
}

function harness(official, settings = {}) {
  let stored = settings.preference
  const writes = []
  const subscribers = new Set()
  const host = {
    getSnapshot() { return stored === undefined ? { value: undefined } : { value: { preference: stored } } },
    set(field, value) {
      assert.equal(field, 'preference')
      writes.push(value)
      stored = value
      for (const fn of [...subscribers]) fn()
    },
    subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn) },
  }
  const effects = []
  const ctx = {
    emit() {},
    effect(factory, label) {
      const dispose = factory()
      effects.push({ label, dispose })
      return dispose
    },
  }
  const runtime = new official.LocaleRuntime(ctx, host, {
    languages: settings.languages ?? ['en-US'],
    preference: settings.bootstrapPreference ?? null,
  })
  ctx.locale = runtime
  return { runtime, ctx, host, writes, effects, get stored() { return stored }, subscribers }
}

const ids = runtime => runtime.getSnapshot().locales.map(locale => locale.id)

test('official installed LocaleRuntime accepts registration, selection, fallback, persistence and removal', options, () => {
  const official = officialExports()
  assert.equal(typeof official.LocaleRuntime, 'function')
  assert.equal(typeof official.apply, 'function', 'sanity: the installed module was actually evaluated')
  const { runtime, ctx, writes, effects, subscribers } = harness(official)
  // English harness dictionaries stand in for the shipped dictionaries that
  // the official apply() would normally register. They are not our data.
  runtime.register('common', 'en', { cancel: 'Cancel', save: 'Save', copy: 'Copy', 'number.thousand': '{value}K' })
  runtime.register('chat', 'en', { missingOnly: 'English fallback', greeting: 'Hello {name}' })
  runtime.register('harness.only', 'en', { notice: 'Only English' })
  assert.equal(runtime.getSnapshot().active, 'en')
  assert.deepEqual(ids(runtime), ['zh', 'en'])
  assert.throws(() => runtime.setLocale('tr'), /not registered/)

  let notified = 0
  const unsubscribe = runtime.subscribe(() => { notified++ })
  const pack = loadBrowserRegistration(path.join(root, 'lib/client.js'))
  assert.equal(pack.id, 'dsh-locale-tr-community')
  const built = pack.factory(id => { throw new Error('the pack must not import runtime modules: ' + id) })
  built.apply(ctx)
  assert.equal(effects.length, 2, 'official host-subscription effect plus one pack effect')
  const ownEffect = effects.find(effect => effect.label.startsWith(built.PACKAGE_ID + ':'))
  assert.ok(ownEffect, 'pack registers its cleanup through ctx.effect')
  assert.equal(runtime.getSnapshot().active, 'en', 'installing a language never changes the selection')
  assert.deepEqual(ids(runtime), ['zh', 'en', 'tr'])
  assert.deepEqual(runtime.getSnapshot().locales.find(locale => locale.id === 'tr'), { id: 'tr', label: 'Türkçe', fallback: 'en' })
  assert.equal(Object.isFrozen(runtime.getSnapshot().locales.at(-1)), true)
  assert.equal(writes.length, 0)

  runtime.setLocale('tr')
  assert.equal(runtime.getSnapshot().active, 'tr')
  assert.deepEqual(writes, ['tr'], 'selection is offered to the host settings service')
  assert.ok(notified > 0)
  const t = runtime.bind('common')
  assert.equal(runtime.bind('common'), t, 'bound translator identity stays stable')
  assert.equal(t('cancel'), 'İptal')
  assert.equal(t('save'), 'Kaydet')
  assert.equal(t('copy'), 'Kopyala')
  assert.equal(t('number.thousand', { value: 4 }), '4 B')
  assert.equal(t('markdown.truncatedCharacters', { total: 120 }), '… 120 karakterden sonra kısaltıldı')
  const chat = runtime.bind('chat')
  assert.equal(chat('greeting', { name: 'Ada' }), 'Hello Ada', 'the harness en dictionary supplies a key absent from tr')
  assert.equal(chat('message.turnProcess.messages.one', { count: 3 }), '3 mesaj')
  assert.equal(chat('message.context.catalog.more', { count: 7 }), '… 7 öğe daha')
  assert.equal(chat('missingOnly'), 'English fallback', 'a missing tr key uses the en dictionary in the same namespace')
  assert.equal(chat('cancel'), 'İptal', 'a key absent from chat falls back to the common namespace')
  assert.equal(chat('__missing_everywhere__'), '__missing_everywhere__', 'fully absent keys stay visible, not invented')
  assert.equal(runtime.translate('harness.only', 'notice'), 'Only English', 'missing tr namespaces use the English fallback')
  assert.equal(runtime.bind('settings')('desktop.channel.title'), 'Güncelleme kanalı')
  assert.equal(runtime.resolveText({ en: 'Host English', zh: 'Host Chinese' }), 'Host English')
  assert.equal(runtime.getSnapshot().active, 'tr')

  // The official runtime owns the locale id. Unmounting this pack removes the
  // language and all its dictionaries, but leaves other providers and host
  // preferences alone. With no Turkish language, the active UI returns to en.
  ownEffect.dispose()
  ownEffect.dispose()
  assert.deepEqual(ids(runtime), ['zh', 'en'])
  assert.equal(runtime.getSnapshot().active, 'en')
  assert.deepEqual(writes, ['tr'], 'cleanup does not rewrite the stored preference')
  assert.equal(runtime.translate('common', 'cancel'), 'Cancel')
  assert.equal(chat('greeting', { name: 'Ada' }), 'Hello Ada')
  assert.equal(t('save'), 'Save', 'existing bound translators follow the official active locale')
  assert.equal(runtime.translate('settings', 'desktop.channel.title'), 'desktop.channel.title')
  assert.throws(() => runtime.setLocale('tr'), /not registered/)
  assert.equal(ownEffect.dispose(), undefined, 'cleanup is idempotent')
  unsubscribe()

  // Re-enabling the pack registers tr again. The stored preference was never
  // deleted, so the official runtime reactivates Turkish on the next catalog publication.
  built.apply(ctx)
  assert.deepEqual(ids(runtime), ['zh', 'en', 'tr'])
  assert.equal(runtime.getSnapshot().active, 'tr')
  assert.equal(t('save'), 'Kaydet')
  assert.equal(chat('missingOnly'), 'English fallback')
  const reloadedEffect = effects.at(-1)
  runtime.setLocale('en')
  assert.deepEqual(writes, ['tr', 'en'])
  reloadedEffect.dispose()
  assert.equal(runtime.getSnapshot().active, 'en')
  built.apply(ctx)
  assert.equal(runtime.getSnapshot().active, 'en', 'an explicit English choice remains English after re-enabling')
  assert.equal(t('save'), 'Save')
  effects.at(-1).dispose()
  assert.deepEqual(ids(runtime), ['zh', 'en'])
})

test('official installed LocaleRuntime: a foreign tr provider is never overwritten or removed', options, () => {
  const official = officialExports()
  const { runtime } = harness(official)
  const cancel = runtime.register('common', 'en', { cancel: 'Cancel' })
  const foreign = runtime.addLanguage({ id: 'tr', label: 'Diğer paket', fallback: 'en' })
  const built = loadBrowserRegistration(path.join(root, 'lib/client.js')).factory(() => { throw new Error('unexpected import') })
  assert.throws(() => built.registerTurkish(runtime, { common: { cancel: 'İptal' }, alpha: { one: 'Bir' } }), /locale "tr" is already registered/)
  assert.equal(runtime.getSnapshot().locales.find(locale => locale.id === 'tr').label, 'Diğer paket')
  runtime.setLocale('tr')
  assert.equal(runtime.translate('common', 'cancel'), 'Cancel', 'the foreign provider owns tr dictionaries')
  assert.equal(runtime.translate('alpha', 'one'), 'one', 'no dictionary from the refused pack remains')
  foreign()
  assert.deepEqual(ids(runtime), ['zh', 'en'])
  assert.equal(runtime.getSnapshot().active, 'en')
  cancel()
})

test('official installed LocaleRuntime: a partial collision rolls back only this pack, preserving foreign entries', options, () => {
  const official = officialExports()
  const { runtime } = harness(official)
  runtime.register('common', 'en', { cancel: 'Cancel', save: 'Save' })
  const foreign = Object.freeze({ greeting: 'Başka paket' })
  const removeForeign = runtime.register('chat', 'tr', foreign)
  const built = loadBrowserRegistration(path.join(root, 'lib/client.js')).factory(() => { throw new Error('unexpected import') })
  assert.throws(
    () => built.registerTurkish(runtime, { alpha: { one: 'Bir' }, chat: { greeting: 'Merhaba' }, common: { cancel: 'İptal', save: 'Kaydet' } }),
    /locale namespace "chat" already has locale "tr"/,
  )
  assert.deepEqual(ids(runtime), ['zh', 'en'], 'failed install does not leave the added language behind')
  assert.equal(runtime.getSnapshot().active, 'en')
  // Register a temporary language only to observe what remains in the real runtime maps.
  const probe = runtime.addLanguage({ id: 'tr', label: 'Geçici', fallback: 'en' })
  runtime.setLocale('tr')
  assert.equal(runtime.translate('chat', 'greeting'), 'Başka paket', 'the pre-existing foreign dictionary is intact')
  assert.equal(runtime.translate('common', 'cancel'), 'Cancel', 'the earlier common registration was rolled back')
  assert.equal(runtime.translate('common', 'save'), 'Save', 'the later registration was never installed')
  assert.equal(runtime.translate('alpha', 'one'), 'one', 'the earlier alpha registration was rolled back')
  probe()
  removeForeign()
  assert.equal(runtime.translate('chat', 'greeting'), 'greeting')
  assert.deepEqual(ids(runtime), ['zh', 'en'])
})
