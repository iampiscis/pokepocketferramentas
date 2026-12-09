const BASE = new URL('./', import.meta.url).href
const ARTE = {
  espectro: `${BASE}espectro.png`,
  piscada: `${BASE}espectro-piscada.png`,
  heroi: `${BASE}heroi.png`,
  olhaCima: `${BASE}heroi-olha-cima.png`,
  selo: `${BASE}selo.png`,
  fundo: `${BASE}fundo.jpg`
}
const LARG = 440
const ALT = 330
const MARGEM = 4
const LADO_MAX = 1000
const cache = new Map()
const espera = (ms, sinal) => new Promise((ok, falha) => {
  const t = setTimeout(ok, ms)
  sinal.addEventListener('abort', () => { clearTimeout(t); falha(new Error('parou')) }, { once: true })
})

function borra(a, w, h, r) {
  const t = new Float32Array(a.length)
  for (let y = 0; y < h; y++) {
    let s = 0
    for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) {
      t[y * w + x] = s / (2 * r + 1)
      s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0
    for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) {
      a[y * w + x] = s / (2 * r + 1)
      s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]
    }
  }
}

function contorno(src, escala) {
  const chave = `${src}|${escala}`
  if (cache.has(chave)) return cache.get(chave)
  const p = new Promise((ok) => {
    const img = new Image()
    img.onload = () => {
      const iw = img.naturalWidth, ih = img.naturalHeight
      const k = Math.max(1, Math.floor(LADO_MAX / Math.max(iw, ih)))
      const m = MARGEM * escala * k, w = iw * k + 2 * m, h = ih * k + 2 * m
      const c = document.createElement('canvas')
      c.width = w; c.height = h
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, m, m, iw * k, ih * k)
      const dados = ctx.getImageData(0, 0, w, h), px = dados.data
      const a = new Float32Array(w * h)
      for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255
      const r = Math.max(2, Math.round(k * 0.9 * escala))
      borra(a, w, h, r); borra(a, w, h, r); borra(a, w, h, r)
      for (let i = 0; i < a.length; i++) {
        const d = Math.abs(a[i] - 0.5), v = d < 0.2 ? 1 : d > 0.34 ? 0 : 1 - (d - 0.2) / 0.14
        px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 255; px[i * 4 + 3] = Math.round(v * 255)
      }
      ctx.putImageData(dados, 0, 0)
      ok({ mascara: `url(${c.toDataURL()})`, sobra: { x: ((MARGEM * escala) / iw) * 100, y: ((MARGEM * escala) / ih) * 100 } })
    }
    img.src = src
  })
  cache.set(chave, p)
  return p
}

async function bordas(src, quantos) {
  const img = new Image()
  img.src = src
  await img.decode()
  const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, w, h).data
  const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] > 100
  const pontos = []
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    if (cheio(x, y) && !(cheio(x - 4, y) && cheio(x + 4, y) && cheio(x, y - 4) && cheio(x, y + 4))) pontos.push([x, y])
  }
  const ang = ([x, y]) => Math.atan2(y - h / 2, x - w / 2)
  pontos.sort((a, b) => ang(a) - ang(b))
  return pontos.length ? Array.from({ length: quantos }, (_, i) => {
    const [x, y] = pontos[Math.floor(((i + 0.5) / quantos) * pontos.length)]
    return { x: (x / w) * 100, y: (y / h) * 100 }
  }) : []
}

async function prima(caixa, src, ligado) {
  const luz = caixa.querySelector('.ep-luz')
  caixa.classList.toggle('on', ligado)
  if (!ligado) return
  const { mascara, sobra } = await contorno(src, 4)
  luz.style.inset = `-${sobra.y}% -${sobra.x}%`
  luz.style.webkitMaskImage = mascara
  luz.style.maskImage = mascara
}

let preparo = null
/** Baixa e decodifica toda a arte da cena e já calcula as bordas da Prima. */
export function prepara() {
  return preparo ||= Promise.all([
    ...Object.values(ARTE).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}) }),
    contorno(ARTE.heroi, 4), contorno(ARTE.olhaCima, 4)
  ])
}

