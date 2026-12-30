import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { createTarball, readTarball } from '../tools/tar.mjs'
import { PACKAGE_FILES, packRelease } from '../tools/pack.mjs'
import { verifyContents } from '../tools/verify-release.mjs'

const root = path.resolve(import.meta.dirname, '..')
const digest = data => crypto.createHash('sha256').update(data).digest('hex')
const compress = raw => zlib.gzipSync(raw, { level: 9, mtime: 0 })
const zeroBlocks = Buffer.alloc(1024)

function refreshChecksum(raw, offset) {
  raw.write('        ', offset + 148, 8, 'ascii')
  let sum = 0
  for (let index = 0; index < 512; index++) sum += raw[offset + index]
  raw.write(sum.toString(8).padStart(6, '0') + '\0 ', offset + 148, 8, 'ascii')
  return raw
}

function inputEntries() {
  return PACKAGE_FILES.map(relative => ({ name: 'package/' + relative, data: fs.readFileSync(path.join(root, ...relative.split('/'))) }))
}

function archiveFrom(entries) {
  return readTarball(createTarball(entries))
}

function replaceEntry(entries, relative, change) {
  const name = 'package/' + relative
  const index = entries.findIndex(entry => entry.name === name)
  assert.ok(index >= 0)
  const next = typeof change === 'function' ? change(entries[index].data) : Buffer.from(change)
  entries[index] = { name, data: next }
}

test('ustar writer and reader round-trip exact bytes deterministically and in sorted order', () => {
  const files = [
    { name: 'package/z-last.txt', data: Buffer.from('Türkçe: ğüşıöç\n') },
    { name: 'package/a/b.bin', data: Buffer.from([0, 1, 255, 128]) },
    { name: 'package/empty.txt', data: Buffer.alloc(0) },
  ]
  const tar = createTarball(files)
  assert.ok(Buffer.isBuffer(tar))
  assert.deepEqual(createTarball([...files].reverse()), tar, 'input order and time do not change output')
  const archive = readTarball(tar)
  assert.deepEqual(archive.names, ['package/a/b.bin', 'package/empty.txt', 'package/z-last.txt'])
  for (const file of files) assert.deepEqual(archive.read(file.name), file.data)
  const raw = zlib.gunzipSync(tar)
  assert.equal(raw.length % 512, 0)
  assert.equal(raw.toString('ascii', 257, 263), 'ustar\0')
  assert.throws(() => archive.read('package/not-there'), /member missing/)
  assert.throws(() => readTarball(Buffer.from('not gzip')), /incorrect header|invalid|unexpected/i)
})

test('writer refuses empty, unsafe, duplicate, non-portable or oversized-name entries', () => {
  assert.throws(() => createTarball([]), /empty archive/)
  for (const name of ['', '/package/a', 'package/../escape', '../escape', 'package/./a', 'package//a', 'package/a/', 'package\\a', 'package/é.txt', 'C:/package/a']) {
    assert.throws(() => createTarball([{ name, data: 'x' }]), /unsafe or non-portable/, 'name ' + name)
  }
  assert.throws(() => createTarball([{ name: 'package/a', data: 'x' }, { name: 'package/a', data: 'y' }]), /duplicate tar member/)
  assert.throws(() => createTarball([{ name: 'package/' + 'a'.repeat(93), data: 'x' }]), /exceeds the fixed header field/)
})

test('reader rejects invalid headers, permissions, special types, traversal, duplicates and missing end blocks', () => {
  const valid = zlib.gunzipSync(createTarball([{ name: 'package/a.txt', data: 'x' }]))
  assert.equal(valid.length, 2048)
  const corrupted = Buffer.from(valid)
  corrupted[0] ^= 1
  assert.throws(() => readTarball(compress(corrupted)), /checksum mismatch/)
  const checksumField = Buffer.from(valid)
  checksumField.write('abcdefgh', 148, 8, 'ascii')
  assert.throws(() => readTarball(compress(checksumField)), /checksum field/)
  const symlink = Buffer.from(valid)
  symlink.write('2', 156, 1, 'ascii')
  assert.throws(() => readTarball(compress(refreshChecksum(symlink, 0))), /ordinary files/)
  const wrongMode = Buffer.from(valid)
  wrongMode.write('0000777\0', 100, 8, 'ascii')
  assert.throws(() => readTarball(compress(refreshChecksum(wrongMode, 0))), /ordinary files/)
  const wrongMagic = Buffer.from(valid)
  wrongMagic.write('gnu\0\0\0', 257, 6, 'ascii')
  assert.throws(() => readTarball(compress(refreshChecksum(wrongMagic, 0))), /only ustar/)
  const traversal = Buffer.from(valid)
  traversal.write('package/a.txt\0', 0, 'ascii')
  traversal.write('package/../x\0', 0, 14, 'ascii')
  assert.throws(() => readTarball(compress(refreshChecksum(traversal, 0))), /unsafe archive member/)
  const segment = valid.subarray(0, 1024)
  assert.throws(() => readTarball(compress(Buffer.concat([segment, segment, zeroBlocks]))), /duplicate archive member/)
  assert.throws(() => readTarball(compress(valid.subarray(0, valid.length - 1024))), /end-of-archive blocks are missing/)
  assert.throws(() => readTarball(compress(Buffer.concat([valid, Buffer.alloc(512, 1)]))), /data after end of tar/)
  assert.throws(() => readTarball(compress(valid.subarray(0, 1536))), /end-of-archive blocks|missing|invalid/i)
  assert.throws(() => readTarball(compress(Buffer.alloc(1024))), /empty archive/)
})

