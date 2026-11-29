import { carregarRecursos, pecas } from '../calculadora/cartao.js'

const { L, A, DISPLAY, TEXTO, fundo, desenharSprite, texto, caberFonte, retArred, quantizar, carregarSprite } = pecas

const url = (r) => new URL(r, import.meta.url).href

function imagem(src) {
  return new Promise((ok) => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => ok(i)
    i.onerror = () => ok(null)
    i.src = src
  })
}

async function svg(endereco, lado) {
  try {
    const r = await fetch(endereco)
    if (!r.ok) return null
    const t = (await r.text()).replace('<svg ', `<svg width="${lado}" height="${lado}" `)
    return imagem(URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })))
  } catch { return null }
}

function caixa(c, x, y, w, h, { r = 14, fundoCor = 'rgba(40, 22, 30, 0.62)', borda = 'rgba(255, 233, 163, 0.1)', destaque = false } = {}) {
  retArred(c, x, y, w, h, r)
  if (destaque) {
    const g = c.createLinearGradient(x, y, x + w, y + h)
    g.addColorStop(0, 'rgba(255, 211, 77, 0.16)')
    g.addColorStop(0.7, 'rgba(22, 11, 16, 0.72)')
    c.fillStyle = g
  } else c.fillStyle = fundoCor
  c.fill()
  c.lineWidth = destaque ? 2 : 1.5
  c.strokeStyle = destaque ? 'rgba(255, 211, 77, 0.55)' : borda
  c.stroke()
}

const rotulo = (c, t, x, y) => {
  c.save()
  c.letterSpacing = '1.2px'
  texto(c, t.toUpperCase(), x, y, { fonte: `900 14px ${TEXTO}`, cor: '#a88e86' })
  c.restore()
}

function valorMoeda(c, ic, v, x, y, tam, lado, cor) {
  if (ic) c.drawImage(ic, x, y - lado + Math.round(lado * 0.12), lado, lado)
  const px = caberFonte(c, v, 232 - 32 - lado - 8, tam, 16, (p) => `${p}px ${DISPLAY}`)
  texto(c, v, x + lado + 8, y, { fonte: `${px}px ${DISPLAY}`, cor })
}

function spriteCheio(c, sp, cx, base, lado) {
  const esc = Math.min(lado / sp.w, lado / sp.h)
  const w = Math.round(sp.w * esc)
  const h = Math.round(sp.h * esc)
  c.save()
  c.imageSmoothingEnabled = false
  c.shadowColor = 'rgba(0, 0, 0, 0.5)'
  c.shadowBlur = 18
  c.shadowOffsetY = 6
  c.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h, Math.round(cx - w / 2), Math.round(base - h), w, h)
  c.restore()
}

