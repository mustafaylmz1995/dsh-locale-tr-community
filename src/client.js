/**
 * Browser half of dsh-locale-tr-community.
 *
 * Registers a Turkish language and per-locale dictionaries through the locale
 * service supplied to a DSH client plugin. It does not edit the DOM, inject
 * styles, read storage, or touch native application files.
 */

export const PACKAGE_ID = 'dsh-locale-tr-community'
export const LANGUAGE = Object.freeze({ id: 'tr', label: 'Türkçe', fallback: 'en' })
export const inject = ['locale']

const NAMESPACE = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/
const OWN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function validDictionaries(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const namespaces = Object.keys(value)
  if (!namespaces.length) return false
  for (const namespace of namespaces) {
    if (!NAMESPACE.test(namespace)) return false
    const dictionary = value[namespace]
    if (!dictionary || typeof dictionary !== 'object' || Array.isArray(dictionary)) return false
    const keys = Object.keys(dictionary)
    if (!keys.length) return false
    for (const key of keys) {
      if (OWN_KEYS.has(key) || !key.trim() || typeof dictionary[key] !== 'string') return false
    }
  }
  return true
}

/**
 * Register all dictionaries or none of them. Normal duplicate/collision errors
 * from the locale service are propagated. Cleanup covers only registrations
 * that this call made; a pre-existing registration is never removed by it.
 */
export function registerTurkish(locale, dictionaries) {
  if (!locale || typeof locale.addLanguage !== 'function' || typeof locale.register !== 'function') {
    throw new TypeError(PACKAGE_ID + ': the locale service is unavailable')
  }
  if (!validDictionaries(dictionaries)) {
    throw new TypeError(PACKAGE_ID + ': dictionaries must be non-empty string maps for named namespaces')
  }

  const disposeLanguage = locale.addLanguage(LANGUAGE)
  const registrations = []
  try {
    for (const [namespace, dictionary] of Object.entries(dictionaries)) {
      const dispose = locale.register(namespace, LANGUAGE.id, dictionary)
      if (typeof dispose === 'function') registrations.push(dispose)
    }
  } catch (error) {
    // Roll back in reverse registration order. A disposal failure must not hide
    // the original installation error or prevent the remaining cleanup.
    for (const dispose of registrations.reverse()) {
      try { dispose() } catch {}
    }
    try { disposeLanguage?.() } catch {}
    throw error
  }
  let disposed = false
  return function disposeTurkish() {
    if (disposed) return
    disposed = true
    for (const dispose of registrations.reverse()) {
      try { dispose() } catch {}
    }
    try { disposeLanguage?.() } catch {}
  }
}

/** Cordis calls apply once when the client entry is mounted. */
export function apply(ctx, dictionaries) {
  const locale = ctx.locale
  // The effect owns the returned disposer, so disabling or unloading the
  // plugin removes only the language and dictionaries registered by this call.
  ctx.effect(() => registerTurkish(locale, dictionaries), PACKAGE_ID + ': Turkish locale')
}
