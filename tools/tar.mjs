// Minimal, dependency-free npm-compatible gzip/tar reader/writer. The archive
// format is fixed by this pack: regular Unicode-path files under package/.
import zlib from 'node:zlib'
import crypto from 'node:crypto'

const BLOCK = 512
const toBuffer = value => Buffer.isBuffer(value) ? value : Buffer.from(value, 'utf8')

export function createTarball(entries) {
  const chunks = []
  const seen = new Set()
  if (!entries.length) throw new Error('refusing to create an empty archive')
  for (const { name, data } of [...entries].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    if (typeof name !== 'string' || !/^[A-Za-z0-9_./-]+$/.test(name) || name.startsWith('/') || name.split('/').some(part => part === '..' || part === '.' || part === '')) throw new Error('unsafe or non-portable tar member: ' + name)
    if (Buffer.byteLength(name) > 100) throw new Error('tar member name exceeds the fixed header field: ' + name)
    if (seen.has(name)) throw new Error('duplicate tar member: ' + name)
    seen.add(name)
    const content = toBuffer(data)
    if (content.length > 0o77777777777) throw new Error('tar member too large: ' + name)
    const header = Buffer.alloc(BLOCK)
    header.write(name, 0, 100, 'utf8')
    header.write('0000644\0', 100, 8, 'ascii')
    header.write('0000000\0', 108, 8, 'ascii')
    header.write('0000000\0', 116, 8, 'ascii')
    header.write(content.length.toString(8).padStart(11, '0') + '\0', 124, 12, 'ascii')
    header.write(Math.floor(Date.UTC(2026, 11, 30, 0, 0, 0) / 1000).toString(8).padStart(11, '0') + '\0', 136, 12, 'ascii')
    header.write('        ', 148, 8, 'ascii')
    header.write('0', 156, 1, 'ascii')
    header.write('ustar\0', 257, 6, 'ascii')
    header.write('00', 257 + 6, 2, 'ascii')
    let sum = 0
    for (const byte of header) sum += byte
    header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii')
    chunks.push(header)
    if (content.length) chunks.push(content)
    const padding = (BLOCK - (content.length % BLOCK)) % BLOCK
    if (padding) chunks.push(Buffer.alloc(padding))
  }
  // Two zero blocks terminate the tar stream; gzip gets a deterministic header.
  chunks.push(Buffer.alloc(BLOCK * 2))
  const tar = Buffer.concat(chunks)
  return zlib.gzipSync(tar, { level: 9, mtime: 0 })
}

export function readTarball(gzipped) {
  const tar = zlib.gunzipSync(gzipped)
  if (tar.length < 1024 || tar.length % BLOCK !== 0) throw new Error('invalid tar size')
  const members = new Map()
  let ended = false
  for (let offset = 0; offset < tar.length;) {
    const header = tar.subarray(offset, offset + BLOCK)
    if (header.every(byte => byte === 0)) {
      if (tar.length - offset < BLOCK * 2) throw new Error('tar end-of-archive blocks are missing or truncated')
      if (!tar.subarray(offset).every(byte => byte === 0)) throw new Error('data after end of tar')
      ended = true
      break
    }
    const checksumField = header.toString('ascii', 148, 156)
    if (!/^[0-7]{6}\0 $/.test(checksumField)) throw new Error('invalid tar header checksum field')
    let sum = 0
    for (let index = 0; index < BLOCK; index++) sum += index >= 148 && index < 156 ? 0x20 : header[index]
    if (sum !== parseInt(checksumField.slice(0, 6), 8)) throw new Error('tar header checksum mismatch')
    if (header.toString('ascii', 257, 263) !== 'ustar\0') throw new Error('only ustar archives are accepted')
    const nameEnd = header.indexOf(0, 0)
    if (nameEnd < 1 || nameEnd > 100) throw new Error('invalid tar member name field')
    const name = header.toString('ascii', 0, nameEnd)
    const sizeField = header.toString('ascii', 124, 136).replace(/\0.*$/, '').trim()
    if (!/^[0-7]+$/.test(sizeField)) throw new Error('invalid tar member size')
    const size = parseInt(sizeField, 8)
    const type = header.toString('ascii', 156, 157)
    if (type !== '0' || header.toString('ascii', 100, 108) !== '0000644\0') throw new Error('only ordinary files with fixed permissions are accepted')
    if (!name.startsWith('package/') || !/^[A-Za-z0-9_./-]+$/.test(name) || name.split('/').some(part => part === '..' || part === '.' || part === '')) throw new Error('unsafe archive member: ' + name)
    if (members.has(name)) throw new Error('duplicate archive member: ' + name)
    const start = offset + BLOCK
    if (start + size > tar.length) throw new Error('truncated tar member')
    const content = Buffer.from(tar.subarray(start, start + size))
    members.set(name, content)
    offset = start + Math.ceil(size / BLOCK) * BLOCK
  }
  if (!ended) throw new Error('tar end-of-archive blocks are missing')
  if (!members.size) throw new Error('empty archive')
  return {
    names: [...members.keys()],
    read: name => {
      if (!members.has(name)) throw new Error('archive member missing: ' + name)
      return members.get(name)
    },
  }
}
