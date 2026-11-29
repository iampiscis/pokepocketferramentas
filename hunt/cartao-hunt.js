import { carregarRecursos, pecas } from '../calculadora/cartao.js'

const { L, A, DISPLAY, TEXTO, fundo, pedestal, desenharSprite, brilho, texto, caberFonte, retArred, quantizar, carregarSprite } = pecas

async function spriteDe(src) {
  if (!src) return null
  const sp = await carregarSprite({ url: src })
  return sp
}

function bloco(c, x, y, w, h, rotulo, valor, sub, cor) {
  retArred(c, x, y, w, h, 20)
  c.fillStyle = 'rgba(22, 11, 16, 0.78)'
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = 'rgba(255, 233, 163, 0.16)'
  c.stroke()
  texto(c, rotulo.toUpperCase(), x + 24, y + 38, { fonte: `900 22px ${TEXTO}`, cor: '#e6c9b9' })
  const px = caberFonte(c, valor, w - 48, 60, 30, (p) => `${p}px ${DISPLAY}`)
  texto(c, valor, x + 24, y + 102, { fonte: `${px}px ${DISPLAY}`, cor })
  if (sub) texto(c, sub, x + 24, y + 140, { fonte: `800 22px ${TEXTO}`, cor: '#a88e86' })
}

export async function desenharCartaoHunt(d) {
  const [{ bola }, pk, hunt] = await Promise.all([carregarRecursos(), spriteDe(d.spritePk), spriteDe(d.spriteHunt)])
  const tela = document.createElement('canvas')
  tela.width = L
  tela.height = A
  const c = tela.getContext('2d')
  const cx = 245
  const base = 380
  fundo(c, { x: cx, y: base - 150, r: 290 })
  pedestal(c, cx, base, 280)
  let caixa = null
  if (pk) caixa = desenharSprite(c, pk, cx, base + 6, 290)
  else if (bola) c.drawImage(bola, cx - 85, base - 182, 170, 170)
  if (d.shiny && caixa) {
    brilho(c, Math.min(cx + 190, caixa.x + caixa.w + 16), Math.max(40, caixa.y + 10), 16, '#ffe9a3')
    brilho(c, Math.max(cx - 190, caixa.x - 18), caixa.y + caixa.h * 0.42, 10, '#fff6ef')
  }
  const pxPk = caberFonte(c, d.nome, 400, 48, 28, (p) => `${p}px ${DISPLAY}`)
  texto(c, d.nome, cx, 478, { fonte: `${pxPk}px ${DISPLAY}`, cor: d.shiny ? '#ffd34d' : '#fff6ef', alinha: 'center', sombra: '#1b1216' })
  texto(c, d.sub, cx, 520, { fonte: `900 26px ${TEXTO}`, cor: '#e6c9b9', alinha: 'center' })

  const x = 500
  const larg = 660
  texto(c, d.criterio.toUpperCase(), x, 92, { fonte: `900 24px ${TEXTO}`, cor: '#ffd34d' })
  const reserva = hunt ? 130 : 0
  const nome = d.hunt || 'Sem hunt'
  const px = caberFonte(c, nome, larg - reserva, 76, 40, (p) => `${p}px ${DISPLAY}`)
  const g = c.createLinearGradient(0, 110, 0, 110 + px)
  g.addColorStop(0, '#fff3c4')
  g.addColorStop(0.55, '#ffd34d')
  g.addColorStop(1, '#e2a93f')
  texto(c, nome, x, 110 + px * 0.84, { fonte: `${px}px ${DISPLAY}`, cor: g, sombra: '#3b1208' })
  if (hunt) desenharSprite(c, hunt, x + larg - 60, 110 + px + 10, 116)
  texto(c, d.huntSub || '', x, 110 + px + 52, { fonte: `900 32px ${TEXTO}`, cor: '#e6c9b9' })
  const y = 310
  const gap = 20
  const w = (larg - gap) / 2
  bloco(c, x, y, w, 170, d.rotuloValor || 'Rende', d.valor || '—', d.valorSub || '', '#ffe9a3')
  bloco(c, x + w + gap, y, w, 170, d.rotulo2 || 'Abates por hora', d.valor2 || '—', d.valor2Sub || '', '#4ade80')

  const yR = 588
  c.fillStyle = 'rgba(255, 233, 163, 0.12)'
  c.fillRect(500, yR - 26, 660, 1.5)
  const wR = texto(c, 'Onde caçar', 500, yR + 6, { fonte: `24px ${DISPLAY}`, cor: '#ffd34d' })
  const livre = 1160 - (500 + wR) - 24
  const t = d.rodape || ''
  for (let tam = 17; tam >= 12; tam--) {
    c.font = `700 ${tam}px ${TEXTO}`
    if (c.measureText(t).width <= livre || tam === 12) {
      texto(c, t, 1160, yR + 4, { fonte: `700 ${tam}px ${TEXTO}`, cor: 'rgba(168, 142, 134, 0.85)', alinha: 'right' })
      break
    }
  }
  quantizar(c, 4)
  return new Promise((ok, nao) => tela.toBlob((b) => (b ? ok(b) : nao(new Error('sem imagem'))), 'image/png'))
}
