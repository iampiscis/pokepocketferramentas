const W = 120
const H = 90
const CHAO = 78
const D = 6
const VEL = 0.6
const VX = 6
const VY = 18
const VW = 96
const VH = 72
const PAL = {
  q: '#3a3440', p: '#f783ac', b: '#4dabf7',
  k: '#141014', r: '#e03131', R: '#ff6b6b', x: '#a61e1e', w: '#f1f3f5', W: '#ffffff', M: '#adb5bd', y: '#ffd34d', Y: '#fff3bf', o: '#e2a93f', O: '#b07a1e',
  d: '#2b2326', D: '#4a3f45', h: '#6b5f65', g: '#2f9e44', G: '#51cf66', L: '#8ce99a', s: '#2b8a3e', c: '#5c616b', C: '#7a8089', E: '#9aa0a8', F: '#c3c8ce', n: '#41454d'
}
const MAPAS = {
  bola: ['....kkkk....', '..kkRRrrkk..', '.kRWWRrrrrk.', '.kRWRrrrrxk.', 'kRRrrrrrrrxk', 'kkkkkwwkkkkk', 'kwwwkWwkwwMk', 'kwwwwkkwwwMk', '.kwwwwwwwMk.', '.kMwwwwwMMk.', '..kkMMMMkk..', '....kkkk....'],
  bolaTopo: ['....kkkk....', '..kkRRrrkk..', '.kRWWRrrrrk.', '.kRWRrrrrxk.', 'kRRrrrrrrrxk', 'kkkkkkkkkkkk'],
  bolaBase: ['kkkkkwwkkkkk', 'kwwwkWwkwwMk', 'kwwwwkkwwwMk', '.kwwwwwwwMk.', '.kMwwwwwMMk.', '..kkMMMMkk..', '....kkkk....'],
  nuvem: ['.........FFFF...........', '.....FFFFEEEEFF..FFF....', '...FFEEEEEEEEEFFFEEEF...', '..FEEEEEECCEEEEEEEEEEF..', '.FEEECCCCCCCCEEEECCEEEF.', 'FEECCCCCCCCCCCCCCCCCCCEF', 'ECCCCCcccccCCCCCCcccCCCE', '.CcccccccccccccccccccccC', '..cccnnnnnnnnnnnnnnnccc.', '....nnnnnnnnnnnnnnnnn...'],
  pote: ['...YyYyyYyYyyY...', '..yYyoyYyyoyYyy..', '.yyoyyyYyoyyyoyy.', 'kkkkkkkkkkkkkkkkk', 'khhhhhhhhhhhhhhhk', '.kDDhDDDDDDDDDDk.', '.kddDdddddddddDk.', '.kdddddddddddddk.', '..kddddddddddDk..', '...kkdddddddkk...', '....kkkkkkkkk....', '....k.......k....'],
  trevo4: ['..GG.....GG..', '.GLLG...GLLG.', 'GLLLLG.GLLLLG', 'GLLsLGGGLsLLG', '.GLLsGsGsLLG.', '..GGGGsGGGG..', '.GLLsGsGsLLG.', 'GLLsLGGGLsLLG', 'GLLLLG.GLLLLG', '.GLLG.s.GLLG.', '..GG..s..GG..', '.......s.....', '.......s.....'],
  trevo3: ['.G.G.', 'GLGLG', '.GsG.', '..s..'],
  estrela: ['..Y..', '.YyY.', 'YyWyY', '.YyY.', '..Y..'],
  alerta: ['.kkkkk.', 'kWWkWWk', 'kWWkWWk', 'kWWkWWk', 'kWWWWWk', 'kWWkWWk', '.kkkkk.', '..kk...', '..k....'],
  pena: ['..k', '.kk', 'kk.', 'k..'],
  gato1: ['...............k..k', '..............kqkkqk', '..............kkkkkk', 'kk............kYkYkk', '.k............kkkpkk', '.k..kkkkkkkkkkkkkkk.', '..kkqqkkkkkkkkkkkk..', '...kkkkkkkkkkkkkkk..', '....kk.kk.....kk.kk.', '....k...k.....k...k.'],
  gato2: ['...............k..k', '..............kqkkqk', '..............kkkkkk', 'k.............kYkYkk', 'k.............kkkpkk', '.k..kkkkkkkkkkkkkkk.', '..kkqqkkkkkkkkkkkk..', '...kkkkkkkkkkkkkkk..', '.....kk.kk...kk.kk..', '......k..k....k..k..'],
  gatoSentado: ['.......k..k', '......kqkkqk', '......kkkkkk', '......kYkYkk', '......kkkpkk', 'kk...kkkkkk.', '.k..kkkkkkk.', '.k.kkqkkkkk.', '..kkqkkkkkk.', '...kkkkkkkk.', '...kkk.kkkk.'],
  gatoPisca: ['.......k..k', '......kqkkqk', '......kkkkkk', '......kkkkkk', '......kkkpkk', 'kk...kkkkkk.', '.k..kkkkkkk.', '.k.kkqkkkkk.', '..kkqkkkkkk.', '...kkkkkkkk.', '...kkk.kkkk.'],
  lata: ['.kkkkkk.', 'kbbbbbbk', 'kMMMMMMk', 'kwwwwwwk', 'kwbbbbwk', 'kwwwwwwk', 'kMMMMMMk', '.kkkkkk.']
}
const POKES = {
  rattata: { url: 'https://pokeidle.io/assets/asset-packs/outfits/male/70019/outfits-male-70019-00-dcde040593d5.webp', caixa: [9, 8, 25, 30], q: [[206, 2, 32, 32], [240, 2, 32, 32], [274, 2, 32, 32]] },
  murkrow: { url: 'https://pokeidle.io/assets/asset-packs/outfits/male/363/outfits-male-363-00-345efa743238.webp', caixa: [37, 34, 53, 61], q: [[1058, 2, 64, 64], [1124, 2, 64, 64], [1190, 2, 64, 64], [1256, 2, 64, 64], [1322, 2, 64, 64], [1388, 2, 64, 64], [1454, 2, 64, 64], [1520, 2, 64, 64]] },
  mew: { url: 'https://pokeidle.io/assets/asset-packs/outfits/male/70151/outfits-male-70151-00-546f8eb336ba.webp', caixa: [3, 0, 27, 32], q: [[206, 2, 32, 32], [240, 2, 32, 32], [274, 2, 32, 32]] },
  celebi: { url: 'https://pokeidle.io/assets/asset-packs/outfits/male/70251/outfits-male-70251-00-3e0498618a86.webp', caixa: [7, 4, 24, 27], q: [[206, 2, 32, 32], [240, 2, 32, 32], [274, 2, 32, 32]] }
}
const imagens = new Map()
function imagem(url) {
  if (!imagens.has(url)) { const im = new Image(); im.decoding = 'async'; im.src = url; imagens.set(url, im) }
  const im = imagens.get(url)
  return im.complete && im.naturalWidth ? im : null
}
function poke(x, nome, t, cx, base, { escala = 1, alfa = 1, vira = false, vermelho = 0 } = {}) {
  const p = POKES[nome]
  const im = imagem(p.url)
  if (!im) return null
  const [qx, qy, qw, qh] = p.q[Math.floor(t / 0.15) % p.q.length]
  const [x0, , x1, y1] = p.caixa
  const w = Math.max(1, Math.round(qw * escala))
  const h = Math.max(1, Math.round(qh * escala))
  const dx = Math.round(cx - ((x0 + x1) / 2) * escala)
  const dy = Math.round(base - y1 * escala)
  const tmp = vermelho > 0 ? tinta(im, qx, qy, qw, qh, vermelho) : null
  x.save()
  x.globalAlpha = alfa
  if (vira) { x.translate(Math.round(cx) * 2, 0); x.scale(-1, 1) }
  if (tmp) x.drawImage(tmp, 0, 0, qw, qh, dx, dy, w, h)
  else x.drawImage(im, qx, qy, qw, qh, dx, dy, w, h)
  x.restore()
  return true
}
const telaTinta = document.createElement('canvas')
function tinta(im, qx, qy, qw, qh, v) {
  telaTinta.width = qw
  telaTinta.height = qh
  const c = telaTinta.getContext('2d')
  c.imageSmoothingEnabled = false
  c.drawImage(im, qx, qy, qw, qh, 0, 0, qw, qh)
  c.globalCompositeOperation = 'source-atop'
  c.globalAlpha = v
  c.fillStyle = '#ff6b6b'
  c.fillRect(0, 0, qw, qh)
  return telaTinta
}

