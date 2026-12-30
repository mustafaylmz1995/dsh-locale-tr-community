// Build and write the deterministic, allowlisted release archive.
// Only Node.js built-ins are used. Output stays under release/ and is ignored
// by Git; the npm tarball contains no generated build tooling or test files.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createTarball, readTarball } from './tar.mjs'
import { verifyContents } from './verify-release.mjs'
import { PACKAGE_FILES } from './package-files.mjs'

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex')
export { PACKAGE_FILES }

/**
 * Assemble and verify in memory, then write the archive and its checksums.
 * rebuild=false is intended for unit tests that only need a temporary pack.
 */
export function packRelease({ root = defaultRoot, outputDir = path.join(root, 'release'), rebuild = true } = {}) {
  if (rebuild) {
    const result = spawnSync(process.execPath, [path.join(root, 'tools/build.mjs')], { cwd: root, encoding: 'utf8' })
    if (result.status !== 0) throw new Error('build failed before packing:\n' + (result.stderr || result.stdout || result.error))
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const entries = PACKAGE_FILES.map(relative => {
    const absolute = path.join(root, ...relative.split('/'))
    const stat = fs.statSync(absolute)
    if (!stat.isFile() || stat.size === 0) throw new Error('missing or empty package input: ' + relative)
    return { name: 'package/' + relative, data: fs.readFileSync(absolute) }
  })
  const archive = `${manifest.name}-${manifest.version}.tgz`
  const tgz = createTarball(entries)
  // Do not publish an archive that fails its own independent content checks.
  const verification = verifyContents(readTarball(tgz))
  const digest = sha256(tgz)
  const output = {
    schema: 'dsh-locale-tr-community/release-v1',
    package: manifest.name,
    version: manifest.version,
    archive,
    bytes: tgz.length,
    sha256: digest,
    files: [...PACKAGE_FILES],
    verification,
  }
  fs.mkdirSync(outputDir, { recursive: true })
  const target = path.join(outputDir, archive)
  const pending = target + '.tmp'
  fs.writeFileSync(pending, tgz)
  fs.renameSync(pending, target)
  // These sidecars are release outputs, not package members.
  fs.writeFileSync(path.join(outputDir, archive + '.sha256'), `${digest}  ${archive}\n`, 'utf8')
  fs.writeFileSync(path.join(outputDir, 'release-info.json'), JSON.stringify(output, null, 2) + '\n', 'utf8')
  return { target, output }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { target, output } = packRelease()
  console.log(JSON.stringify({ archive: target, bytes: output.bytes, sha256: output.sha256, filesVerified: output.verification.filesVerified, entries: output.verification.entries, namespaces: output.verification.namespaces }, null, 2))
}