test('release packing is byte-deterministic, allowlisted and verified in memory before writing', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-tr-pack-test-'))
  try {
    const first = packRelease({ root, outputDir: path.join(temp, 'first'), rebuild: false })
    const second = packRelease({ root, outputDir: path.join(temp, 'second'), rebuild: false })
    const bytes = fs.readFileSync(first.target)
    assert.deepEqual(bytes, fs.readFileSync(second.target), 'identical inputs give identical gzip bytes')
    assert.deepEqual(first.output, second.output)
    assert.equal(first.output.schema, 'dsh-locale-tr-community/release-v1')
    assert.equal(first.output.package, 'dsh-locale-tr-community')
    assert.equal(first.output.version, '0.1.1')
    assert.equal(first.output.archive, 'dsh-locale-tr-community-0.1.1.tgz')
    assert.equal(first.output.bytes, bytes.length)
    assert.equal(first.output.sha256, digest(bytes))
    assert.equal(fs.readFileSync(path.join(temp, 'first', first.output.archive + '.sha256'), 'utf8'), `${digest(bytes)}  ${first.output.archive}\n`)
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(temp, 'first', 'release-info.json'), 'utf8')), first.output)
    assert.deepEqual(first.output.files, [...PACKAGE_FILES])
    assert.equal(PACKAGE_FILES.length, 14)
    const read = readTarball(bytes)
    assert.deepEqual(read.names, [...PACKAGE_FILES].sort().map(relative => 'package/' + relative))
    const verified = verifyContents(read)
    assert.deepEqual(verified, first.output.verification)
    assert.equal(verified.filesVerified, 14)
    assert.equal(verified.namespaces, 91)
    assert.equal(verified.entries, 5552)
    assert.equal(verified.version, '0.1.1')
    assert.equal(verified.license, 'MIT')
    assert.deepEqual(verified.locale, { id: 'tr', label: 'Türkçe', fallback: 'en' })
    assert.equal(verified.bundleSha256, 'a6ad037c2ad401317669a0f6354001b579dc90726170ca87c47159c73f34f799')
    assert.equal(verified.dictionarySha256, '0dc25d37ee52c70e47ac72cc600e0ff2f693891965a881622187e81e2337e14b')
    assert.equal(verified.onlyPublicLocaleApi, true)
    assert.equal(verified.mechanicalChecksPassed, true)
    assert.equal(verified.emptyOrWhitespaceTargets.length, 4)
    assert.deepEqual(fs.readdirSync(path.join(temp, 'first')).sort(), ['dsh-locale-tr-community-0.1.1.tgz', 'dsh-locale-tr-community-0.1.1.tgz.sha256', 'release-info.json'])
    assert.deepEqual(fs.readdirSync(path.join(temp, 'first')).filter(name => name.endsWith('.tmp')), [])
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
})

test('release verification accepts the genuine candidate and rejects every missing or extra member', () => {
  const entries = inputEntries()
  assert.equal(verifyContents(archiveFrom(entries)).filesVerified, 14)
  for (const relative of PACKAGE_FILES) {
    const missing = inputEntries().filter(entry => entry.name !== 'package/' + relative)
    assert.throws(() => verifyContents(archiveFrom(missing)), /missing a required file|archive member missing/, 'missing ' + relative)
  }
  const extra = inputEntries()
  extra.push({ name: 'package/tools/private-key.pem', data: 'not allowed' })
  assert.throws(() => verifyContents(archiveFrom(extra)), /unexpected archive member/)
  for (const relative of PACKAGE_FILES) {
    const empty = inputEntries()
    replaceEntry(empty, relative, Buffer.alloc(0))
    assert.throws(() => verifyContents(archiveFrom(empty)), /empty archive member|Unexpected|JSON|missing|unexpected|not found|digest|does not match/, 'empty ' + relative)
  }
})

