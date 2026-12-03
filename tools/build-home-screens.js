/*
 * Two schematic home screens (iPhone and Android) for the allowlist:
 * the apps a basic phone has stay in colour, everything else is faded
 * and locked. Same frame, status bar, font and icon set as tools/screens.js.
 *
 *   node tools/build-home-screens.js
 *     -> assets/guides/screens/{ios,and}-home-allowlist.svg
 *     -> exports/png/{ios,and}-home-allowlist.png   (2x, via Playwright)
 */
const fs = require('fs')
const path = require('path')
const glyphs = require('./glyphs.json')

const W = 360
const BEZEL = 8
const FONT = 'Inter'
const root = path.join(__dirname, '..')

const r1 = n => Math.round(n * 10) / 10
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const text = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${FONT}" font-size="${o.size || 12}" font-weight="${o.weight || 400}" fill="${o.fill || '#000'}" text-anchor="${o.anchor || 'start'}">${esc(s)}</text>`
const glyph = (name, x, y, size, colour, stroke = 2.3) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(size / 24 * 1000) / 1000})" fill="none" stroke="${colour}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</g>`

// Allowed: what a basic phone covers. Blocked: videos, feeds, games, strangers, and everyday apps with those built in.
const APPS = [
  { name: 'Phone', icon: 'phone', colour: '#34C759', ok: true },
  { name: 'Messages', icon: 'message-circle', colour: '#34C759', ok: true },
  { name: 'WhatsApp', icon: 'message-square', colour: '#25D366', ok: true },
  { name: 'Maps', icon: 'map', colour: '#30B0C7', ok: true },
  { name: 'Videos', icon: 'play', colour: '#FF3B30' },
  { name: 'Weather', icon: 'cloud-sun', colour: '#1E90FF', ok: true },
  { name: 'Social', icon: 'users', colour: '#FF2D55' },
  { name: 'Camera', icon: 'camera', colour: '#8E8E93', ok: true },
  { name: 'Games', icon: 'gamepad-2', colour: '#5E5CE6' },
  { name: 'Clock', icon: 'clock', colour: '#1C1C1E', ok: true },
  { name: 'Music', icon: 'music', colour: '#FF9500' },
  { name: 'Calculator', icon: 'calculator', colour: '#636366', ok: true },
  { name: 'Shopping', icon: 'shopping-bag', colour: '#FF9F0A' },
  { name: 'School', icon: 'graduation-cap', colour: '#F98012', ok: true },
  { name: 'TV', icon: 'tv', colour: '#AF52DE' },
  { name: 'Chat', icon: 'sparkles', colour: '#007AFF' }
]

function statusBar (os) {
  const c = '#FFFFFF'
  if (os === 'android') {
    return text(20, 27, '9:41', { size: 14, weight: 500, fill: c }) +
      `<circle cx="${W / 2}" cy="21" r="6" fill="#1D1D1F"/>` +
      `<path d="M${W - 76} 26 l7 -9 7 9 z" fill="${c}"/><path d="M${W - 58} 27 l10 -11 v11 z" fill="${c}"/><rect x="${W - 40}" y="15" width="8" height="13" rx="1.5" fill="${c}"/>`
  }
  return text(34, 30, '9:41', { size: 15, weight: 600, fill: c }) +
    `<rect x="${W / 2 - 46}" y="11" width="92" height="27" rx="13.5" fill="#000"/>` +
    [0, 1, 2, 3].map(i => `<rect x="${W - 96 + i * 5}" y="${26 - (i + 1) * 3}" width="3.2" height="${(i + 1) * 3}" rx="0.8" fill="${c}"/>`).join('') +
    `<path d="M${W - 70} 21.5 a9 9 0 0 1 13 0" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M${W - 67} 24.5 a5 5 0 0 1 7 0" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${W - 63.5}" cy="27" r="1.4" fill="${c}"/>` +
    `<rect x="${W - 50}" y="18" width="24" height="12" rx="3.5" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="1"/><rect x="${W - 48}" y="20" width="17" height="8" rx="2" fill="${c}"/>`
}

function app (a, cx, y, size, os, label = true) {
  const x = cx - size / 2
  const shape = os === 'android'
    ? `<circle cx="${r1(cx)}" cy="${r1(y + size / 2)}" r="${size / 2}" fill="${a.ok ? a.colour : '#B8BCC6'}"/>`
    : `<rect x="${r1(x)}" y="${r1(y)}" width="${size}" height="${size}" rx="${r1(size * 0.23)}" fill="${a.ok ? a.colour : '#B8BCC6'}"/>`
  const g = glyph(a.icon, x + size * 0.24, y + size * 0.24, size * 0.52, '#FFFFFF')
  let s = `<g${a.ok ? '' : ' opacity=".42"'}>${shape}${g}${label ? text(cx, y + size + 15, a.name, { size: 11.5, weight: 500, fill: '#FFFFFF', anchor: 'middle' }) : ''}</g>`
  if (!a.ok) { // small lock badge: blocked
    const bx = x + size - 6; const by = y - 4
    s += `<circle cx="${r1(bx)}" cy="${r1(by + 8)}" r="10" fill="#1D1D1F" fill-opacity=".85"/>` + glyph('lock', bx - 6.5, by + 1.5, 13, '#FFFFFF', 2.4)
  }
  return s
}

function screen (os) {
  const H = 620
  const id = `${os}-home-allowlist`
  const wall = os === 'android'
    ? ['#2E3B66', '#4F5D96', '#7C86C2']
    : ['#1F3A5F', '#3E6E9E', '#8FB3D6']
  const size = os === 'android' ? 54 : 58
  const top = os === 'android' ? 128 : 74
  const rowH = 96
  const cols = [52, 137.3, 222.7, 308]
  const grid = APPS.slice(0, 16).map((a, i) => app(a, cols[i % 4], top + Math.floor(i / 4) * rowH, size, os)).join('')

  let extra = ''
  if (os === 'android') {
    // at-a-glance date and a search bar, then dock
    extra += text(28, 84, 'Thu 3 Dec', { size: 20, weight: 400, fill: '#FFFFFF' }) +
      `<rect x="20" y="${H - 64}" width="${W - 40}" height="46" rx="23" fill="#FFFFFF" fill-opacity=".9"/>` +
      glyph('search', 38, H - 52, 22, '#444746', 2.2) +
      text(70, H - 35.5, 'Search', { size: 14.5, fill: '#444746' })
    extra += `<rect x="${W / 2 - 50}" y="${H - 10}" width="100" height="4" rx="2" fill="#FFFFFF" fill-opacity=".8"/>`
  } else {
    // page dots, then dock with Phone, Messages, Maps, Camera
    extra += `<rect x="${W / 2 - 38}" y="${H - 132}" width="76" height="24" rx="12" fill="#FFFFFF" fill-opacity=".22"/>` +
      glyph('search', W / 2 - 30, H - 126.5, 13, '#FFFFFF', 2.4) + text(W / 2 + 7, H - 115.5, 'Search', { size: 11.5, weight: 500, fill: '#FFFFFF', anchor: 'middle' }) +
      `<rect x="12" y="${H - 98}" width="${W - 24}" height="86" rx="30" fill="#FFFFFF" fill-opacity=".25"/>` +
      ['Phone', 'Messages', 'Maps', 'Camera'].map((n, i) => app(APPS.find(a => a.name === n), cols[i], H - 84, size, os, false)).join('') +
      `<rect x="${W / 2 - 66}" y="${H - 8}" width="132" height="4.5" rx="2.25" fill="#FFFFFF"/>`
  }

  const allowed = APPS.filter(a => a.ok).map(a => a.name)
  const blocked = APPS.filter(a => !a.ok).map(a => a.name)
  const alt = `A simplified ${os === 'android' ? 'Android' : 'iPhone'} home screen. Allowed back, in colour: ${allowed.join(', ')}. Left blocked, faded with a lock: ${blocked.join(', ')}.`
  const OW = W + BEZEL * 2
  const OH = H + BEZEL * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OW} ${OH}" width="${OW}" height="${OH}" role="img"><title>${esc(alt)}</title>` +
    `<rect x="0" y="0" width="${OW}" height="${OH}" rx="${os === 'android' ? 30 : 40}" fill="#1D1D1F"/>` +
    `<defs><clipPath id="${id}-clip"><rect x="0" y="0" width="${W}" height="${H}" rx="${os === 'android' ? 23 : 33}"/></clipPath>` +
    `<linearGradient id="${id}-wall" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${wall[0]}"/><stop offset=".55" stop-color="${wall[1]}"/><stop offset="1" stop-color="${wall[2]}"/></linearGradient></defs>` +
    `<g transform="translate(${BEZEL} ${BEZEL})"><g clip-path="url(#${id}-clip)"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-wall)"/>` +
    statusBar(os) + grid + extra + '</g></g></svg>'
}

async function main () {
  const svgDir = path.join(root, 'assets/guides/screens')
  const pngDir = path.join(root, 'exports/png')
  fs.mkdirSync(pngDir, { recursive: true })
  const { chromium } = require('playwright')
  const browser = await chromium.launch()
  for (const os of ['ios', 'and']) {
    const svg = screen(os === 'and' ? 'android' : 'ios')
    const name = `${os}-home-allowlist`
    fs.writeFileSync(path.join(svgDir, name + '.svg'), svg)
    const page = await browser.newPage({ viewport: { width: W + BEZEL * 2, height: 640 }, deviceScaleFactor: 2 })
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
    await page.locator('svg').screenshot({ path: path.join(pngDir, name + '.png'), omitBackground: true })
    await page.close()
    console.log('wrote', name)
  }
  await browser.close()
}

main()