const cache = new Map()
function mapa(nome) {
  if (cache.has(nome)) return cache.get(nome)
  const m = MAPAS[nome]
  const c = document.createElement('canvas')
  c.width = Math.max(...m.map((l) => l.length))
  c.height = m.length
  const x = c.getContext('2d')
  m.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') { x.fillStyle = PAL[l[i]]; x.fillRect(i, j, 1, 1) } })
  cache.set(nome, c)
  return c
}
const semente = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646 }
const lerp = (a, b, p) => a + (b - a) * Math.max(0, Math.min(1, p))
const prog = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
const pulo = (t, a, dur = 0.35, h = 9) => (t >= a && t <= a + dur ? -Math.sin(Math.PI * (t - a) / dur) * h : 0)
const passou = (ant, t, m) => (ant <= t ? ant < m && t >= m : ant < m || t >= m)
const passo = (t) => -(Math.floor(t * 8) % 2)
function caminho(t, trechos) {
  for (const [a, b, x0, x1] of trechos) if (t < b) return t < a ? x0 : { x: lerp(x0, x1, prog(t, a, b)), anda: true }
  return trechos[trechos.length - 1][3]
}
const pos = (v) => (typeof v === 'number' ? { x: v, anda: false } : v)

function fundo() {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  x.fillStyle = 'rgba(255, 233, 163, 0.16)'
  x.fillRect(0, CHAO, W, 1)
  x.fillStyle = 'rgba(255, 233, 163, 0.05)'
  x.fillRect(0, CHAO + 1, W, H - CHAO - 1)
  return { c, x }
}
const FUNDOS = {
  dupla: () => fundo().c,
  trevo: () => {
    const { c, x } = fundo()
    const r = semente(11)
    for (let i = 0; i < 6; i++) x.drawImage(mapa('trevo3'), Math.floor(r() * (W - 6)), CHAO + 2 + Math.floor(r() * 6))
    return c
  },
  estrela: () => fundo().c,
  rattata: () => fundo().c,
  gato: () => fundo().c,
  espelho: () => fundo().c
}
let arcoPx = null
const ARCO = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa']
function arcoIris(x, t, cresce, alfa) {
  if (!arcoPx) {
    arcoPx = []
    for (let y = 0; y < CHAO; y++) for (let xx = 0; xx < W; xx++) {
      const dx = xx + 0.5 - 55
      const dy = CHAO + 4 - (y + 0.5)
      const i = Math.floor((45 - Math.hypot(dx, dy)) / 3)
      if (i >= 0 && i < 6 && dy > 0) arcoPx.push([xx, y, i, 1 - Math.atan2(dy, dx) / Math.PI])
    }
  }
  const onda = (t * 0.45) % 1.6 - 0.3
  for (const [xx, y, i, f] of arcoPx) {
    if (f > cresce) continue
    const borda = cresce < 1 ? Math.max(0, 1 - (cresce - f) * 12) : 0
    const luz = Math.max(0, 1 - Math.abs(f - onda) * 7)
    x.globalAlpha = alfa * (0.78 + 0.22 * Math.sin(t * 3 + f * 9))
    x.fillStyle = ARCO[i]
    x.fillRect(xx, y, 1, 1)
    if (luz > 0 || borda > 0) { x.globalAlpha = alfa * Math.max(luz * 0.55, borda * 0.8); x.fillStyle = '#ffffff'; x.fillRect(xx, y, 1, 1) }
  }
  x.globalAlpha = 1
  if (cresce >= 1) for (const [k, f] of [[0, 0.18], [1, 0.47], [2, 0.8]]) {
    const ang = Math.PI * (1 - f)
    const px = 55 + Math.cos(ang) * 46
    const py = CHAO + 4 - Math.sin(ang) * 46
    x.globalAlpha = alfa * Math.max(0, Math.sin(t * 2.5 + k * 2.1))
    x.drawImage(mapa('estrela'), Math.round(px) - 2, Math.round(py) - 2)
  }
  x.globalAlpha = 1
}
function disco(x, cx, cy, r, cor) {
  x.fillStyle = cor
  for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1) }
}
const arcoMini = []
function arcoFlutuante(x, t, cresce, alfa, cx, base) {
  if (!arcoMini.length) for (let y = -19; y <= 0; y++) for (let xx = -19; xx <= 19; xx++) {
    const d = Math.hypot(xx + 0.5, y - 0.5)
    const i = Math.floor((18.5 - d) / 2)
    if (i >= 0 && i < 6) arcoMini.push([xx, y, i, 1 - Math.atan2(-(y - 0.5), xx + 0.5) / Math.PI])
  }
  const sol = Math.min(1, cresce * 1.4)
  if (sol > 0) {
    const sx = cx + 13
    const sy = base - 15
    x.globalAlpha = alfa * 0.9
    x.strokeStyle = '#ffe066'
    for (let k = 0; k < 8; k++) {
      const a = t * 0.8 + (k * Math.PI) / 4
      const r0 = 7 * sol
      const r1 = (10 + (k % 2) * 2) * sol
      for (let r = r0; r < r1; r++) { x.fillStyle = '#ffe066'; x.fillRect(Math.round(sx + Math.cos(a) * r), Math.round(sy + Math.sin(a) * r), 1, 1) }
    }
    disco(x, Math.round(sx), Math.round(sy), Math.max(1, Math.round(5 * sol)), '#ffd43b')
    disco(x, Math.round(sx) - 1, Math.round(sy) - 1, Math.max(1, Math.round(3 * sol)), '#fff3bf')
    x.globalAlpha = 1
  }
  const onda = (t * 0.45) % 1.6 - 0.3
  for (const [xx, y, i, f] of arcoMini) {
    if (f > cresce) continue
    const luz = Math.max(0, 1 - Math.abs(f - onda) * 6)
    x.globalAlpha = alfa * (0.85 + 0.15 * Math.sin(t * 3 + f * 9))
    x.fillStyle = ARCO[i]
    x.fillRect(cx + xx, base + y, 1, 1)
    if (luz > 0) { x.globalAlpha = alfa * luz * 0.5; x.fillStyle = '#ffffff'; x.fillRect(cx + xx, base + y, 1, 1) }
  }
  x.globalAlpha = alfa * cresce
  x.fillStyle = '#ffffff'
  for (const px of [cx - 15, cx + 15]) { x.fillRect(px - 5, base - 2, 10, 3); x.fillRect(px - 3, base - 4, 6, 2); x.fillRect(px - 6, base, 12, 2) }
  x.globalAlpha = 1
}
function feixe(x, cx, topo, alfa) {
  for (let y = topo; y < CHAO; y++) {
    const p = (y - topo) / (CHAO - topo)
    const meia = Math.round(5 + p * 12)
    x.globalAlpha = alfa * (0.16 - p * 0.06)
    x.fillStyle = '#fff3bf'
    x.fillRect(cx - meia, y, meia * 2, 1)
  }
  x.globalAlpha = 1
}
let ceuBonitoC = null
function ceuBonito() {
  if (ceuBonitoC) return ceuBonitoC
  const c = document.createElement('canvas')
  c.width = W
  c.height = CHAO
  const x = c.getContext('2d')
  const cores = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa']
  for (let y = 0; y < CHAO; y++) for (let xx = 0; xx < W; xx++) {
    const i = Math.floor((52 - Math.hypot(xx + 0.5 - 62, y + 0.5 - CHAO - 6)) / 3)
    if (i >= 0 && i < 6) { x.globalAlpha = 0.8; x.fillStyle = cores[i]; x.fillRect(xx, y, 1, 1) }
  }
  x.globalAlpha = 1
  ceuBonitoC = c
  return c
}
let nuvemEscuraC = null
function nuvemEscura() {
  if (nuvemEscuraC) return nuvemEscuraC
  const m = mapa('nuvem')
  const c = document.createElement('canvas')
  c.width = m.width * 2
  c.height = m.height * 2
  const x = c.getContext('2d')
  x.imageSmoothingEnabled = false
  x.drawImage(m, 0, 0, c.width, c.height)
  x.globalCompositeOperation = 'source-atop'
  x.globalAlpha = 0.55
  x.fillStyle = '#1b1f24'
  x.fillRect(0, 0, c.width, c.height)
  nuvemEscuraC = c
  return c
}
let tempestadeC = null
function tempestade() {
  if (tempestadeC) return tempestadeC
  const c = document.createElement('canvas')
  c.width = W
  c.height = CHAO
  const x = c.getContext('2d')
  const r = semente(9)
  for (let i = 0; i < 34; i++) {
    const cx = Math.floor(r() * (W + 10)) - 5
    const cy = VY + Math.floor(r() * 9)
    const w = 10 + Math.floor(r() * 18)
    x.fillStyle = ['#343a40', '#495057', '#5c636a'][Math.floor(r() * 3)]
    x.fillRect(cx - w / 2, cy, w, 4 + Math.floor(r() * 5))
  }
  tempestadeC = c
  return c
}