test('release verification rejects tampered metadata, translation output, notices and artwork', () => {
  const tamperManifest = change => {
    const entries = inputEntries()
    replaceEntry(entries, 'package.json', data => {
      const manifest = JSON.parse(data.toString('utf8'))
      change(manifest)
      return Buffer.from(JSON.stringify(manifest, null, 2) + '\n')
    })
    return entries
  }
  const cases = [
    [tamperManifest(manifest => { manifest.scripts.postinstall = 'node evil.js' }), /unexpected package scripts/],
    [tamperManifest(manifest => { manifest.dependencies = { evil: '1.0.0' } }), /unexpected dependency or executable field/],
    [tamperManifest(manifest => { manifest.engines.dsh = '*' }), /unexpected tested-runtime range/],
    [tamperManifest(manifest => { manifest.private = false }), /unexpected package metadata/],
    [tamperManifest(manifest => { manifest.dsh.client.inject = ['fs'] }), /unexpected dsh manifest/],
  ]
  for (const [entries, pattern] of cases) assert.throws(() => verifyContents(archiveFrom(entries)), pattern)

  const change = (relative, transform) => {
    const entries = inputEntries()
    replaceEntry(entries, relative, transform)
    // Always verify the tampered in-memory archive; this helper never returns
    // an unchecked archive as if it had passed a negative test.
    return verifyContents(archiveFrom(entries))
  }
  const changedTranslation = archiveFrom((() => {
    const entries = inputEntries()
    replaceEntry(entries, 'lib/client.js', data => Buffer.from(data.toString('utf8').replace('"cancel":"İptal"', '"cancel":"İhmal"')))
    return entries
  })())
  assert.ok(changedTranslation.read('package/lib/client.js').toString('utf8').includes('"cancel":"İhmal"'), 'fixture really changed the translated value')
  assert.throws(() => verifyContents(changedTranslation), /digest|size mismatch/)
  assert.throws(() => change('lib/client.js', data => Buffer.from(data.toString('utf8').replace('function registerTurkish(locale, dictionaries) {', 'function registerTurkish(locale, dictionaries) { fetch("https://example.invalid")'))), /digest|size mismatch/)
  assert.throws(() => change('licenses/DeepSeek-DSH-MIT.txt', data => Buffer.from(data.toString('utf8').replace('Copyright (c) 2026 DeepSeek', 'Copyright (c) 2026 Someone'))), /upstream license notice changed/)
  assert.throws(() => change('LICENSE', data => Buffer.from(data.toString('utf8').replace('THE SOFTWARE IS PROVIDED "AS IS"', 'THE SOFTWARE IS PROVIDED "AS IT IS"'))), /member differs from recorded content hash: LICENSE/)
  assert.throws(() => change('README.md', data => Buffer.from(data.toString('utf8').replace('topluluk yapımı Türkçe dil paketi', 'topluluk yapımı İngilizce dil paketi'))), /member differs from recorded content hash: README\.md/)
  assert.throws(() => change('docs/INSTALL.md', data => Buffer.from(data.toString('utf8') + '\nInjected installation advice.\n')), /member differs from recorded content hash: docs\/INSTALL\.md/)
  assert.throws(() => change('icon.svg', data => Buffer.from(data.toString('utf8').replace('<rect ', '<script>alert(1)</script><rect '))), /non-scripted artwork/)
  assert.throws(() => change('icon.svg', data => Buffer.from(data.toString('utf8').replace('width="36" height="36" ', ''))), /unexpected icon format/)
  assert.throws(() => change('cordis.patch.yml', 'insert:\n  - id: locale-tr-community\n    name: dsh-locale-tr-community\n'), /unexpected bundle patch/)
  assert.throws(() => change('locale/en.json', data => Buffer.from(data.toString('utf8').replace('docs/DETAIL.md', 'docs/MISSING.md'))), /missing display metadata/)
  assert.throws(() => change('build-info.json', data => Buffer.from(data.toString('utf8').replace('"entries": 5552', '"entries": 5541'))), /unexpected build coverage/)
  assert.throws(() => change('lib/index.js', 'export function apply() { return 1 }\n'), /host entry differs/)
})

test('a byte flipped in archive payload is caught by release verification, not silently accepted', () => {
  const tgz = createTarball(inputEntries())
  const raw = zlib.gunzipSync(tgz)
  // First member is package.json. Alter its payload without touching the tar header.
  const marker = Buffer.from('"name": "dsh-locale-tr-community"', 'ascii')
  const first = raw.indexOf(marker)
  assert.ok(first >= 512 && first % 512 > 0, 'marker must be inside a tar payload, not a header')
  raw[first + marker.length - 2] ^= 0x01
  const modified = compress(raw)
  assert.notDeepEqual(modified, tgz)
  assert.throws(() => verifyContents(readTarball(modified)), /unexpected package name or version/)
})
