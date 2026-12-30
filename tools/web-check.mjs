// Run from a disposable directory containing DSH and Playwright. Never use a live profile.
import { spawn, execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtempSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const { chromium } = createRequire(path.resolve('package.json'))('playwright')
const cli = path.resolve('node_modules/.bin/dsh')
const capture = process.argv[2] === '--capture'
const env = { ...process.env, DSH_HOME: mkdtempSync(path.resolve('profile-')) }
const plugin = (...args) => execFileSync(cli, ['plugin', '--profile', 'web', ...args], { env, stdio: 'inherit' })
if (!capture) plugin('add', path.resolve(process.argv[2]))
const server = spawn(cli, ['web', '--no-open', '--host', '127.0.0.1', '--port', '0'], { env })
let browser
try {
  const url = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('DSH startup timed out')), 45000)
    timer.unref()
    server.on('error', reject)
    server.on('exit', code => reject(Error('DSH exited: ' + code)))
    for (const stream of [server.stdout, server.stderr]) {
      stream.on('data', data => {
        const match = data.toString().replace(/\x1b\[[0-9;]*m/g, '').match(/http:\/\/127\.0\.0\.1:\d+\S*/)
        if (match) resolve(match[0])
      })
    }
  })
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined })
  const page = await browser.newPage({ locale: capture ? 'en-US' : 'tr-TR', viewport: { width: 1440, height: 980 } })
  const button = name => page.getByRole('button', { name, exact: true }).first()
  const text = name => page.getByText(name, { exact: true }).first()
  if (capture) {
    // Observe the official English registrations in a separate browser run only.
    // A changed upstream implementation must fail explicitly, never emit an empty success.
    await page.route('**/*', async route => {
      if (route.request().resourceType() !== 'script') return route.continue()
      const response = await route.fetch()
      const source = await response.text()
      const signature = 'register(ns,localeOrDicts,dict){'
      if (!source.includes(signature)) return route.fulfill({ response })
      const observer = `
        const english = localeOrDicts === 'en' ? dict : localeOrDicts.en;
        if (english) {
          window.__enSnapshot ??= Object.create(null);
          window.__enSnapshot[ns] = {...window.__enSnapshot[ns], ...english};
        }`
      await route.fulfill({ response, body: source.replace(signature, signature + observer) })
    })
  }
  await page.goto(url)
  if (capture) {
    await button('New session').waitFor()
    await page.waitForLoadState('networkidle')
    const snapshot = await page.evaluate(() => window.__enSnapshot)
    assert(snapshot?.common && snapshot.chat && snapshot.settings, 'check upstream registration format')
    console.log('Observed namespaces:', Object.keys(snapshot).length)
    writeFileSync('snapshot.json', JSON.stringify(snapshot))
  } else {
    await button('Devam et').click()
    await page.getByRole('dialog', { name: 'Başlayın' }).getByRole('button', { name: 'Kapat' }).click()
    await button('Hesap menüsü').click()
    await text('Ayarlar').click()
    await text('İşlem ayrıntıları').waitFor()
    await page.screenshot({ path: 'settings.png', animations: 'disabled' })
    for (const [from, to, label] of [['Türkçe', 'English', 'General'], ['English', 'Türkçe', 'Genel']]) {
      await text(from).click()
      await page.getByRole('menuitem', { name: to, exact: true }).click()
      await text(label).waitFor()
      console.log(to, 'OK')
    }
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000) // allow the host to persist its debounced preference
    await page.reload()
    await button('Hesap menüsü').waitFor()
    console.log('Reload OK')
  }
} finally {
  await browser?.close()
  if (server.exitCode === null && server.signalCode === null) {
    const stopped = once(server, 'exit')
    server.kill('SIGTERM')
    await stopped
  }
  if (!capture) plugin('remove', 'dsh-locale-tr-community')
}