function halo(x, cx, cy, r, a, cor = '#fff3bf') {
  for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
    const d = Math.hypot(xx, yy) / r
    if (d > 1) continue
    x.globalAlpha = a * (1 - d) * (1 - d)
    x.fillStyle = cor
    x.fillRect(Math.round(cx + xx), Math.round(cy + yy), 1, 1)
  }
  x.globalAlpha = 1
}

const tintaTela = document.createElement('canvas')
const ALTURA_BONECO = 32
function normalizar(im) {
  try {
    const c = document.createElement('canvas')
    c.width = im.naturalWidth
    c.height = im.naturalHeight
    const x = c.getContext('2d')
    x.drawImage(im, 0, 0)
    const d = x.getImageData(0, 0, c.width, c.height).data
    let x0 = c.width
    let y0 = c.height
    let x1 = -1
    let y1 = -1
    for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y }
    if (x1 < 0) return im
    const w = x1 - x0 + 1
    const h = y1 - y0 + 1
    let f = ALTURA_BONECO / h
    if (f > 0.9 && f < 1.15) f = 1
    const o = document.createElement('canvas')
    o.width = Math.max(1, Math.round(w * f))
    o.height = Math.max(1, Math.round(h * f))
    const ox = o.getContext('2d')
    ox.imageSmoothingEnabled = false
    ox.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height)
    return o
  } catch { return im }
}
const centro = (s, cx) => Math.round(cx - (s.img ? s.img.width : 24) / 2)
function boneco(x, s, bx, opts = {}) {
  const img = s.img
  const w = img ? img.width : 24
  const h = img ? img.height : 30
  const esc = opts.agacha ? 0.82 : opts.murcha ? 0.92 : 1
  const hh = Math.round(h * esc)
  const by = CHAO + 1 - hh + Math.round(opts.dy || 0)
  x.globalAlpha = 0.3
  x.fillStyle = '#000'
  x.fillRect(Math.round(bx + w / 2 - 9), CHAO, 18, 2)
  x.globalAlpha = 1
  if (img && opts.tinta > 0) {
    const t = tintaTela
    t.width = w
    t.height = hh
    const c = t.getContext('2d')
    c.imageSmoothingEnabled = false
    c.drawImage(img, 0, 0, w, hh)
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = '#4dabf7'
    const alt = Math.round(hh * 0.42 * opts.tinta)
    c.fillRect(0, 0, w, alt)
    for (let i = 3; i < w - 3; i += 5) c.fillRect(i, alt, 2, Math.round(((i * 7) % 5 + 2) * opts.tinta))
    x.drawImage(t, Math.round(bx), by)
  } else if (img) x.drawImage(img, Math.round(bx), by, w, hh)
  else {
    x.fillStyle = '#6b5a60'
    x.fillRect(Math.round(bx) + 8, by + 2, 8, 8)
    x.fillRect(Math.round(bx) + 4, by + 12, 16, hh - 12)
  }
  return { x: bx, w, topo: by, meio: bx + w / 2 }
}

