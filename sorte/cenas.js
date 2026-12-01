const W = 120
const H = 90
const CHAO = 78
const D = 6
const VEL = 0.6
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
  escada: () => fundo().c
}
let ceuBonitoC = null
function ceuBonito() {
  if (ceuBonitoC) return ceuBonitoC
  const c = document.createElement('canvas')
  c.width = W
  c.height = CHAO
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, CHAO)
  g.addColorStop(0, '#74c0fc')
  g.addColorStop(0.6, '#d0ebff')
  g.addColorStop(1, '#fff0f6')
  x.fillStyle = g
  x.fillRect(0, 0, W, CHAO)
  const cores = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa']
  for (let y = 0; y < CHAO; y++) for (let xx = 0; xx < W; xx++) {
    const i = Math.floor((52 - Math.hypot(xx + 0.5 - 62, y + 0.5 - CHAO - 6)) / 3)
    if (i >= 0 && i < 6) { x.globalAlpha = 0.8; x.fillStyle = cores[i]; x.fillRect(xx, y, 1, 1) }
  }
  x.globalAlpha = 1
  x.fillStyle = '#ffffff'
  for (const [cx, cy, w] of [[8, 14, 16], [92, 10, 18], [52, 22, 10]]) { x.fillRect(cx, cy, w, 3); x.fillRect(cx + 3, cy - 2, w - 7, 2); x.fillRect(cx + 1, cy + 3, w - 2, 1) }
  ceuBonitoC = c
  return c
}
let tempestadeC = null
function tempestade() {
  if (tempestadeC) return tempestadeC
  const c = document.createElement('canvas')
  c.width = W
  c.height = CHAO
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, CHAO)
  g.addColorStop(0, '#212529')
  g.addColorStop(1, '#495057')
  x.fillStyle = g
  x.fillRect(0, 0, W, CHAO)
  const r = semente(9)
  for (let i = 0; i < 26; i++) {
    const cx = Math.floor(r() * W)
    const cy = Math.floor(r() * 14)
    const w = 10 + Math.floor(r() * 18)
    x.fillStyle = r() < 0.5 ? '#343a40' : '#3d434a'
    x.fillRect(cx - w / 2, cy, w, 4 + Math.floor(r() * 4))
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
      const c = { x: 10 }
      const pegou = t >= 4.5
      const dy = pulo(t, 3.5, 0.35, 10) + pulo(t, 3.95, 0.35, 7)
      const ceu = t < 3.4 ? 0 : t < 4.9 ? prog(t, 3.4, 4) : 1 - prog(t, 5.1, 6)
      if (ceu > 0) { x.globalAlpha = ceu; x.drawImage(ceuBonito(), 0, 0); x.globalAlpha = 1 }
      const b = boneco(x, s, c.x + arremesso(t, 1.5), { dy })
      const alvo = [86, CHAO - 28]
      const chegou = prog(t, 0.2, 1.3)
      const some = prog(t, 2.2, 2.5)
      for (const [nome, cx, fase] of [['mew', 76, 0], ['celebi', 100, 1.3]]) {
        if (t >= 2.5) continue
        const base = lerp(-12, CHAO - 14 + Math.sin(t * 3 + fase) * 2, 1 - (1 - chegou) ** 2)
        poke(x, nome, t, lerp(lerp(cx + 30, cx, chegou), alvo[0], some), lerp(base, alvo[1] + 4, some), { escala: Math.max(0.15, 1 - some), vermelho: some })
      }
      if (t >= 1.55 && t < 2.2) lancamento(x, t, [b.x + b.w - 4, b.topo + 8], alvo, 1.55, 2.2, 16)
      if (t >= 2.2 && t < 2.5) { halo(x, alvo[0], alvo[1], 10, 0.8, '#ffc9c9'); x.drawImage(mapa('bola'), alvo[0] - 6, alvo[1] - 6) }
      if (t >= 2.5 && t < 2.8) { const p = prog(t, 2.5, 2.8); x.drawImage(mapa('bola'), alvo[0] - 6, Math.round(lerp(alvo[1], CHAO - 12, p * p))) }
      if (t >= 2.8 && !pegou) {
        bolaChao(x, alvo[0], balancando(t, [3.0]))
        if (t > 3.4) halo(x, alvo[0], CHAO - 6, 9, 0.3 + 0.15 * Math.sin(t * 8))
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
      if (passou(ant, t, 3.4)) { brilhos(s, alvo[0] - 4, CHAO - 8, 14); brilhos(s, alvo[0] + 4, CHAO - 8, 14) }
    }
  },
  trevo: {
    passo(s, t, ant, x) {
      const c = { x: 34 }
      const agacha = t > 2.4 && t < 3.2
      const dy = pulo(t, 3.6, 0.35, 10) + pulo(t, 4.05, 0.35, 7)
      const b = boneco(x, s, c.x, { dy, agacha })
      const solo = [72, CHAO - 12]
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
      const c = { x: 8 }
      const murcha = t > 3.9 && t < 5.6
      const ceu = t < 3.2 ? 0 : t < 5 ? prog(t, 3.2, 3.8) : 1 - prog(t, 5.2, 6)
      if (ceu > 0) {
        x.globalAlpha = ceu
        x.drawImage(tempestade(), 0, 0)
        x.globalAlpha = 1
        for (let i = 0; i < Math.round(5 * ceu); i++) s.parts.push({ tipo: 'gota', x: Math.random() * (W + 20), y: -4, vx: -18, vy: 150, vida: 1, chao: true })
        if (t >= 3.9 && t < 4.05) { x.globalAlpha = 0.5; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1 }
      }
      const dy = pulo(t, 3.15, 0.3, 8)
      const b = boneco(x, s, c.x + arremesso(t, 1.5), { dy, murcha })
      const lugar = 90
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
      const b = boneco(x, s, 22 - recua * 6, { dy: pulo(t, 2.5, 0.3, 8), murcha: t > 3.6 && t < 4.6 })
      let gx = 128
      let sentado = false
      if (t >= 0.8 && t < 2.4) gx = lerp(128, 56, prog(t, 0.8, 2.4))
      else if (t >= 2.4 && t < 3.8) { gx = 56; sentado = true }
      else if (t >= 3.8) gx = lerp(56, -30, prog(t, 3.8, 5.8))
      if (sentado) x.drawImage(mapa((t > 2.9 && t < 3.02) || (t > 3.4 && t < 3.5) ? 'gatoPisca' : 'gatoSentado'), Math.round(gx) - 2, CHAO - 11)
      else if (t >= 0.8) { x.save(); x.translate(Math.round(gx) + 19, CHAO - 10); x.scale(-1, 1); x.drawImage(mapa(Math.floor(t * 8) % 2 ? 'gato1' : 'gato2'), 0, 0); x.restore() }
      if (t >= 2.5 && t < 3.4) x.drawImage(mapa('alerta'), Math.round(b.meio) + 4, b.topo - 12)
    }
  },
  escada: {
    passo(s, t, ant, x) {
      const ax = 66
      const topo = CHAO - 40
      const perna = (x0, x1) => { for (let i = 0; i <= 40; i++) { const yy = topo + i; const xx = Math.round(lerp(x0, x1, i / 40)); x.fillStyle = '#7a4f10'; x.fillRect(xx, yy, 3, 1); x.fillStyle = '#c48a2c'; x.fillRect(xx + 1, yy, 1, 1) } }
      perna(ax - 2, ax - 18)
      for (let i = 1; i <= 4; i++) { const yy = topo + i * 8; const x0 = Math.round(lerp(ax - 2, ax - 18, (yy - topo) / 40)); x.fillStyle = '#7a4f10'; x.fillRect(x0 + 1, yy, ax - x0 - 1, 2); x.fillStyle = '#c48a2c'; x.fillRect(x0 + 1, yy, ax - x0 - 1, 1) }
      const tinta = t < 2.7 ? 0 : t < 4.4 ? prog(t, 2.7, 3.3) : 1 - prog(t, 4.4, 5.8)
      const treme = t > 4.4 && t < 5.4 ? (Math.floor(t * 14) % 2 ? 1 : -1) : 0
      const b = boneco(x, s, 50 + treme, { dy: pulo(t, 3.35, 0.3, 6), tinta, murcha: t > 3.6 && t < 4.4 })
      if (t > 4.4 && t < 5.6 && Math.random() < 0.5) s.parts.push({ x: b.x + 6 + Math.random() * (b.w - 12), y: b.topo + 6, vx: (Math.random() - 0.5) * 30, vy: -10, g: 120, vida: 0.5, cor: '#4dabf7', tam: 1, chao: true, fade: 0.3 })
      perna(ax + 2, ax + 18)
      const vira = t < 2.3 ? 0 : t < 2.6 ? prog(t, 2.3, 2.6) : t < 3.3 ? 1 : 1 - prog(t, 3.3, 3.6)
      x.save()
      x.translate(ax + 3, topo - 1)
      x.rotate(-vira * 1.9)
      x.drawImage(mapa('lata'), -4, -8)
      x.restore()
      if (t >= 2.55 && t < 3.3) for (let i = 0; i < 3; i++) s.parts.push({ x: ax - 6 + Math.random() * 3, y: topo + 2, vx: (Math.random() - 0.5) * 6, vy: 40 + Math.random() * 30, g: 140, vida: 0.5, cor: Math.random() < 0.5 ? '#4dabf7' : '#74c0fc', tam: 2, chao: true, fade: 0.3 })
      for (const p of s.parts) if (p.cor && p.cor.startsWith('#4d') && p.y > b.topo && p.x > b.x + 4 && p.x < b.x + b.w - 4 && p.y < b.topo + 6) { p.vida = 0 }
      const poca = t < 2.7 ? 0 : t < 4.6 ? prog(t, 2.7, 3.4) : 1 - prog(t, 4.6, 5.9)
      if (poca > 0) { x.globalAlpha = 0.7 * poca; x.fillStyle = '#4dabf7'; x.fillRect(ax - 16, CHAO, Math.round(26 * poca), 1); x.globalAlpha = 1 }
      if (t >= 3.3 && t < 4.4) for (let i = 0; i < 3; i++) { const a = t * 5 + (i * Math.PI * 2) / 3; x.drawImage(mapa('estrela'), Math.round(b.meio + Math.cos(a) * 10) - 2, Math.round(b.topo - 4 + Math.sin(a) * 3) - 2) }
    }
  },
  estrela: {
    passo(s, t, ant, x) {
      const r = semente(5)
      for (let i = 0; i < 14; i++) {
        const sx = Math.floor(r() * W)
        const sy = Math.floor(r() * (CHAO - 30))
        x.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))
        x.fillStyle = '#fff3bf'
        x.fillRect(sx, sy, 1, 1)
      }
      x.globalAlpha = 1
      const p = prog(t, 1.4, 2.7)
      if (p > 0 && p < 1) {
        const cx = lerp(-6, 126, p)
        const cy = lerp(4, 34, p)
        for (let i = 1; i < 16; i++) { x.globalAlpha = (1 - i / 16) * 0.9; x.fillStyle = i < 4 ? '#fff3bf' : '#ffe066'; x.fillRect(Math.round(cx - i * 2.6), Math.round(cy - i * 0.6), 2, 1) }
        x.globalAlpha = 1
        halo(x, cx, cy, 5, 0.5)
        x.drawImage(mapa('estrela'), Math.round(cx) - 2, Math.round(cy) - 2)
      }
      const c = { x: 44 }
      const dy = pulo(t, 2.9, 0.35, 10) + pulo(t, 3.35, 0.35, 7)
      const b = boneco(x, s, c.x, { dy })
      if (t > 2.9 && t < 4.4 && Math.random() < 0.2) s.parts.push({ tipo: 'estrela', x: b.meio + (Math.random() - 0.5) * 10, y: b.topo, vx: (Math.random() - 0.5) * 8, vy: -14 - Math.random() * 8, vida: 1.4, fade: 0.7 })
    }
  }
}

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
    im.onload = () => { s.img = im; if (semMovimento.matches) s.quadro(performance.now()) }
    im.src = urlBoneco
  }
  s.quadro = (agora) => {
    const dt = s.ultimo == null ? 0 : Math.min(0.05, (agora - s.ultimo) / 1000)
    s.ultimo = agora
    s.t += dt * VEL
    const t = semMovimento.matches ? 3.4 : s.t % D
    x.clearRect(0, 0, W, H)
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
export const LARGURA = W
export const ALTURA = H