export async function desenharCartaoJogador(d) {
  const [, gema, coin, icone, outfit, ...time] = await Promise.all([
    carregarRecursos(),
    svg(url('../assets/gema.svg'), 64),
    svg(url('../assets/coin.svg'), 64),
    imagem(url('../assets/icone.png')),
    d.outfit ? carregarSprite({ url: d.outfit }) : null,
    ...d.time.map((p) => (p?.url ? carregarSprite({ url: p.url }) : null))
  ])
  const tela = document.createElement('canvas')
  tela.width = L
  tela.height = A
  const c = tela.getContext('2d')
  const cx = 224
  const cy = 250
  fundo(c, { x: cx, y: cy, r: 300 })
  c.strokeStyle = 'rgba(255, 233, 163, 0.16)'
  c.lineWidth = 1
  retArred(c, 14.5, 14.5, L - 29, A - 29, 26)
  c.stroke()

  if (icone) c.drawImage(icone, 48, 44, 36, 36)
  const wP = texto(c, 'Poke', 94, 71, { fonte: `900 24px ${TEXTO}`, cor: '#ffd34d' })
  texto(c, 'Pocket · Jogadores', 94 + wP, 71, { fonte: `900 24px ${TEXTO}`, cor: '#fff6ef' })

  const halo = c.createRadialGradient(cx, cy, 0, cx, cy, 150)
  halo.addColorStop(0, 'rgba(255, 211, 77, 0.22)')
  halo.addColorStop(0.45, 'rgba(255, 140, 90, 0.06)')
  halo.addColorStop(1, 'rgba(255, 211, 77, 0)')
  c.fillStyle = halo
  c.fillRect(cx - 150, cy - 150, 300, 300)
  if (outfit) {
    const esc = Math.max(1, Math.floor(190 / Math.max(outfit.w, outfit.h)))
    desenharSprite(c, outfit, cx, cy + (outfit.h * esc) / 2, 190)
  }

  const g = d.guild
  c.font = `20px ${DISPLAY}`
  const wTag = g ? c.measureText(g[0]).width + 20 : 0
  const pxN = caberFonte(c, d.nick, 340 - (g ? wTag + 12 : 0), 50, 26, (p) => `${p}px ${DISPLAY}`)
  c.font = `${pxN}px ${DISPLAY}`
  const wN = c.measureText(d.nick).width
  const x0 = cx - (wN + (g ? wTag + 12 : 0)) / 2
  texto(c, d.nick, x0, 402, { fonte: `${pxN}px ${DISPLAY}`, cor: '#fff6ef' })
  if (g) {
    const cor = g[1] || '#c9b8a8'
    const xt = x0 + wN + 12
    retArred(c, xt, 368, wTag, 34, 10)
    c.fillStyle = 'rgba(29, 16, 22, 0.9)'
    c.fill()
    c.save()
    c.globalAlpha = 0.18
    c.fillStyle = cor
    c.fill()
    c.restore()
    c.lineWidth = 2
    c.strokeStyle = cor
    c.save()
    c.globalAlpha = 0.6
    c.stroke()
    c.restore()
    texto(c, g[0], xt + 10, 393, { fonte: `20px ${DISPLAY}`, cor })
  }
  if (d.nivel) {
    c.font = `800 20px ${TEXTO}`
    const a = 'Nível '
    const wa = c.measureText(a).width
    c.font = `24px ${DISPLAY}`
    const wb = c.measureText(d.nivel).width
    const xa = cx - (wa + wb) / 2
    texto(c, a, xa, 444, { fonte: `800 20px ${TEXTO}`, cor: '#d8bfb1' })
    texto(c, d.nivel, xa + wa, 444, { fonte: `24px ${DISPLAY}`, cor: '#ffe9a3' })
  }

  const wm = (352 - 16) / 3
  d.mini.forEach(([v, t], i) => {
    const x = 48 + i * (wm + 8)
    caixa(c, x, 518, wm, 68, { fundoCor: 'rgba(22, 11, 16, 0.78)', borda: 'rgba(255, 233, 163, 0.12)' })
    const px = caberFonte(c, v, wm - 16, 26, 16, (p) => `${p}px ${DISPLAY}`)
    texto(c, v, x + wm / 2, 552, { fonte: `${px}px ${DISPLAY}`, alinha: 'center' })
    texto(c, t, x + wm / 2, 574, { fonte: `800 14px ${TEXTO}`, cor: '#a88e86', alinha: 'center' })
  })

  const X = 436
  const W = L - 48 - X
  rotulo(c, 'Mercado', X, 58)
  const wk = (W - 20) / 3
  d.kpis.forEach(([t, gm, cn, sinal], i) => {
    const x = X + i * (wk + 10)
    caixa(c, x, 72, wk, 118)
    texto(c, t, x + 16, 102, { fonte: `800 16px ${TEXTO}`, cor: '#d8bfb1' })
    const corG = sinal ? (gm.startsWith('−') ? '#fca5a5' : '#86efac') : '#ff9ed2'
    const corC = sinal ? (cn.startsWith('−') ? '#fca5a5' : '#86efac') : '#e9d49a'
    valorMoeda(c, gema, gm, x + 16, 146, 34, 26, corG)
    valorMoeda(c, coin, cn, x + 16, 176, 20, 18, corC)
  })

  rotulo(c, 'Time', X, 224)
  const wt = (W - 50) / 6
  for (let i = 0; i < 6; i++) {
    const x = X + i * (wt + 10)
    const p = d.time[i]
    caixa(c, x, 238, wt, 226, p ? {} : { fundoCor: 'rgba(22, 11, 16, 0.35)', borda: 'rgba(255, 233, 163, 0.05)' })
    if (!p) continue
    if (time[i]) spriteCheio(c, time[i], x + wt / 2, 384, 96)
    texto(c, p.nv, x + wt / 2, 414, { fonte: `800 15px ${TEXTO}`, cor: '#d8bfb1', alinha: 'center' })
  }

  rotulo(c, 'Destaques', X, 500)
  const wc = (W - 30) / 4
  d.chips.forEach(([v, t, top], i) => {
    const x = X + i * (wc + 10)
    caixa(c, x, 514, wc, 72, { destaque: !!top })
    const px = caberFonte(c, v, wc - 28, 26, 16, (p) => `${p}px ${DISPLAY}`)
    texto(c, v, x + 14, 548, { fonte: `${px}px ${DISPLAY}`, cor: '#ffe9a3' })
    c.font = `800 15px ${TEXTO}`
    let s = t
    while (s.length > 3 && c.measureText(s).width > wc - 28) s = `${s.slice(0, -2)}…`
    texto(c, s, x + 14, 572, { fonte: `800 15px ${TEXTO}`, cor: '#d8bfb1' })
  })

  quantizar(c, 4)
  return new Promise((ok, nao) => tela.toBlob((b) => (b ? ok(b) : nao(new Error('sem imagem'))), 'image/png'))
}