function particulas(s, dt, x) {
  s.parts = s.parts.filter((p) => (p.vida -= dt) > 0)
  for (const p of s.parts) {
    p.vy += (p.g || 0) * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (p.balanca) p.x += Math.sin(p.vida * 8) * 0.3
    if (p.chao && p.y >= CHAO) { p.y = CHAO; if (p.tipo === 'gota') { p.vida = 0; respingo(s, p.x, CHAO) } else { p.vy *= -0.35; p.vx *= 0.6; if (Math.abs(p.vy) < 8) { p.vy = 0; p.g = 0 } } }
    x.globalAlpha = Math.min(1, p.vida / (p.fade || 0.4))
    if (p.tipo === 'moeda') { x.fillStyle = '#b07a1e'; x.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); x.fillStyle = Math.floor(p.vida * 10) % 2 ? '#ffe066' : '#fff3bf'; x.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2) }
    else if (p.tipo === 'estrela') x.drawImage(mapa('estrela'), Math.round(p.x) - 2, Math.round(p.y) - 2)
    else if (p.tipo === 'pena') x.drawImage(mapa('pena'), Math.round(p.x), Math.round(p.y))
    else if (p.tipo === 'gota') { x.fillStyle = '#d0ebff'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 3); x.fillStyle = '#74c0fc'; x.fillRect(Math.round(p.x), Math.round(p.y) + 2, 1, 1) }
    else { x.fillStyle = p.cor; x.fillRect(Math.round(p.x), Math.round(p.y), p.tam || 1, p.tam || 1) }
  }
  x.globalAlpha = 1
}
function respingo(s, px, py) {
  for (let i = 0; i < 2; i++) s.parts.push({ x: px, y: py - 1, vx: (Math.random() - 0.5) * 26, vy: -18 - Math.random() * 16, g: 160, vida: 0.25, cor: '#a5d8ff', fade: 0.25 })
}
function brilhos(s, px, py, n = 10, cores = ['#ffe066', '#fff3bf', '#ffffff']) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2
    const v = 18 + Math.random() * 38
    s.parts.push(Math.random() < 0.3 ? { tipo: 'estrela', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, g: 20, vida: 0.9, fade: 0.5 } : { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 30, vida: 0.7, cor: cores[i % cores.length] })
  }
}
function poeira(s, px, py) { s.parts.push({ x: px, y: py, vx: -10 - Math.random() * 20, vy: -6 - Math.random() * 8, g: 20, vida: 0.4, cor: '#ced4da', tam: 2, fade: 0.4 }) }

