// Verify an extracted package or a packed tarball without modifying the profile.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { parseTranslationMemory, verifyTranslationMemory } from './data.mjs'
import { readTarball } from './tar.mjs'
import { PACKAGE_FILES } from './package-files.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex')
const fail = message => { throw new Error(message) }
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

/**
 * All checks are performed on an archive's contents, never on an installed
 * application or a live profile. A missing or altered member is fatal.
 */
export function verifyContents(archive) {
  const { names, read } = archive
  if (!Array.isArray(names) || typeof read !== 'function') fail('invalid archive reader')
  const readText = name => read(name).toString('utf8')
  const manifest = JSON.parse(readText('package/package.json'))
  if (manifest.name !== 'dsh-locale-tr-community' || manifest.version !== '0.1.0') fail('unexpected package name or version')
  if (manifest.license !== 'MIT' || manifest.type !== 'module' || manifest.private !== true) fail('unexpected package metadata')
  if (!manifest.dsh?.bundle?.patch || manifest.dsh.client?.platform !== 'web') fail('missing browser bundle declaration')
  if (manifest.dsh.client.immediately !== true) fail('unexpected immediate loading declaration')
  // npm keeps the repository's maintenance scripts in the packed manifest.
  // They are not install hooks, and this package must not carry scripts that
  // npm could execute on a consumer's machine.
  const expectedScripts = {
    build: 'node tools/build.mjs',
    test: 'node --test test/*.test.mjs',
    pack: 'node tools/pack.mjs',
    verify: 'node tools/verify-release.mjs',
  }
  if (JSON.stringify(manifest.scripts) !== JSON.stringify(expectedScripts)) fail('unexpected package scripts')
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies', 'bin']) {
    if (manifest[field] !== undefined) fail('unexpected dependency or executable field: ' + field)
  }
  if (manifest.main !== 'lib/index.js' || manifest.icon !== 'icon.svg' || manifest.type !== 'module') fail('unexpected package entry or icon')
  if (manifest.engines?.node !== '>=22') fail('unexpected minimum Node.js version')
  if (manifest.dsh?.bundle?.patch !== './cordis.patch.yml' || manifest.dsh?.client?.platform !== 'web' || manifest.dsh?.client?.immediately !== true || !Array.isArray(manifest.dsh.client.inject) || manifest.dsh.client.inject.length !== 0) fail('unexpected dsh manifest')
  if (manifest.engines?.dsh !== '>=0.4.0-alpha.1 <0.4.1-0') fail('unexpected tested-runtime range')
  const allowed = new Set(PACKAGE_FILES.map(relative => 'package/' + relative))
  const present = []
  for (const member of names) {
    if (!allowed.has(member)) fail('unexpected archive member: ' + member)
    present.push(member)
  }
  if (present.length !== allowed.size) fail('archive is missing a required file')
  for (const name of present) {
    if (read(name).length === 0) fail('empty archive member: ' + name)
  }
  const patch = readText('package/cordis.patch.yml')
  // The loader requires a top-level YAML sequence of patch entries.
  if (patch !== '- insert:\n    - id: locale-tr-community\n      name: dsh-locale-tr-community\n') fail('unexpected bundle patch; expected one top-level loader patch entry')
  if (readText('package/lib/index.js') !== fs.readFileSync(path.join(root, 'lib/index.js'), 'utf8')) fail('host entry differs from repository')
  const meta = JSON.parse(readText('package/locale/en.json'))
  if (meta.meta?.detail !== 'docs/DETAIL.md' || !meta.meta.title || !meta.meta.description) fail('missing display metadata')
  const trMeta = JSON.parse(readText('package/locale/tr.json'))
  if (trMeta.meta?.detail !== 'docs/DETAIL.md' || !trMeta.meta.title || !trMeta.meta.description) fail('missing Turkish display metadata')
  if (/<[^>]+>/.test(meta.meta.title + meta.meta.description + trMeta.meta.title + trMeta.meta.description)) fail('markup in display metadata')
  const icon = readText('package/icon.svg')
  if (!/^<svg\b[^>]*\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*\bwidth="36"[^>]*\bheight="36"[^>]*\bviewBox="0 0 36 36"/.test(icon)) fail('unexpected icon format')
  if (/<script\b|<foreignObject\b|<image\b|<use\b|\bon[a-z]+\s*=|href\s*=|url\(/i.test(icon)) fail('icon must be self-contained, non-scripted artwork')
  if (read('package/icon.svg').length > 262144) fail('icon exceeds size bound')
  const build = JSON.parse(readText('package/build-info.json'))
  if (build.package !== manifest.name || build.version !== manifest.version || build.schema !== 'dsh-locale-tr-community/build-v1') fail('build identity mismatch')
  if (build.entries !== 5542 || build.namespaces !== 91 || build.locale !== 'tr' || build.fallback !== 'en') fail('unexpected build coverage')
  if (!Object.values(build.checks).every(value => value === true)) fail('a build integrity check did not pass')
  if (build.compatibilityClaim?.includes('not tested inside a running DSH GUI') !== true) fail('compatibility evidence wording changed')

  const client = readText('package/lib/client.js')
  if (sha256(client) !== build.bundle.sha256 || Buffer.byteLength(client) !== build.bundle.bytes) fail('client bundle digest/size mismatch')
  if (client.includes('\u2028') || client.includes('\u2029')) fail('unescaped JavaScript line separator')
  const loaded = []
  const window = { __ModuleLoader__: { load: registration => loaded.push(registration) } }
  const evaluation = new Function('window', client)
  evaluation(window)
  if (loaded.length !== 1 || loaded[0].id !== manifest.name || typeof loaded[0].factory !== 'function') fail('wrong module registration')
  const blockedRequire = id => { throw new Error('unexpected module import ' + id) }
  const mod = loaded[0].factory(blockedRequire)
  if (mod.PACKAGE_ID !== manifest.name || mod.LANGUAGE.id !== 'tr' || mod.LANGUAGE.fallback !== 'en') fail('wrong exported language identity')
  if (JSON.stringify(mod.inject) !== JSON.stringify(['locale'])) fail('client must depend only on the locale service')
  if (typeof mod.apply !== 'function' || typeof mod.registerTurkish !== 'function') fail('missing client entrypoint')
  // Separate the embedded data from executable code for the capability scan:
  // a Turkish dictionary value may legitimately mention an API by name.
  const extracted = client.match(/^ {4}const DICTIONARIES = (.*);$/m)
  if (!extracted) fail('embedded dictionaries not found')
  const executable = client.replace(extracted[0], '    const DICTIONARIES = {};')
  if (/\.(?:innerHTML|outerHTML|appendChild|insertBefore|setAttribute|querySelector|getElementById)\b|MutationObserver|document\.|localStorage|sessionStorage|fetch\(|XMLHttpRequest|eval\(|new Function\b|child_process|require\(["'](?:node:)?(?:fs|child_process|http|https|net|vm)|process\.|XMLHttpRequest|WebSocket|importScripts|\bimport\s*\(/.test(executable)) fail('unexpected DOM, storage/network or host capability in client code')

  // Read the dictionary literal through the factory's closure shape. This
  // independently compares the compiled output to the reviewed translation
  // memory shipped in the source repository, not just to build metadata.
  const sourceRows = parseTranslationMemory(fs.readFileSync(path.join(root, 'data/core/en-tr.jsonl'), 'utf8'))
  const embedded = JSON.parse(extracted[1])
  for (const row of sourceRows) {
    if (embedded[row.namespace]?.[row.key] !== row.target) fail('embedded output differs from reviewed translation for ' + row.namespace + '/' + row.key)
  }
  if (Object.values(embedded).reduce((total, dict) => total + Object.keys(dict).length, 0) !== sourceRows.length) fail('extra embedded strings')
  const report = verifyTranslationMemory(sourceRows, 5542)
  if (report.sha256 !== build.sha256) fail('translation dictionary digest mismatch')
  if (JSON.stringify(report.emptyOrWhitespaceTargets) !== JSON.stringify(build.emptyOrWhitespaceTargets)) fail('intentional separator inventory mismatch')
  if (read('package/licenses/DeepSeek-DSH-MIT.txt').equals(fs.readFileSync(path.join(root, 'licenses/DeepSeek-DSH-MIT.txt'))) === false) fail('upstream license notice changed')
  const memberNames = PACKAGE_FILES.filter(relative => relative !== 'build-info.json')
  if (!isPlainObject(build.members) || JSON.stringify(Object.keys(build.members).sort()) !== JSON.stringify([...memberNames].sort())) fail('incomplete release member inventory')
  for (const relative of memberNames) {
    if (sha256(read('package/' + relative)) !== build.members[relative]) fail('released member differs from recorded content hash: ' + relative)
  }
  return {
    package: manifest.name, version: manifest.version, license: manifest.license,
    locale: mod.LANGUAGE, namespaces: report.namespaces, entries: report.entries,
    filesVerified: present.length, emptyOrWhitespaceTargets: report.emptyOrWhitespaceTargets,
    bundleSha256: build.bundle.sha256, dictionarySha256: report.sha256,
    onlyPublicLocaleApi: true,
    mechanicalChecksPassed: true,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2] ?? path.join(root, 'release', 'dsh-locale-tr-community-0.1.0.tgz')
  const archive = readTarball(fs.readFileSync(target))
  console.log(JSON.stringify({ archive: path.basename(target), bytes: fs.statSync(target).size, sha256: sha256(fs.readFileSync(target)), ...verifyContents(archive) }, null, 2))
}
