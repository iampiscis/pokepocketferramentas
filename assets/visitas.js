;(() => {
  const el = document.getElementById('visitas')
  if (!el || document.documentElement.classList.contains('embed')) return
  const API = 'https://pokepocket-visitas.piscis.workers.dev/total'
  const GC = 'https://pokepocket.goatcounter.com/counter/TOTAL.json'
  const K = 'pp-visitas-n'
  const PERIODO = 30000
  const b = el.querySelector('b')
  const s = el.querySelector('span')
  const reduz = matchMedia('(prefers-reduced-motion: reduce)')
  const numero = (v) => { const n = Number(String(v ?? '').replace(/\D/g, '')); return n > 0 ? n : 0 }
  let atual = 0
  let alvo = 0
  let timer = 0
  let lido = 0

  const pinta = (n) => {
    b.textContent = n.toLocaleString('pt-BR')
    s.textContent = n === 1 ? 'visitante' : 'visitantes'
    el.hidden = false
  }
  const anda = () => {
    timer = 0
    if (atual >= alvo) return
    if (reduz.matches || !atual) atual = alvo
    else atual = Math.max(atual + 1, alvo - 40)
    pinta(atual)
    if (atual < alvo) timer = setTimeout(anda, Math.max(60, Math.min(600, 1500 / (alvo - atual))))
  }
  const chega = (n, salvar = true) => {
    if (salvar && n >= alvo) try { sessionStorage.setItem(K, JSON.stringify({ n, t: Date.now() })) } catch {}
    if (!(n > alvo)) return
    alvo = n
    if (!timer) anda()
  }
  const ler = async () => {
    if (Date.now() - lido < 5000) return
    lido = Date.now()
    try { const r = await fetch(API, { cache: 'no-store' }); if (r.ok) { const n = numero((await r.json()).total); if (n) return chega(n) } } catch {}
    try { const r = await fetch(`${GC}?t=${Math.floor(Date.now() / 60000)}`); if (r.ok) { const j = await r.json(); chega(numero(j.count ?? j.count_unique)) } } catch {}
  }

  let fresco = false
  try { const c = JSON.parse(sessionStorage.getItem(K)); if (c && c.n > 0) { chega(c.n, false); fresco = Date.now() - c.t < PERIODO } } catch {}
  if (!fresco) ler()
  setInterval(() => { if (document.visibilityState === 'visible') ler() }, PERIODO)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ler() })
})()