function lancamento(x, t, ini, alvo, a, b, altura) {
  const p = prog(t, a, b)
  x.save()
  x.translate(Math.round(lerp(ini[0], alvo[0], p)), Math.round(lerp(ini[1], alvo[1], p) - Math.sin(Math.PI * p) * altura))
  x.rotate(Math.floor(p * 8) * (Math.PI / 2))
  x.drawImage(mapa('bola'), -6, -6)
  x.restore()
}
function bolaChao(x, bx, balanca = 0) {
  x.save()
  x.translate(Math.round(bx), CHAO)
  x.rotate(balanca * 0.35)
  x.drawImage(mapa('bola'), -6, -12)
  x.restore()
}
const balancando = (t, momentos) => (momentos.some((a) => t >= a && t < a + 0.24) ? Math.sin(t * 40) : 0)
const arremesso = (t, a) => (t > a - 0.25 && t < a ? -2 : t >= a && t < a + 0.2 ? 2 : 0)

const CENAS = {
  dupla: {
    passo(s, t, ant, x) {
      const c = { x: centro(s, 46) }
      const pegou = t >= 4.5
      const dy = pulo(t, 3.2, 0.35, 10) + pulo(t, 3.65, 0.35, 7)
      const ceu = t < 3.1 ? 0 : t < 5.2 ? prog(t, 3.1, 3.6) : 1 - prog(t, 5.2, 6)
      const base = Math.round(VY + 20 - (1 - ceu) * 10 + Math.sin(t * 2) * 1.5)
      if (ceu > 0) { feixe(x, 46, base, ceu); arcoFlutuante(x, t, prog(t, 3.1, 3.9), t < 5.2 ? 1 : ceu, 46, base) }
      const b = boneco(x, s, c.x + arremesso(t, 1.5), { dy })
      const alvo = [84, CHAO - 24]
      const chegou = prog(t, 0.2, 1.3)
      const some = prog(t, 2.2, 2.5)
      for (const [nome, cx, fase] of [['mew', 78, 0], ['celebi', 94, 1.3]]) {
        if (t >= 2.5) continue
        const base = lerp(-12, CHAO - 14 + Math.sin(t * 3 + fase) * 2, 1 - (1 - chegou) ** 2)
        poke(x, nome, t, lerp(lerp(cx + 30, cx, chegou), alvo[0], some), lerp(base, alvo[1] + 4, some), { escala: Math.max(0.15, 1 - some), vermelho: some })
      }
      if (t >= 1.55 && t < 2.2) lancamento(x, t, [b.x + b.w - 4, b.topo + 8], alvo, 1.55, 2.2, 16)
      if (t >= 2.2 && t < 2.5) { halo(x, alvo[0], alvo[1], 10, 0.8, '#ffc9c9'); x.drawImage(mapa('bola'), alvo[0] - 6, alvo[1] - 6) }
      if (t >= 2.5 && t < 2.8) { const p = prog(t, 2.5, 2.8); x.drawImage(mapa('bola'), alvo[0] - 6, Math.round(lerp(alvo[1], CHAO - 12, p * p))) }
      if (t >= 2.8 && !pegou) {
        bolaChao(x, alvo[0], balancando(t, [2.55, 2.75]))
        if (t > 3.1) halo(x, alvo[0], CHAO - 6, 9, 0.3 + 0.15 * Math.sin(t * 8))
      }
      if (pegou && t < 5) {
        const p = prog(t, 4.5, 4.9)
        const bx = lerp(alvo[0], b.x + b.w - 4, p)
        const by = lerp(CHAO - 6, b.topo + 10, p) - Math.sin(Math.PI * p) * 14
        halo(x, bx, by, 8, 0.45)
        x.drawImage(mapa('bola'), Math.round(bx) - 6, Math.round(by) - 6)
      }
      if (passou(ant, t, 5)) brilhos(s, b.x + b.w - 4, b.topo + 10, 12)
      if (passou(ant, t, 2.2)) brilhos(s, alvo[0], alvo[1], 10, ['#ffc9c9', '#ffffff', '#ff8787'])
      if (passou(ant, t, 3.1)) { brilhos(s, alvo[0] - 4, CHAO - 8, 14); brilhos(s, alvo[0] + 4, CHAO - 8, 14) }
    }
  },
  trevo: {
    passo(s, t, ant, x) {
      const c = { x: centro(s, 46) }
      const agacha = t > 2.4 && t < 3.2
      const dy = pulo(t, 3.6, 0.35, 10) + pulo(t, 4.05, 0.35, 7)
      const b = boneco(x, s, c.x, { dy, agacha })
      const solo = [70, CHAO - 12]
      const mao = [b.x + b.w - 8, b.topo + 4]
      const cima = [b.meio - 6, b.topo - 15]
      let p = solo
      let cresce = prog(t, 0.2, 0.9)
      if (t >= 2.8 && t < 3.2) p = [lerp(solo[0], mao[0], prog(t, 2.8, 3.2)), lerp(solo[1], mao[1], prog(t, 2.8, 3.2))]
      else if (t >= 3.2 && t < 3.5) p = [lerp(mao[0], cima[0], prog(t, 3.2, 3.5)), lerp(mao[1], cima[1], prog(t, 3.2, 3.5))]
      else if (t >= 3.5) p = cima
      if (t >= 2.8) cresce = t < 5 ? 1 : 1 - prog(t, 5, 5.3)
      if (passou(ant, t, 5)) brilhos(s, p[0] + 6, p[1] + 6, 16, ['#8ce99a', '#ffe066', '#ffffff'])
      if (cresce <= 0) return
      const tam = Math.max(1, Math.round(13 * cresce))
      halo(x, p[0] + 6.5, p[1] + 6, t >= 3.2 ? 11 : 8, (t >= 3.2 ? 0.6 : 0.3 + 0.2 * Math.sin(t * 6)) * cresce)
      x.drawImage(mapa('trevo4'), Math.round(p[0] + (13 - tam) / 2), Math.round(p[1] + 13 - tam), tam, tam)
      if (passou(ant, t, 0.9)) brilhos(s, solo[0] + 6, solo[1] + 6, 6, ['#8ce99a', '#ffffff'])
      if (t >= 3.5 && Math.random() < 0.25) brilhos(s, p[0] + 6, p[1] + 6, 1, ['#8ce99a', '#ffe066'])
      if (passou(ant, t, 3.2)) brilhos(s, p[0] + 6, p[1] + 6, 14, ['#8ce99a', '#ffe066', '#ffffff'])
    }
  },
  rattata: {
    passo(s, t, ant, x) {
      const c = { x: centro(s, 46) }
      const murcha = t > 3.9 && t < 5.6
      const ceu = t < 3.1 ? 0 : t < 5.2 ? prog(t, 3.1, 3.6) : 1 - prog(t, 5.2, 6)
      if (ceu > 0) {
        const nv = nuvemEscura()
        const nx = 22
        const ny = Math.round(VY + 4 - (1 - ceu) * 10 + Math.sin(t * 2) * 1)
        if (ceu > 0.5) for (let i = 0; i < 2; i++) s.parts.push({ tipo: 'gota', x: nx + 4 + Math.random() * (nv.width - 8), y: ny + nv.height - 3, vx: -6, vy: 120 + Math.random() * 30, vida: 1, chao: true })
        if (t >= 3.9 && t < 4.12) {
          let yy = ny + nv.height - 2
          let xx = nx + 24
          while (yy < CHAO - 2) { x.fillStyle = '#fff3bf'; x.fillRect(Math.round(xx) - 1, yy, 3, 3); x.fillStyle = '#ffe066'; x.fillRect(Math.round(xx), yy, 1, 3); yy += 3; xx += (yy % 6 < 3 ? 2 : -2) }
        }
        x.globalAlpha = ceu
        x.drawImage(nv, nx, ny)
        x.globalAlpha = 1
      }
      const dy = pulo(t, 3.15, 0.3, 8)
      const b = boneco(x, s, c.x + arremesso(t, 1.5), { dy, murcha })
      const lugar = 86
      const some = prog(t, 2.2, 2.5)
      if (t < 2.5) {
        const chega = prog(t, 0, 0.9)
        const rx = lerp(130, lugar, chega)
        if (chega < 1 && Math.random() < 0.4) poeira(s, rx + 6, CHAO - 1)
        poke(x, 'rattata', chega < 1 ? t * 2 : t, lerp(rx, lugar, some), lerp(CHAO, CHAO - 6, some), { escala: Math.max(0.15, 1 - some), vermelho: some, vira: true })
      } else if (t >= 3.1 && t < 4.1) {
        const rx = lugar + prog(t, 3.2, 4.1) * 46
        if (Math.random() < 0.5) poeira(s, rx - 6, CHAO - 1)
        poke(x, 'rattata', t * 2, rx, CHAO + pulo(t, 3.1, 0.25, 6))
      }
      const alvo = [lugar, CHAO - 10]
      if (t >= 1.55 && t < 2.2) lancamento(x, t, [b.x + b.w - 4, b.topo + 8], alvo, 1.55, 2.2, 14)
      if (t >= 2.2 && t < 2.5) { halo(x, alvo[0], alvo[1], 9, 0.7, '#ffc9c9'); x.drawImage(mapa('bola'), alvo[0] - 6, alvo[1] - 6) }
      if (t >= 2.5 && t < 3.1) bolaChao(x, lugar, balancando(t, [2.55, 2.75, 2.95]))
      if (t >= 3.1 && t < 4.4) {
        x.drawImage(mapa('bolaBase'), lugar - 6, CHAO - 7)
        x.save()
        x.translate(lugar - 6, CHAO - 7)
        x.rotate(-0.9 * prog(t, 3.1, 3.25))
        x.drawImage(mapa('bolaTopo'), 0, -6)
        x.restore()
      }
      if (passou(ant, t, 3.1)) brilhos(s, lugar, CHAO - 8, 14, ['#ffffff', '#ffc9c9', '#ced4da'])
      if (passou(ant, t, 4.4)) for (let i = 0; i < 8; i++) poeira(s, lugar + (Math.random() - 0.5) * 10, CHAO - 4)
      if (t >= 3.15 && t < 3.9) x.drawImage(mapa('alerta'), Math.round(b.meio) + 4, b.topo - 12)
      if (murcha) { x.fillStyle = '#4dabf7'; for (let i = 0; i < 3; i++) x.fillRect(Math.round(b.meio) - 6 + i * 5, b.topo - 7 + ((Math.floor(t * 6) + i) % 3), 1, 3) }
    }
  },
  gato: {
    passo(s, t, ant, x) {
      const recua = t < 2.5 ? 0 : t < 2.8 ? prog(t, 2.5, 2.8) : t < 4.6 ? 1 : 1 - prog(t, 4.6, 5.2)
      const b = boneco(x, s, centro(s, 44) - recua * 6, { dy: pulo(t, 2.5, 0.3, 8), murcha: t > 3.6 && t < 4.6 })
      let gx = 128
      let sentado = false
      if (t >= 0.8 && t < 2.4) gx = lerp(128, 72, prog(t, 0.8, 2.4))
      else if (t >= 2.4 && t < 3.8) { gx = 72; sentado = true }
      else if (t >= 3.8) gx = lerp(72, -30, prog(t, 3.8, 5.8))
      if (sentado) x.drawImage(mapa((t > 2.9 && t < 3.02) || (t > 3.4 && t < 3.5) ? 'gatoPisca' : 'gatoSentado'), Math.round(gx) - 2, CHAO - 11)
      else if (t >= 0.8) { x.save(); x.translate(Math.round(gx) + 19, CHAO - 10); x.scale(-1, 1); x.drawImage(mapa(Math.floor(t * 8) % 2 ? 'gato1' : 'gato2'), 0, 0); x.restore() }
      if (t >= 2.5 && t < 3.4) x.drawImage(mapa('alerta'), Math.round(b.meio) + 4, b.topo - 12)
    }
  },
  espelho: {
    passo(s, t, ant, x) {
      const sw = s.img ? s.img.width : 24
      const sh = s.img ? s.img.height : 30
      const mw = Math.max(24, Math.round(sw * 0.8) + 4)
      const mh = Math.min(CHAO - 7 - VY - 6, Math.max(32, sh + 6))
      const bx0 = Math.round(54 - (sw + 6 + mw) / 2)
      const mx = bx0 + sw + 6
      const my = CHAO - 7 - mh
      const quebra = 3.1
      const vidro = t < quebra ? 1 : t < 5.4 ? 0 : prog(t, 5.4, 6)
      const dy = t < 2.4 ? -(Math.floor(t * 3) % 2) : pulo(t, quebra + 0.05, 0.3, 8)
      const murcha = t > 3.6 && t < 5.2
      const treme = t > 2.9 && t < quebra ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0
      x.fillStyle = '#7a4f10'
      x.fillRect(mx + 3, my + mh, 2, CHAO - my - mh)
      x.fillRect(mx + mw - 5, my + mh, 2, CHAO - my - mh)
      x.fillRect(mx + 1, CHAO - 1, 6, 1)
      x.fillRect(mx + mw - 7, CHAO - 1, 6, 1)
      x.fillRect(mx - 2, my - 2, mw + 4, mh + 4)
      x.fillStyle = '#c48a2c'
      x.fillRect(mx - 1, my - 1, mw + 2, 1)
      x.fillRect(mx - 1, my - 1, 1, mh + 2)
      x.fillRect(mx + mw / 2 - 2, my - 4, 4, 2)
      x.fillStyle = '#1b1f24'
      x.fillRect(mx, my, mw, mh)
      if (vidro > 0) {
        x.save()
        x.globalAlpha = vidro
        const g = x.createLinearGradient(mx, my, mx + mw, my + mh)
        g.addColorStop(0, '#a5d8ff')
        g.addColorStop(1, '#4dabf7')
        x.fillStyle = g
        x.fillRect(mx, my, mw, mh)
        x.beginPath()
        x.rect(mx, my, mw, mh)
        x.clip()
        if (s.img) {
          const w = s.img.width
          const h = s.img.height
          x.globalAlpha = vidro * 0.8
          x.translate(mx + mw / 2, 0)
          x.scale(-1, 1)
          x.drawImage(s.img, Math.round(-w / 2) + treme, my + mh + 2 - h + Math.round(dy))
        }
        x.restore()
        x.globalAlpha = 0.5 * vidro
        x.fillStyle = '#ffffff'
        for (let i = 0; i < 8; i++) x.fillRect(mx + 3 + i, my + 11 - i, 1, 1)
        for (let i = 0; i < 5; i++) x.fillRect(mx + 3 + i, my + 16 - i, 1, 1)
        x.globalAlpha = 1
      }
      if (t >= 2.4 && t < quebra) {
        const p = prog(t, 2.4, 2.9)
        x.fillStyle = '#ffffff'
        const cx = mx + Math.round(mw / 2)
        const cy = my + Math.round(mh * 0.4)
        for (const [ang, len] of [[0.3, 13], [1.6, 17], [2.6, 12], [3.9, 13], [5.1, 12]]) for (let i = 0; i < len * p * (mw / 24); i++) x.fillRect(Math.round(cx + Math.cos(ang + Math.sin(i) * 0.2) * i), Math.round(cy + Math.sin(ang + Math.sin(i) * 0.2) * i), 1, 1)
      }
      if (passou(ant, t, quebra)) for (let i = 0; i < 26; i++) s.parts.push({ x: mx + Math.random() * mw, y: my + Math.random() * mh, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, g: 160, vida: 1.6 + Math.random() * 0.8, cor: Math.random() < 0.5 ? '#d0ebff' : '#74c0fc', tam: 2, chao: true, fade: 0.6 })
      const b = boneco(x, s, bx0 + treme, { dy, murcha })
      if (t >= quebra + 0.05 && t < 3.9) x.drawImage(mapa('alerta'), Math.round(b.meio) + 4, b.topo - 12)
      if (murcha) { x.fillStyle = '#4dabf7'; for (let i = 0; i < 3; i++) x.fillRect(Math.round(b.meio) - 6 + i * 5, b.topo - 7 + ((Math.floor(t * 6) + i) % 3), 1, 3) }
    }
  },
  estrela: {
    passo(s, t, ant, x) {
      const r = semente(5)
      for (let i = 0; i < 14; i++) {
        const sx = Math.floor(r() * W)
        const sy = VY + Math.floor(r() * (CHAO - 30 - VY))
        x.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))
        x.fillStyle = '#fff3bf'
        x.fillRect(sx, sy, 1, 1)
      }
      x.globalAlpha = 1
      const p = prog(t, 1.4, 2.7)
      if (p > 0 && p < 1) {
        const cx = lerp(-6, 126, p)
        const cy = lerp(VY + 2, VY + 30, p)
        for (let i = 1; i < 16; i++) { x.globalAlpha = (1 - i / 16) * 0.9; x.fillStyle = i < 4 ? '#fff3bf' : '#ffe066'; x.fillRect(Math.round(cx - i * 2.6), Math.round(cy - i * 0.6), 2, 1) }
        x.globalAlpha = 1
        halo(x, cx, cy, 5, 0.5)
        x.drawImage(mapa('estrela'), Math.round(cx) - 2, Math.round(cy) - 2)
      }
      const c = { x: centro(s, 54) }
      const dy = pulo(t, 2.9, 0.35, 10) + pulo(t, 3.35, 0.35, 7)
      const b = boneco(x, s, c.x, { dy })
      if (t > 2.9 && t < 4.4 && Math.random() < 0.2) s.parts.push({ tipo: 'estrela', x: b.meio + (Math.random() - 0.5) * 10, y: b.topo, vx: (Math.random() - 0.5) * 8, vy: -14 - Math.random() * 8, vida: 1.4, fade: 0.7 })
    }
  }
}