const MOLDE = `
  <div class="ep-chao"></div>
  <div class="ep-luz-baixo"></div>
  <div class="ep-palco ep-vazio">
    <div class="ep-aura"></div>
    <div class="ep-halo"></div>
    <div class="ep-feixe"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="ep-almas"></div>
    <div class="ep-espectro"></div>
    <span class="ep-cor-fx"><img class="ep-cor" alt=""><i class="ep-luz"></i><i class="ep-banho"></i><span class="ep-brilhos"></span></span>
    <div class="ep-olimpo"></div>
    <div class="ep-clarao"></div>
    <div class="ep-anel"></div>
  </div>
  <div class="ep-selo" hidden><img src="${ARTE.selo}" alt=""></div>
  <p class="ep-msg"></p>`

/** Cena em loop da Prima sendo recrutada: espectro, selo, mundo cinza, borda prismática, feixe e subida de luz. Devolve a função que para. */
export function cena(raiz) {
  raiz.classList.add('ep-cena')
  raiz.setAttribute('aria-hidden', 'true')
  const arena = document.createElement('div')
  arena.className = 'ep-arena'
  arena.innerHTML = MOLDE
  raiz.replaceChildren(arena)
  arena.style.setProperty('--fundo', `url(${ARTE.fundo})`)
  const $ = (s) => arena.querySelector(s)
  const palco = $('.ep-palco'), espectro = $('.ep-espectro'), corFx = $('.ep-cor-fx'), cor = $('.ep-cor')
  const banho = $('.ep-banho'), brilhos = $('.ep-brilhos'), selo = $('.ep-selo'), msg = $('.ep-msg')
  espectro.style.setProperty('--abre', `url(${ARTE.espectro})`)
  espectro.style.setProperty('--fecha', `url(${ARTE.piscada})`)

  const ajusta = () => raiz.style.setProperty('--k', String(raiz.clientWidth / LARG))
  const ro = new ResizeObserver(ajusta)
  ro.observe(raiz)
  ajusta()

  const almas = $('.ep-almas')
  for (let i = 0; i < 14; i++) {
    const e = document.createElement('i')
    e.style.cssText = `--x:${(i * 37) % 100}%;--s:${5 + (i % 5)}px;--t:${2.4 + (i % 4) * 0.55}s;--d:${-(i * 0.33)}s;--dx:${((i % 7) - 3) * 9}px`
    almas.append(e)
  }
  const olimpo = $('.ep-olimpo')
  for (let i = 0; i < 40; i++) {
    const r = (n) => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v) }
    const e = document.createElement('i')
    e.style.cssText = `--x:${(20 + r(1) * 60).toFixed(1)}%;--y:${(r(2) * 60).toFixed(1)}%;--s:${6 + Math.round(r(3) * 7)}px;--t:${(1.2 + r(4) * 1.3).toFixed(2)}s;--d:${(r(5) * 2.2).toFixed(2)}s;--dx:${((r(6) - 0.5) * 50).toFixed(0)}px;--h:${(180 + r(7) * 140).toFixed(0)}px`
    olimpo.append(e)
  }
  const anel = $('.ep-anel')
  for (let i = 0; i < 22; i++) {
    const e = document.createElement('i'), ang = (i / 22) * 2 * Math.PI, longe = 120 + (i % 3) * 20
    e.style.cssText = `--x0:${(Math.cos(ang) * 20).toFixed(1)}px;--y0:${(Math.sin(ang) * 17).toFixed(1)}px;--x1:${(Math.cos(ang) * longe).toFixed(1)}px;--y1:${(Math.sin(ang) * longe * 0.85).toFixed(1)}px`
    anel.append(e)
  }

  const veste = async (src) => {
    cor.src = src
    corFx.style.setProperty('--sprite', `url(${src})`)
    const pontos = await bordas(src, 9).catch(() => [])
    if (cor.src !== src) return
    brilhos.innerHTML = pontos.map((q, i) => `<i style="left:${q.x}%;top:${q.y}%;--d:${(-i * 0.41).toFixed(2)}s"></i>`).join('')
  }
  const diz = (texto, classe = '') => {
    msg.classList.remove('on')
    setTimeout(() => { msg.textContent = texto; msg.className = `ep-msg ${classe} on` }, 160)
  }
  const voa = (ms) => {
    const de = { x: LARG / 2 - 24, y: ALT - 52 }, ate = { x: LARG / 2 - 24, y: 184 }
    return selo.animate([
      { transform: `translate(${de.x}px, ${de.y + 10}px) rotate(0deg) scale(.3)`, opacity: 0 },
      { transform: `translate(${de.x}px, ${de.y}px) rotate(40deg) scale(.9)`, opacity: 1, offset: 0.14 },
      { transform: `translate(${de.x + 30}px, ${Math.min(de.y, ate.y) - 120}px) rotate(400deg) scale(1.1)`, offset: 0.5 },
      { transform: `translate(${ate.x}px, ${ate.y}px) rotate(720deg) scale(.8)` }
    ], { duration: ms, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' }).finished
  }
  const reinicia = () => {
    arena.className = 'ep-arena'
    palco.style.transition = 'none'
    palco.className = 'ep-palco ep-vazio'
    void palco.offsetWidth
    palco.style.transition = ''
    selo.hidden = true
    prima(corFx, ARTE.heroi, false)
    veste(ARTE.heroi)
  }
  const final = async () => {
    await veste(ARTE.olhaCima)
    await prima(corFx, ARTE.olhaCima, true)
    arena.className = 'ep-arena prima mundo-cinza parado'
    palco.className = 'ep-palco ganha-cor'
    msg.textContent = 'Prima recrutada · 1 em 24.000'
    msg.className = 'ep-msg prima on'
  }

  const ctrl = new AbortController()
  const sinal = ctrl.signal
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches
  new Image().src = ARTE.olhaCima
  contorno(ARTE.heroi, 4); contorno(ARTE.olhaCima, 4)

  const pisca = () => {
    if (sinal.aborted) return
    espectro.classList.add('fecha')
    setTimeout(() => espectro.classList.remove('fecha'), 150)
    setTimeout(pisca, 2200 + Math.random() * 2400)
  }

  const roda = async () => {
    if (reduz) return final()
    setTimeout(pisca, 1400)
    for (let volta = 0; ; volta++) {
      reinicia()
      if (volta) {
        await espera(250, sinal)
        palco.className = 'ep-palco chega'
      } else {
        palco.style.transition = 'none'
        palco.className = 'ep-palco'
        void palco.offsetWidth
        palco.style.transition = ''
        msg.textContent = 'Um inimigo caiu nas fendas do Selo'
        msg.className = 'ep-msg on'
      }
      if (volta) diz('Um inimigo caiu nas fendas do Selo')
      await espera(volta ? 1500 : 1300, sinal)
      selo.hidden = false
      diz('O selo voa...')
      await voa(720)
      if (sinal.aborted) return
      arena.classList.remove('impacto'); void arena.offsetWidth; arena.classList.add('impacto')
      selo.hidden = true
      arena.classList.add('mundo-cinza', 'prima')
      await prima(corFx, ARTE.heroi, true)
      palco.className = 'ep-palco ganha-cor'
      diz('O mundo perdeu a cor... uma Prima!')
      await espera(1500, sinal)
      banho.animate([{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }], { duration: 500, easing: 'ease-in-out' })
      setTimeout(() => { veste(ARTE.olhaCima); prima(corFx, ARTE.olhaCima, true) }, 250)
      arena.classList.add('feixe-on')
      palco.className = 'ep-palco ganha-cor sobe'
      await espera(700, sinal)
      diz('Prima recrutada · 1 em 24.000', 'prima')
      await espera(3600, sinal)
      arena.classList.remove('feixe-on')
      await espera(900, sinal)
      palco.className = 'ep-palco ganha-cor some'
      msg.classList.remove('on')
      await espera(700, sinal)
      arena.classList.remove('mundo-cinza', 'prima')
      await espera(400, sinal)
    }
  }
  roda().catch(() => {})

  return () => {
    ctrl.abort()
    ro.disconnect()
  }
}