const INICIO = performance.now()
const vivas = new Set()
let rodando = false
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)')
function laco(agora) {
  for (const s of vivas) s.quadro(agora)
  if (vivas.size && !semMovimento.matches) requestAnimationFrame(laco)
  else rodando = false
}
function acordar() { if (!rodando && vivas.size && !semMovimento.matches) { rodando = true; requestAnimationFrame(laco) } }
const vigia = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { for (const e of es) { const s = e.target._cena; if (!s) continue; if (e.isIntersecting) { s.ultimo = null; vivas.add(s) } else vivas.delete(s) } acordar() }) : null

export function criarCena(canvas, id, urlBoneco) {
  const cena = CENAS[id]
  const x = canvas.getContext('2d')
  x.imageSmoothingEnabled = false
  const bg = FUNDOS[id]()
  const s = { img: null, parts: [], t: 0, ant: 0, ultimo: null }
  for (const p of Object.values(POKES)) imagem(p.url)
  if (urlBoneco) {
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => { s.img = normalizar(im); if (semMovimento.matches) s.quadro(performance.now()) }
    im.onerror = () => { if (im.crossOrigin) { im.crossOrigin = null; im.removeAttribute('crossorigin'); im.src = urlBoneco + (urlBoneco.includes('?') ? '&' : '?') + 'r' } }
    im.src = urlBoneco
  }
  s.quadro = (agora) => {
    const dt = s.ultimo == null ? 0 : Math.min(0.05, (agora - s.ultimo) / 1000)
    s.ultimo = agora
    s.t = ((agora - INICIO) / 1000) * VEL
    const t = semMovimento.matches ? 3.4 : s.t % D
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.clearRect(0, 0, VW, VH)
    x.setTransform(1, 0, 0, 1, -VX, -VY)
    x.drawImage(bg, 0, 0)
    cena.passo(s, t, s.ant, x)
    particulas(s, dt * VEL, x)
    s.ant = t
  }
  canvas._cena = s
  if (vigia) vigia.observe(canvas)
  else { vivas.add(s); acordar() }
  s.quadro(performance.now())
  return s
}
export function congelar(canvas, t) {
  const s = canvas._cena
  if (!s) return
  vivas.delete(s)
  if (vigia) vigia.unobserve(canvas)
  s.ultimo = null
  for (let k = Math.max(0, t - 2); k <= t + 1e-6; k += 1 / 30) s.quadro(INICIO + (k / VEL) * 1000)
}
export const LARGURA = VW
export const ALTURA = VH
