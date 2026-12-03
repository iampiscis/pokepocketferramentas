import * as motor from '../calculadora/motor.js'

const LOCAL = new URLSearchParams(location.search).get('dados') === 'local'
const BASE = LOCAL ? '/jogteste/' : 'https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/jogadores/'
const POR_PAGINA = 40
const FAIXAS = [[1, 'Extremamente fraco', '#b0b5bc'], [2, 'Fraco', '#c94444'], [3, 'Mediano', '#f08830'], [4, 'Razoável', '#3a9a5c'], [5, 'Bom', '#8ee4a8'], [6, 'Forte', '#42ff9a'], [7, 'Poderoso', '#c8b4ff'], [8, 'Mítico', '#d896ff'], [9, 'Lendário', '#ffb8dc'], [Infinity, 'Divino', '#ff7ec8']]
const ABAS = [['c', 'Compras'], ['v', 'Vendas'], ['s', 'Shinies capturados']]
const ORDENS = [['recentes', 'Recentes'], ['valor', 'Maior valor'], ['nota', 'Melhor avaliação']]

const $ = (id) => document.getElementById(id)
const fmt = new Intl.NumberFormat('pt-BR')
const fmt1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const fmt2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmt3 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
const minusculo = (s) => String(s || '').trim().toLowerCase()
const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const IC = {
  compra: '<path d="M5 7.5h14l-1.3 11.2a1.5 1.5 0 0 1-1.5 1.3H7.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/>',
  venda: '<path d="M3.5 12.5 11.5 4.5h8v8l-8 8z"/><circle cx="15.5" cy="8.5" r="1.4"/>',
  shiny: '<path d="M12 2.5c.9 4.6 2.9 6.6 7.5 7.5-4.6.9-6.6 2.9-7.5 7.5-.9-4.6-2.9-6.6-7.5-7.5 4.6-.9 6.6-2.9 7.5-7.5z"/><path d="M19 16v4.5M16.75 18.25h4.5"/>',
  saldo: '<path d="M4 7h11M4 7l3-3M4 7l3 3M20 17H9M20 17l-3-3M20 17l-3 3"/>',
  topo: '<path d="M8 3.5h8V9a4 4 0 0 1-8 0z"/><path d="M8 5.5H5a3 3 0 0 0 3.2 4M16 5.5h3a3 3 0 0 1-3.2 4M12 13v3.5M8.5 20.5h7M9.5 16.5h5v4h-5z"/>',
  maior: '<path d="M4 19.5h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/>',
  ordem: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
  azarado: '<path d="M7 15a4 4 0 1 1 .9-7.9A5 5 0 0 1 17.6 9 3.5 3.5 0 0 1 17 16H7z"/><path d="M9 19l-1 2.5M13 19l-1 2.5M17 19l-1 2.5"/>',
  sortudo: '<path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(90 12 12)"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(180 12 12)"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(270 12 12)"/><path d="M12 12c.8 3.2 2.4 6 5 8.5"/>',
  jogador: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'
}

const st = { indice: null, nomes: [], fatias: new Map(), atual: null, aba: 'c', moeda: '', busca: '', ordem: 'recentes', mostrar: POR_PAGINA, motorPronto: false }

function el(tag, props = {}, filhos = []) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue
    if (k === 'class') e.className = v
    else if (k === 'text') e.textContent = v
    else if (k === 'html') e.innerHTML = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of [].concat(filhos)) if (f != null && f !== false) e.append(f)
  return e
}

function fnv(s) {
  let h = 0x811c9dc5
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
const fatiaDe = (nick) => (fnv(minusculo(nick)) % (st.indice?.fatias || 256)).toString(16).padStart(2, '0')

function curto(v) {
  const a = Math.abs(v)
  if (a >= 1e9) return `${fmt1.format(v / 1e9)} bi`
  if (a >= 1e6) return `${fmt1.format(v / 1e6)} mi`
  if (a >= 1e4) return `${fmt1.format(v / 1e3)} mil`
  return fmt.format(Math.round(v))
}
const moedaIc = (m) => el('img', { class: 'jg-moeda', src: `../assets/${m === 'o' ? 'gema' : 'coin'}.svg`, alt: m === 'o' ? 'Gemas' : 'Coins' })
const valor = (v, m) => el('span', { class: `jg-valor ${m === 'o' ? 'gema' : 'coin'}` }, [moedaIc(m), el('b', { text: curto(v) })])
const faixa = (n) => FAIXAS.find(([ate]) => n <= ate) || FAIXAS[FAIXAS.length - 1]

function quando(t) {
  const d = new Date(t)
  const hoje = new Date()
  const mesmoDia = d.toDateString() === hoje.toDateString()
  const ontem = new Date(hoje.getTime() - 864e5).toDateString() === d.toDateString()
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  if (mesmoDia) return ['Hoje', hora]
  if (ontem) return ['Ontem', hora]
  return [d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), hora]
}

const porNome = new Map()
function especiePorNome(nome) {
  const k = minusculo(String(nome || '').trim())
  if (!k) return null
  if (!porNome.has(k)) porNome.set(k, motor.buscarEspecies(nome, 8).find((x) => minusculo(x.nome) === k) || null)
  return porNome.get(k)
}

function sprite(e, shiny, tam = 40, nome = '') {
  const caixa = el('span', { class: 'jg-sprite', style: `width:${tam}px;height:${tam}px`, 'aria-hidden': 'true' })
  if (!st.motorPronto || (!e && !nome)) return caixa
  try {
    const esp = (e && motor.especie(e)) || especiePorNome(nome)
    const lt = shiny && esp?.lookShiny != null ? esp.lookShiny : esp?.looktype
    if (lt != null) {
      const img = el('img', { src: `../calculadora/jogo/sprites-png/${lt}.png`, alt: '', loading: 'lazy', decoding: 'async' })
      img.addEventListener('error', () => img.remove(), { once: true })
      caixa.append(img)
    }
  } catch {}
  return caixa
}

function lookDe(e, shiny, nome) {
  try {
    const esp = (e && motor.especie(e)) || especiePorNome(nome)
    return shiny && esp?.lookShiny != null ? esp.lookShiny : esp?.looktype ?? null
  } catch { return null }
}

const PNGS = '../calculadora/jogo/sprites-png/'
const BOLA = '../assets/pokebola.svg'
let fichaMod = null
const carregarFicha = () => (fichaMod ??= import('../posicionamento/ficha.js?v=20261203d').catch((err) => { fichaMod = null; throw err }))
const dataHora = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const precoTxt = (v, m) => (v > 0 ? `${fmt.format(v)} ${m === 'o' ? 'Gemas' : 'Coins'}` : null)

function spriteFicha(x) {
  const img = el('img', { alt: '', decoding: 'async' })
  const lt = x?.looktype ?? lookDe(x?.speciesId, !!x?.shiny, '')
  const bola = () => { img.src = BOLA; img.className = 'bola' }
  if (lt == null) bola()
  else {
    img.addEventListener('error', bola, { once: true })
    img.src = `${PNGS}${lt}.png`
  }
  return img
}

let posMemo = null
const lerPosicionamento = () => (posMemo ??= lerJson('../posicionamento/posicionamento.json').then((d) => {
  const m = new Map()
  for (const j of [...(d.jogadores || []), ...(d.outros || [])]) {
    const k = String(j.nick || '').toLowerCase()
    m.set(k, [...(m.get(k) || []), ...(j.pks || []).filter((x) => x.f?.ivs)])
  }
  return m
}).catch(() => { posMemo = null; return new Map() }))

async function fichaDoPosicionamento(dono, speciesId, shiny, nv) {
  const pks = (await lerPosicionamento()).get(String(dono || '').toLowerCase()) || []
  const cand = pks.filter((x) => x.speciesId === speciesId && !!x.shiny === !!shiny)
  if (!cand.length) return null
  const perto = (x) => Math.abs(x.f.level - (nv || 0))
  const x = cand.reduce((a, b) => (perto(b) < perto(a) ? b : a))
  const { poder, nota, ...f } = x.f
  return { ...x, f: { ...f, level: Math.max(nv || 0, f.level) } }
}

async function verFicha({ e, nome, shiny, dono, parcial, completa = false }) {
  try {
    await motor.carregar()
    const esp = (Number(e) > 0 ? motor.especie(e) : null) || especiePorNome(nome)
    const speciesId = esp?.speciesId ?? (Number(e) > 0 ? Number(e) : null)
    if (!speciesId) return
    const [{ abrirFicha }, cheia] = await Promise.all([carregarFicha(), completa ? fichaDoPosicionamento(dono, speciesId, shiny, parcial?.nv) : null])
    const p = cheia || { speciesId, nome: nome || esp?.nome, shiny: !!shiny, looktype: lookDe(speciesId, !!shiny, nome) }
    await abrirFicha({ p, j: { nick: dono }, alcance: null, tier: null, criar: el, spriteDe: spriteFicha, icone: null, parcial })
  } catch {}
}

function fichaNegocio(x, aba, nick) {
  const [t, e, nome, sh, nivel, pot, nota, moeda, preco, outro, q, iv, ref] = x
  const compra = aba === 'c'
  verFicha({
    e, nome, shiny: !!sh, dono: compra ? nick : outro,
    parcial: {
      nv: nivel, potencia: pot, nota: nota >= 0 ? nota : null, qualidade: q > 0 ? q : null,
      linhas: [['Preço', precoTxt(preco, moeda)], ['Vendedor', compra ? outro : nick], ['Comprador', compra ? nick : outro], ['Data', t ? dataHora(t) : null], ['IV', iv ? `${iv} de 192` : null], ['Refino', ref ? `+${ref}` : null]],
      aviso: `Ficha resumida com os dados da ${compra ? 'compra' : 'venda'} no Mercado. IVs e refino por atributo não aparecem.`
    }
  })
}

function fichaShiny(x, nick) {
  const [t, e, nome, nivel, pot, nota, q] = x
  verFicha({
    e, nome, shiny: true, dono: nick,
    parcial: {
      nv: nivel, potencia: pot, nota: nota >= 0 ? nota : null, qualidade: q > 0 ? q : null,
      linhas: [['Capturado por', nick], ['Data', t ? dataHora(t) : null]],
      aviso: 'Ficha resumida com os dados da captura. IVs e refino não aparecem.'
    }
  })
}

const abreFicha = (fn) => ({ title: 'Ver ficha', onclick: fn })

const PREVIA = 'https://pokepocket.piscis.workers.dev'
const b64url = (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const comPrazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), ms))])
const linksFeitos = new Map()
const sinal = (n) => (n ? `${n > 0 ? '+' : '−'}${curto(Math.abs(n))}` : '0')

function dadosCartao(j) {
  const c = somas(j.c)
  const v = somas(j.v)
  const t = j.t || {}
  const pngs = new URL('../calculadora/jogo/sprites-png/', location.href).href
  const chips = []
  const topo = (pos) => pos <= 3
  if (t.pvp) chips.push([`#${fmt.format(t.pvp[0])}`, 'PvP mensal', topo(t.pvp[0])])
  for (const [aba, pos, , tier] of [...(t.rk || [])].sort((a, b) => a[1] - b[1])) {
    if (chips.length >= 4) break
    chips.push([`#${fmt.format(pos)}`, aba === 'elo' && tier ? `Elo ${TIERS[tier] || tier}` : (RANKS[aba] || [aba])[0], topo(pos)])
  }
  for (const extra of [[fmt.format(j.c.length), 'compras'], [fmt.format(j.v.length), 'vendas'], [fmt.format(j.s.length), 'shinies capturados']]) if (chips.length < 4) chips.push(extra)
  return {
    nick: j.n,
    outfit: t.o ? new URL(`${BASE}o/${t.o}.png`, location.href).href : null,
    guild: t.g ? [t.g[0], t.g[2]] : null,
    nivel: t.nv ? fmt.format(t.nv) : null,
    mini: t.cap != null ? [[fmt.format(t.cap), 'capturas'], [fmt.format(t.sh || 0), 'shinies'], [fmt.format(t.p5 || 0), 'P5']] : [[fmt.format(j.c.length), 'compras'], [fmt.format(j.v.length), 'vendas'], [fmt.format(j.s.length), 'shinies']],
    kpis: [['Compras', c.o ? curto(c.o) : '0', c.g ? curto(c.g) : '0'], ['Vendas', v.o ? curto(v.o) : '0', v.g ? curto(v.g) : '0'], ['Saldo', sinal(v.o - c.o), sinal(v.g - c.g), true]],
    time: (t.time || []).slice(0, 6).map(([e, sh, nv, nome]) => {
      const lt = lookDe(e, !!sh, nome)
      return { url: lt != null ? `${pngs}${lt}.png` : null, nv: `Nv ${fmt.format(nv)}` }
    }),
    chips
  }
}

async function linkDoPerfil(j) {
  const marca = Math.floor((st.indice?.em || Date.now()) / 3600000).toString(36)
  const token = `J${document.documentElement.dataset.isolado ? 'i' : 'o'}_${b64url(j.n)}_${marca}`
  const longo = `${PREVIA}/p/${token}`
  if (linksFeitos.has(token)) return linksFeitos.get(token)
  const tarefa = (async () => {
    try {
      const r = await comPrazo(fetch(`${PREVIA}/s`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: token }), 5000)
      if (!r.ok) return longo
      const { id, temImagem } = await r.json()
      if (!/^[0-9A-Za-z]{7}$/.test(id || '')) return longo
      if (!temImagem) {
        await motor.carregar().catch(() => null)
        const { desenharCartaoJogador } = await import('./cartao-jogador.js')
        const img = await comPrazo(desenharCartaoJogador(dadosCartao(j)), 15000).catch(() => null)
        for (const espera of [0, 1200, 3000, 6000]) {
          if (!img) break
          if (espera) await new Promise((ok) => setTimeout(ok, espera))
          const ri = await comPrazo(fetch(`${PREVIA}/i/${id}`, { method: 'POST', headers: { 'content-type': 'image/png', 'x-token': token }, body: img }), 15000).catch(() => null)
          if (ri && (ri.ok || ri.status === 400 || ri.status === 413)) break
        }
      }
      return `${PREVIA}/${id}`
    } catch {
      return longo
    }
  })()
  linksFeitos.set(token, tarefa)
  tarefa.then((l) => { if (l.includes('/p/')) linksFeitos.delete(token) })
  return tarefa
}

async function copiarLinkPerfil(bt, j) {
  if (bt.classList.contains('gerando')) return
  const rot = bt.querySelector('span')
  bt.classList.add('gerando')
  rot.textContent = 'Gerando…'
  const texto = linkDoPerfil(j)
  let ok = false
  try {
    if (typeof ClipboardItem === 'function' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': texto.then((t) => new Blob([t], { type: 'text/plain' })) })])
      ok = true
    }
  } catch {}
  if (!ok) { try { await navigator.clipboard.writeText(await texto); ok = true } catch {} }
  bt.classList.remove('gerando')
  bt.classList.toggle('ok', ok)
  rot.textContent = ok ? 'Copiado' : 'Não deu para copiar'
  clearTimeout(bt._t)
  bt._t = setTimeout(() => { bt.classList.remove('ok'); rot.textContent = 'Copiar link' }, 2200)
}

async function lerJson(url) {
  const r = await fetch(url, { cache: 'no-cache' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

async function carregar() {
  $('carga').classList.remove('falhou')
  $('carga-erro').hidden = true
  $('carga-barra').style.width = '30%'
  try {
    st.indice = await lerJson(`${BASE}indice.json?t=${Math.floor(Date.now() / 60000)}`)
  } catch (err) {
    $('carga').classList.add('falhou')
    $('carga-txt').textContent = 'Não deu para carregar'
    $('carga-erro-txt').textContent = 'Os dados dos jogadores não responderam. Tente de novo em instantes.'
    $('carga-erro').hidden = false
    return
  }
  st.nomes = st.indice.jogadores.map((j) => [minusculo(j[0]), j])
  $('carga').hidden = true
  $('jg').hidden = false
  pintarFonte()
  pintarDestaques()
  ligar()
  abrirDoHash()
  motor.carregar().then(() => { st.motorPronto = true; if (st.atual) pintarPerfil(); pintarDestaques() }).catch(() => {})
}

function pintarFonte() {
  const i = st.indice
  const data = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const min = Math.max(1, Math.round((Date.now() - i.em) / 60000))
  $('jg-fonte').textContent = `Informações desde ${data(i.desde)} · atualizado há ${min < 60 ? `${min} min` : `${Math.round(min / 60)} h`}`
}

const IC_SECAO = {
  coins: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>',
  gemas: '<path d="M6.5 4h11l3.5 5-9 11-9-11z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
  negocios: '<path d="M4 7h11M4 7l3-3M4 7l3 3M20 17H9M20 17l-3-3M20 17l-3 3"/>',
  shinies: '<path d="M12 2.5c.9 4.6 2.9 6.6 7.5 7.5-4.6.9-6.6 2.9-7.5 7.5-.9-4.6-2.9-6.6-7.5-7.5 4.6-.9 6.6-2.9 7.5-7.5z"/><path d="M19 16v4.5M16.75 18.25h4.5"/>'
}
const escolhaDest = { coins: 0, gemas: 0, negocios: 0 }

function pintarDestaques() {
  const d = st.indice?.destaques || {}
  const jog = st.indice?.jogadores || []
  const top = (campo) => [...jog].sort((a, b) => campo(b) - campo(a)).filter((j) => campo(j) > 0).slice(0, 5).map((j) => [j[0], campo(j)])
  const desde = st.indice?.desde ? new Date(st.indice.desde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''
  const desdeShiny = st.indice?.shiniesDesde ? new Date(st.indice.shiniesDesde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''
  const SECOES = [
    { id: 'coins', nome: 'Coins', opcoes: [['Gastaram', d.compraCoins, 'g'], ['Receberam', d.vendaCoins, 'g']] },
    { id: 'gemas', nome: 'Gemas', opcoes: [['Gastaram', d.compraGemas, 'o'], ['Receberam', d.vendaGemas, 'o']] },
    { id: 'negocios', nome: 'Negociações', opcoes: [['Compras', top((j) => j[1]), null], ['Vendas', top((j) => j[2]), null]] }
  ]
  const lista = (itens, moeda, quantos = 5) => {
    const l = (itens || []).slice(0, quantos)
    const max = Math.max(1, ...l.map((x) => x[1]))
    if (!l.length) return el('p', { class: 'jg-nada', text: 'Sem dados ainda.' })
    return el('ol', { class: 'jg-dest-lista' }, l.map(([nick, v, dica, texto], i) => el('li', {}, [
      el('button', { type: 'button', class: `jg-dest-linha${i === 0 ? ' primeiro' : ''}`, title: dica || `Ver ${nick}`, onclick: () => abrir(nick) }, [
        el('span', { class: 'jg-dest-n', text: String(i + 1) }),
        el('span', { class: 'jg-dest-quem' }, [el('span', { class: 'jg-dest-nick', text: nick }), el('i', { class: 'jg-dest-barra', style: `--p:${Math.max(4, Math.round((v / max) * 100))}%` })]),
        moeda ? el('span', { class: 'jg-dest-moeda' }, [moedaIc(moeda)]) : el('span'),
        el('b', { class: `jg-dest-v ${moeda === 'o' ? 'gema' : moeda === 'g' ? 'coin' : ''}`, text: texto || (moeda ? curto(v) : fmt.format(v)) })
      ])
    ])))
  }
  const secao = (s) => {
    const k = escolhaDest[s.id] ?? 0
    const [, itens, moeda, nota] = s.opcoes[k] || s.opcoes[0]
    const quantos = s.quantos || 5
    return el('article', { class: `jg-dest ${s.id}` }, [
      el('header', { class: 'jg-dest-cab' }, [el('span', { class: 'jg-dest-ic', html: svg(IC_SECAO[s.id]) }), el('h3', { text: s.nome })]),
      s.opcoes.length > 1
        ? el('div', { class: 'jg-dest-seg seg', role: 'group', 'aria-label': s.nome }, s.opcoes.map(([nome], i) => el('button', { type: 'button', 'aria-pressed': String(i === k), text: nome, onclick: () => { escolhaDest[s.id] = i; pintarDestaques() } })))
        : el('p', { class: 'jg-dest-sub', text: s.opcoes[0][0] }),
      lista(itens, moeda, quantos),
      nota ? el('p', { class: 'jg-dest-nota', text: nota }) : null
    ])
  }
  $('jg-destaques').replaceChildren(
    el('div', { class: 'jg-tit-linha' }, [
      el('h2', { class: 'jg-tit', html: `<span class="jg-tit-ic">${svg(IC.topo)}</span>Top 5 do Mercado` }),
      el('small', { class: 'jg-tit-nota', text: desde ? `Somando tudo desde ${desde} · clique num nick para ver o histórico` : '' })
    ]),
    el('div', { class: 'jg-dest-grade tres' }, SECOES.map(secao))
  )
}

function sugestoes(q) {
  const t = minusculo(q)
  if (!t) return []
  const comeca = []
  const contem = []
  for (const [k, j] of st.nomes) {
    if (k.startsWith(t)) comeca.push(j)
    else if (k.includes(t)) contem.push(j)
    if (comeca.length >= 8) break
  }
  return [...comeca, ...contem].slice(0, 8)
}

function ligar() {
  const input = $('jg-nick')
  const ul = $('jg-sugestoes')
  let ativo = -1
  const mostrar = () => {
    const lista = sugestoes(input.value)
    ativo = -1
    ul.replaceChildren(...lista.map((j) => el('li', { role: 'option' }, [el('button', { type: 'button', onclick: () => { abrir(j[0]); ul.hidden = true } }, [
      el('span', { class: 'jg-sug-nick', text: j[0] }),
      el('span', { class: 'jg-sug-meta', text: [j[1] ? `${fmt.format(j[1])} compras` : null, j[2] ? `${fmt.format(j[2])} vendas` : null, j[3] ? `${fmt.format(j[3])} shinies` : null].filter(Boolean).join(' · ') })
    ])])))
    ul.hidden = !lista.length
  }
  input.addEventListener('input', mostrar)
  input.addEventListener('focus', mostrar)
  input.addEventListener('keydown', (e) => {
    const bts = [...ul.querySelectorAll('button')]
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!bts.length) return
      e.preventDefault()
      ativo = (ativo + (e.key === 'ArrowDown' ? 1 : -1) + bts.length) % bts.length
      bts.forEach((b, i) => b.classList.toggle('ativo', i === ativo))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const alvo = bts[ativo >= 0 ? ativo : 0]
      if (alvo) alvo.click()
      else if (input.value.trim()) abrir(input.value.trim())
    } else if (e.key === 'Escape' && !ul.hidden) { e.stopPropagation(); ul.hidden = true }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !st.atual || e.defaultPrevented) return
    if (document.querySelector('dialog[open]')) return
    if (e.target.closest?.('select')) return
    voltarAosDestaques()
  })
  document.addEventListener('click', (e) => { if (!e.target.closest('.jg-campo')) ul.hidden = true })
  window.addEventListener('hashchange', abrirDoHash)
}

function abrirDoHash() {
  let nick = ''
  try { nick = decodeURIComponent(location.hash.slice(1)).slice(0, 40) } catch {}
  if (nick) abrir(nick, false)
  else fecharPerfil()
}

function voltarAosDestaques() {
  if (location.hash) history.pushState(null, '', location.pathname + location.search)
  $('jg-nick').value = ''
  fecharPerfil()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function fecharPerfil() {
  st.atual = null
  $('jg-perfil').hidden = true
  $('jg-destaques').hidden = false
}

async function abrir(nick, mudarHash = true) {
  nick = String(nick || '').trim()
  if (!nick) return
  if (mudarHash && decodeURIComponent(location.hash.slice(1)) !== nick) history.pushState(null, '', `#${encodeURIComponent(nick)}`)
  $('jg-nick').value = nick
  $('jg-sugestoes').hidden = true
  const perfil = $('jg-perfil')
  perfil.hidden = false
  $('jg-destaques').hidden = true
  perfil.replaceChildren(el('p', { class: 'jg-nada', text: 'Buscando…' }))
  const f = fatiaDe(nick)
  let dados = st.fatias.get(f)
  if (!dados) {
    try {
      dados = await lerJson(`${BASE}j/${f}.json?v=${st.indice?.em || Math.floor(Date.now() / 60000)}`)
      st.fatias.set(f, dados)
    } catch {
      perfil.replaceChildren(el('p', { class: 'jg-nada', text: 'Não deu para buscar agora. Tente de novo em instantes.' }))
      return
    }
  }
  const j = dados[minusculo(nick)]
  if (!j) {
    st.atual = null
    perfil.replaceChildren(el('div', { class: 'jg-nada' }, [el('b', { text: `Nenhuma compra, venda ou shiny de “${nick}”` }), el('span', { text: 'Confira o nick. Só aparecem jogadores que negociaram no Mercado ou capturaram shiny desde o início da coleta.' })]))
    return
  }
  st.atual = j
  st.aba = j.c.length ? 'c' : j.v.length ? 'v' : 's'
  st.moeda = ''
  st.busca = ''
  st.ordem = 'recentes'
  st.mostrar = POR_PAGINA
  pintarPerfil()
  window.scrollTo({ top: Math.max(0, $('jg').getBoundingClientRect().top + scrollY - 90), behavior: 'smooth' })
}

function somas(lista) {
  const r = { g: 0, o: 0 }
  for (const x of lista) r[x[7]] += x[8]
  return r
}

function pintarPerfil() {
  const j = st.atual
  const c = somas(j.c)
  const v = somas(j.v)
  const maior = (lista) => lista.filter((x) => x[7] === 'g').sort((a, b) => b[8] - a[8])[0]
  const mc = maior(j.c)
  const mv = maior(j.v)
  const kpi = (ic, rot, linhas) => el('div', { class: 'jg-kpi' }, [el('span', { class: 'jg-kpi-rot', html: `${svg(ic)}<span>${rot}</span>` }), ...linhas])
  const linha = (m, n, { sinal = false, nome = '', shiny = false, item = null, aba = '' } = {}) => {
    const vazio = !n && !sinal
    const txt = vazio ? '—' : `${sinal ? (n > 0 ? '+' : n < 0 ? '−' : '') : ''}${curto(Math.abs(n))}`
    const cls = sinal && n ? (n > 0 ? ' pos' : ' neg') : ''
    const filhos = [moedaIc(m), el('b', { text: txt }), nome ? el('small', { class: shiny ? 'shiny' : null, text: nome, title: item ? null : shiny ? `${nome} shiny` : nome }) : null]
    if (item) return el('button', { type: 'button', class: `jg-kpi-linha jg-abre ${m === 'o' ? 'gema' : 'coin'}${cls}`, ...abreFicha(() => fichaNegocio(item, aba, j.n)) }, filhos)
    return el('span', { class: `jg-kpi-linha ${m === 'o' ? 'gema' : 'coin'}${cls}${vazio ? ' vazio' : ''}` }, filhos)
  }
  const nomePk = (x) => (x ? x[2] : '')
  const maiorO = (lista) => lista.filter((x) => x[7] === 'o').sort((a, b) => b[8] - a[8])[0]
  const mco = maiorO(j.c)
  const mvo = maiorO(j.v)
  const melhorShiny = j.s.filter((x) => x[5] >= 0).sort((a, b) => b[5] - a[5])[0] || null
  const t = j.t || null
  const g = t?.g
  const stats = [
    t?.nv ? ['Nível', fmt.format(t.nv)] : null,
    t?.cap != null ? ['Capturas', fmt.format(t.cap)] : null,
    t?.sh != null ? ['Shinies', fmt.format(t.sh)] : null,
    t?.p5 != null ? ['P5', fmt.format(t.p5)] : null,
    t?.az && t.az[0] > 0 ? ['Escaparam', `${fmt.format(Math.max(0, t.az[0] - t.az[1]))} de ${fmt.format(t.az[0])}`, `Viu ${fmt.format(t.az[0])} shinies desde o começo e capturou ${fmt.format(t.az[1])} que ainda existem no jogo`] : null
  ].filter(Boolean)
  $('jg-perfil').replaceChildren(
    el('div', { class: 'jg-cab' }, [
      t?.o ? el('span', { class: 'jg-cab-ic outfit' }, [el('img', { src: `${BASE}o/${t.o}.png`, alt: '', onerror: (e) => { e.target.parentNode.classList.remove('outfit'); e.target.parentNode.innerHTML = svg(IC.jogador) } })]) : el('span', { class: 'jg-cab-ic', html: svg(IC.jogador) }),
      el('div', { class: 'jg-cab-txt' }, [
        el('div', { class: 'jg-cab-nome' }, [el('h2', { text: j.n }), g ? el('span', { class: 'jg-guild', style: /^#[0-9a-f]{3,8}$/i.test(g[2] || '') ? `--g:${g[2]}` : null, title: g[1] || g[0], text: g[0] }) : null]),
        resumoTreinador(t, stats)
      ]),
      el('div', { class: 'jg-cab-acoes' }, [
        el('button', { type: 'button', class: 'jg-copiar', title: `Copiar o link do perfil de ${j.n}`, onclick: (e) => copiarLinkPerfil(e.currentTarget, j) }, [el('i', { class: 'jg-copiar-ic', html: svg('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>') }), el('span', { text: 'Copiar link' })]),
        el('button', { type: 'button', class: 'jg-fechar', title: 'Fechar e voltar aos destaques', 'aria-label': 'Fechar perfil', onclick: voltarAosDestaques }, [el('span', { class: 'jg-fechar-x', html: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4) })])
      ])
    ]),
    fichaTreinador(t, j.n),
    ...(st.indice?.itensDesde ? [] : [el('div', { class: 'jg-periodo' }, [
    st.indice?.desde ? el('span', { class: 'jg-ficha-rot', text: `Pokémon · desde ${diaMes(st.indice.desde)}` }) : null,
    el('div', { class: 'jg-kpis' }, [
      kpi(IC.compra, `Compras · ${fmt.format(j.c.length)}`, [linha('o', c.o), linha('g', c.g)]),
      kpi(IC.venda, `Vendas · ${fmt.format(j.v.length)}`, [linha('o', v.o), linha('g', v.g)]),
      kpi(IC.saldo, 'Saldo', [linha('o', v.o - c.o, { sinal: true }), linha('g', v.g - c.g, { sinal: true })]),
      kpi(IC.maior, 'Maior compra', [linha('o', mco?.[8] || 0, { nome: nomePk(mco), shiny: !!mco?.[3], item: mco, aba: 'c' }), linha('g', mc?.[8] || 0, { nome: nomePk(mc), shiny: !!mc?.[3], item: mc, aba: 'c' })]),
      kpi(IC.maior, 'Maior venda', [linha('o', mvo?.[8] || 0, { nome: nomePk(mvo), shiny: !!mvo?.[3], item: mvo, aba: 'v' }), linha('g', mv?.[8] || 0, { nome: nomePk(mv), shiny: !!mv?.[3], item: mv, aba: 'v' })]),
      kpi(IC.shiny, 'Shinies capturados', [
        el('span', { class: 'jg-kpi-linha num' }, [el('b', { text: fmt.format(j.s.length) }), el('small', { text: st.indice?.shiniesDesde ? `desde ${new Date(st.indice.shiniesDesde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : '' })]),
        melhorShiny ? el('button', { type: 'button', class: 'jg-kpi-linha jg-abre nota', style: `--c:${faixa(melhorShiny[5])[2]}`, title: `Ver ficha: ${melhorShiny[2]}, maior nota entre os shinies capturados`, onclick: () => fichaShiny(melhorShiny, j.n) }, [el('small', { class: 'rot', text: 'Maior nota' }), el('b', { text: fmt3.format(melhorShiny[5]) }), el('small', { class: 'shiny', text: melhorShiny[2] })]) : el('span', { class: 'jg-kpi-linha vazio' }, [el('small', { text: 'Sem nota registrada' })])
      ])
    ])
    ])]),
    ...[periodoComparado(j)].filter(Boolean),
    el('div', { class: 'jg-barra' }, [
      el('div', { class: 'jg-abas', role: 'tablist' }, ABAS.map(([id, nome]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(st.aba === id), class: 'jg-aba', onclick: () => { st.aba = id; st.mostrar = POR_PAGINA; pintarPerfil() } }, [
        el('span', { html: svg(id === 'c' ? IC.compra : id === 'v' ? IC.venda : IC.shiny) }), el('span', { text: nome }), el('em', { text: fmt.format(j[id].length) })
      ]))),
      st.aba !== 's' ? el('div', { class: 'jg-moedas seg' }, [['', 'Todas'], ['g', 'Coins'], ['o', 'Gemas']].map(([m, nome]) => el('button', { type: 'button', 'aria-pressed': String(st.moeda === m), onclick: () => { st.moeda = m; st.mostrar = POR_PAGINA; pintarPerfil() }, text: nome }))) : null,
      el('input', { class: 'campo jg-filtro', type: 'search', placeholder: 'Filtrar pokémon', 'aria-label': 'Filtrar pokémon', value: st.busca, oninput: (e) => { st.busca = e.target.value; st.mostrar = POR_PAGINA; pintarLista() } }),
      el('label', { class: 'jg-ordem' }, [el('span', { class: 'jg-ordem-ic', html: svg(IC.ordem) }), el('select', { class: 'campo', 'aria-label': 'Ordenar', onchange: (e) => { st.ordem = e.target.value; st.mostrar = POR_PAGINA; pintarLista() } }, ORDENS.filter(([id]) => st.aba !== 's' || id !== 'valor').map(([id, nome]) => el('option', { value: id, text: nome, selected: st.ordem === id })))])
    ]),
    el('div', { id: 'jg-lista', class: 'jg-lista' }),
    el('button', { type: 'button', id: 'jg-mais', class: 'botao-leve jg-mais', hidden: true, onclick: () => { st.mostrar += POR_PAGINA; pintarLista() } })
  )
  pintarLista()
}

const RANKS = {
  nivel: ['Nível', '<path d="M2.5 20.5 9 9.5l3.6 5.6 2.4-3.4 6.5 8.8z"/><path d="M15 11.7V3.5l4.5 1.8L15 7.1"/>'],
  elo: ['Elo PvP', '<path d="M14.5 4.5h5v5L9 20l-5-5z"/><path d="M5 13.5 10.5 19M3.5 20.5l2-2"/>'],
  coins: ['Coins', '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>'],
  gemas: ['Gemas', '<path d="M6.5 4h11l3.5 5-9 11-9-11z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>'],
  capturas: ['Capturas', '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>'],
  bosses: ['Bosses', '<path d="M4 9.5 7 4l5 4 5-4 3 5.5-2.5 10.5h-11z"/><path d="M9.5 14h.01M14.5 14h.01"/>'],
  medalhas: ['Medalhas', '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 3.5h7L13.5 9.8M10.5 9.8 8.5 3.5"/>'],
  minigames: ['Minigames', '<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>'],
  poder: ['Poder', '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>']
}
const TIERS = { challenger: 'Challenger', grandmaster: 'Grão-mestre', master: 'Mestre', diamond: 'Diamante', platinum: 'Platina', gold: 'Ouro', silver: 'Prata', bronze: 'Bronze', iron: 'Ferro' }

function resumoTreinador(t, stats) {
  const doRank = (aba) => t?.rk?.find((r) => r[0] === aba)?.[2]
  const gm = t?.gm ?? doRank('gemas')
  const cn = t?.cn ?? doRank('coins')
  const celulas = stats.map(([rot, v, dica]) => el('div', { class: 'jg-res', title: dica || null }, [el('small', { text: rot }), el('b', { text: v })]))
  const ha = (ms) => { const min = Math.max(1, Math.round(ms / 60000)); return min < 60 ? `há ${min} min` : min < 2880 ? `há ${Math.round(min / 60)} h` : `há ${Math.round(min / 1440)} d` }
  const moeda = (m, v, rot) => {
    const lido = (m === 'o' ? t?.gmEm : t?.cnEm) || t?.pem || null
    return el('div', { class: `jg-res ${m === 'o' ? 'gema' : 'coin'}`, title: `${fmt.format(v)} ${rot.toLowerCase()} na conta${lido ? `, lido em ${new Date(lido).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : ''}` }, [el('small', { text: `${rot}${lido ? ` · ${ha(Date.now() - lido)}` : ''}` }), el('span', { class: 'jg-res-val' }, [moedaIc(m), el('b', { text: v < 1e6 ? fmt.format(v) : curto(v) })])])
  }
  if (gm != null) celulas.push(moeda('o', gm, 'Gemas'))
  if (cn != null) celulas.push(moeda('g', cn, 'Coins'))
  return celulas.length ? el('div', { class: 'jg-resumo' }, celulas) : null
}

const diaMes = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

function periodoComparado(j) {
  const desde = st.indice?.itensDesde
  if (!desde) return null
  const soma = (lista, m) => (lista || []).reduce((t, x) => t + (x[0] >= desde && x[7] === m ? Number(x[8]) || 0 : 0), 0)
  const [icg, ico, ivg, ivo] = (Array.isArray(j?.it) ? j.it : [0, 0, 0, 0]).map((x) => Number(x) || 0)
  const pk = { c: { g: soma(j.c, 'g'), o: soma(j.c, 'o') }, v: { g: soma(j.v, 'g'), o: soma(j.v, 'o') } }
  const itn = { c: { g: icg, o: ico }, v: { g: ivg, o: ivo } }
  const saldo = (x) => ({ g: x.v.g - x.c.g, o: x.v.o - x.c.o })
  const txt = (n, sinal) => (!n && !sinal ? '—' : `${sinal ? (n > 0 ? '+' : n < 0 ? '−' : '') : ''}${curto(Math.abs(n))}`)
  const tom = (n, sinal) => (sinal && n ? (n > 0 ? ' pos' : ' neg') : '')
  const pct = (a, t) => (t > 0 ? Math.round((100 * a) / t) : 0)
  const trilho = (p, i, sinal) => {
    const seg = (cls, esq, larg) => el('i', { class: cls, style: `left:${esq}%;width:${larg}%` })
    if (!sinal) {
      const t = p + i
      return el('span', { class: 'jg-cmp-trilho', title: t > 0 ? `Pokémon ${pct(p, t)}% · Itens ${pct(i, t)}%` : 'Sem valores no período' }, t > 0 ? [seg('pk', 0, (100 * p) / t), seg('it', (100 * p) / t, (100 * i) / t)] : [])
    }
    const t = Math.abs(p) + Math.abs(i)
    const wp = t > 0 ? (50 * Math.abs(p)) / t : 0
    const wi = t > 0 ? (50 * Math.abs(i)) / t : 0
    const esqP = p >= 0 ? 50 : 50 - wp
    const esqI = i >= 0 ? (p >= 0 ? 50 + wp : 50) : (p < 0 ? 50 - wp - wi : 50 - wi)
    return el('span', { class: 'jg-cmp-trilho saldo', title: 'Centro = zero; à direita ganhou, à esquerda gastou' }, [el('b', { class: 'zero' }), ...(t > 0 ? [seg('pk', esqP, wp), seg('it', esqI, wi)] : [])])
  }
  const parte = (cls, nome, m, n, sinal) => el('span', { class: `jg-cmp-parte ${cls}` }, [el('span', { class: 'jg-cmp-pt' }), el('small', { text: nome }), el('b', { class: `${m === 'o' ? 'gema' : 'coin'}${tom(n, sinal)}`, text: txt(n, sinal) })])
  const coluna = (m, p, i, sinal) => {
    const tot = p + i
    return el('div', { class: `jg-cmp-col ${m === 'o' ? 'gema' : 'coin'}` }, [
      el('span', { class: `jg-cmp-tot${tom(tot, sinal)}` }, [moedaIc(m), el('b', { text: txt(tot, sinal) })]),
      trilho(p, i, sinal),
      parte('pk', 'Pokémon', m, p, sinal),
      parte('it', 'Itens', m, i, sinal)
    ])
  }
  const bloco = (ic, titulo, p, i, { sinal = false } = {}) => el('div', { class: `jg-cmp-bloco${sinal ? ' saldo' : ''}` }, [
    el('span', { class: 'jg-kpi-rot', html: `${svg(ic)}<span>${titulo}</span>` }),
    el('div', { class: 'jg-cmp-cols' }, [coluna('o', p.o, i.o, sinal), coluna('g', p.g, i.g, sinal)])
  ])
  return el('div', { class: 'jg-periodo' }, [
    el('span', { class: 'jg-ficha-rot', text: `Pokémon e itens · desde ${diaMes(desde)}` }),
    el('div', { class: 'jg-cmp' }, [
      bloco(IC.compra, 'Comprado', pk.c, itn.c),
      bloco(IC.venda, 'Vendido', pk.v, itn.v),
      bloco(IC.saldo, 'Saldo', saldo(pk), saldo(itn), { sinal: true })
    ])
  ])
}

function fichaTreinador(t, nick = '') {
  if (!t) return el('p', { class: 'jg-ficha-vazia', text: 'Sem ficha de treinador: este jogador não aparece nos rankings, no Top farm nem no top 200 do PvP que acompanhamos.' })
  const chips = []
  const cartao = (cls, ic, pos, rot, sub, title) => el('span', { class: `jg-rk${cls}`, title }, [el('span', { class: 'jg-rk-ic', html: svg(ic) }), el('b', { text: `#${fmt.format(pos)}` }), el('span', { class: 'jg-rk-txt' }, [el('span', { text: rot }), el('small', { text: sub || ' ' })])])
  if (t.pvp) chips.push(cartao(' destaque', RANKS.elo[1], t.pvp[0], 'PvP mensal', `${fmt.format(t.pvp[1])} pts`, `${fmt.format(t.pvp[2])} vitórias e ${fmt.format(t.pvp[3])} derrotas`))
  for (const [aba, pos, v, tier, nome] of t.rk || []) {
    const [rot, ic] = RANKS[aba] || [aba, RANKS.nivel[1]]
    const sub = aba === 'elo' ? `${tier ? `${TIERS[tier] || tier} · ` : ''}${fmt.format(v)}` : aba === 'poder' ? nome : aba === 'coins' ? curto(v) : aba === 'nivel' ? (t.nv ? `Nv ${fmt.format(t.nv)}` : '') : fmt.format(v)
    chips.push(cartao(pos <= 3 ? ' top' : '', ic, pos, rot, sub, sub ? `${rot} · ${sub}` : rot))
  }
  const d = st.indice?.destaques || {}
  const k = minusculo(nick)
  const SORTE = [
    ['semCaptura', 'Azarados', IC.azarado, (x) => `${fmt.format(x[1])} vistos`, 'mais vistos sem captura'],
    ['semCapturaNivel', 'Azarados', IC.azarado, (x) => `Nv ${fmt.format(x[1])}`, 'maior nível sem captura'],
    ['maiorTaxa', 'Sortudos', IC.sortudo, (x) => `${fmt.format(Math.round((100 * x[1]) / x[2]))}% · ${fmt.format(x[1])} de ${fmt.format(x[2])}`, 'maior taxa de captura'],
    ['maisCapturados', 'Sortudos', IC.sortudo, (x) => `${fmt.format(x[1])} capturados`, 'mais shinies capturados']
  ]
  for (const [lista, rot, ic, sub, desc] of SORTE) {
    const i = k ? (d[lista] || []).slice(0, 100).findIndex((x) => minusculo(x[0]) === k) : -1
    if (i >= 0) chips.push(cartao(` ${rot === 'Sortudos' ? 'sortudo' : 'azarado'}${i < 3 ? ' sorte-top' : i < 10 ? ' sorte-10' : ''}`, ic, i + 1, rot, sub(d[lista][i]), `${rot}: #${i + 1} em ${desc} · ${sub(d[lista][i])}`))
  }
  return el('div', { class: 'jg-ficha' }, [
    t.time?.length ? el('div', { class: 'jg-time', 'aria-label': 'Time' }, [el('span', { class: 'jg-ficha-rot', text: 'Time' }), el('div', { class: 'jg-time-pks' }, t.time.map(([e, sh, nv, nome]) => el('button', { type: 'button', class: 'jg-time-pk jg-abre', title: `Ver ficha: ${sh ? 'Shiny ' : ''}${nome} · Nv ${fmt.format(nv)}`, onclick: () => verFicha({ e, nome, shiny: !!sh, dono: nick, parcial: { nv }, completa: true }) }, [sprite(e, !!sh, 60, nome), el('span', { class: 'jg-time-txt' }, [el('span', { class: sh ? 'shiny' : null, text: nome.replace(/^Mega /, '') }), el('small', { text: `${/^Mega /.test(nome) ? 'Mega · ' : ''}Nv ${fmt.format(nv)}` })])])))]) : null,
    el('div', { class: 'jg-rks' }, [el('span', { class: 'jg-ficha-rot', text: 'Rankings' }), chips.length ? el('div', { class: 'jg-rks-lista' }, chips) : el('span', { class: 'jg-ficha-nada', text: 'Fora dos tops acompanhados' })])
  ])
}

function filtrada() {
  const j = st.atual
  let lista = j[st.aba]
  if (st.aba !== 's' && st.moeda) lista = lista.filter((x) => x[7] === st.moeda)
  const q = minusculo(st.busca).normalize('NFD').replace(/[̀-ͯ]/g, '')
  if (q) lista = lista.filter((x) => minusculo(x[2]).normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q))
  const ordem = st.aba === 's' && st.ordem === 'valor' ? 'recentes' : st.ordem
  const notaDe = (x) => (st.aba === 's' ? x[5] : x[6]) ?? -1
  if (ordem === 'valor') lista = [...lista].sort((a, b) => (b[7] === 'o' ? b[8] * 1e6 : b[8]) - (a[7] === 'o' ? a[8] * 1e6 : a[8]))
  else if (ordem === 'nota') lista = [...lista].sort((a, b) => notaDe(b) - notaDe(a))
  return lista
}

const RARIDADE = ['#b9aeb3', '#6bc96b', '#1fa5f5', '#be66ff', '#ffc02e']
const BANDAS_QUALIDADE = [[0.8, 0.9, 5], [0.9, 1, 5], [1, 1.1, 34.03846], [1.1, 1.2, 20], [1.2, 1.3, 10], [1.3, 1.4, 10], [1.4, 1.5, 10], [1.5, 1.6, 5], [1.7, 1.8, 0.67308], [1.8, 1.8, 0.28846]]
function degrauQualidade(q) {
  const v = Math.min(1.8, Math.max(0.8, Number(q) || 0.8))
  let acumulado = 0
  for (const [min, max, chance] of BANDAS_QUALIDADE) {
    if (v < min) break
    if (v >= max) { acumulado += chance; continue }
    acumulado += chance * ((v - min) / (max - min))
    break
  }
  return [0.44, 0.74, 0.94, 0.99].reduce((n, corte) => (acumulado / 100 >= corte ? n + 1 : n), 1)
}
const degrauIv = (iv) => [0.5, 0.7, 0.85, 0.95].reduce((n, corte) => (((Number(iv) || 0) - 6) / 186 >= corte ? n + 1 : n), 1)
const tag = (cor, partes, title, extra = '') => el('span', { class: `jg-tag${extra}`, style: `--c:${cor}`, title }, partes)
const tagVazia = () => el('span', { class: 'jg-tag vazia', text: '—' })

function avaliacao(n) {
  if (!(n >= 0)) return tagVazia()
  const [, nome, cor] = faixa(n)
  return tag(cor, [el('b', { text: fmt3.format(n) }), el('small', { text: nome })], `Nota ${fmt3.format(n)} de 10 (${nome})`, ' jg-nota')
}

function atributos(q, iv) {
  const partes = []
  if (q) partes.push(tag(RARIDADE[degrauQualidade(q) - 1], [el('small', { text: 'Q' }), el('b', { text: fmt3.format(q) })], `Qualidade ${fmt3.format(q)}`))
  if (iv) partes.push(tag(RARIDADE[degrauIv(iv) - 1], [el('small', { text: 'IV' }), el('b', { text: String(iv) })], `IV ${iv} de 192`))
  return el('span', { class: 'jg-q' }, partes.length ? partes : [tagVazia()])
}

function pintarLista() {
  const lista = filtrada()
  const caixa = $('jg-lista')
  if (!caixa) return
  const shiny = st.aba === 's'
  const aba = st.aba
  const cab = el('div', { class: 'jg-linha jg-cabec' }, (shiny ? ['Captura', 'Pokémon', 'Avaliação', 'Qualidade', '', ''] : ['Data', 'Pokémon', 'Avaliação', 'Qualidade e IV', 'Preço', st.aba === 'c' ? 'Vendedor' : 'Comprador']).map((t) => el('span', { text: t })))
  const linhas = lista.slice(0, st.mostrar).map((x) => {
    const [dia, hora] = quando(x[0])
    if (shiny) {
      const [, e, nome, nivel, pot, nota, q] = x
      return el('div', { class: 'jg-linha' }, [
        el('span', { class: 'jg-quando' }, [el('b', { text: dia }), el('small', { text: hora })]),
        el('button', { type: 'button', class: 'jg-pk jg-abre', ...abreFicha(() => fichaShiny(x, st.atual?.n || '')) }, [sprite(e, true, 40, nome), el('span', { class: 'jg-pk-txt' }, [el('b', { class: 'shiny', text: `${nome}` }), el('small', { text: `Nv ${fmt.format(nivel || 0)}${pot ? ` · P${pot}` : ''}` })])]),
        avaliacao(nota),
        atributos(q, 0),
        el('span'), el('span')
      ])
    }
    const [, e, nome, sh, nivel, pot, nota, moeda, preco, outro, q, iv, ref] = x
    return el('div', { class: 'jg-linha' }, [
      el('span', { class: 'jg-quando' }, [el('b', { text: dia }), el('small', { text: hora })]),
      el('button', { type: 'button', class: 'jg-pk jg-abre', ...abreFicha(() => fichaNegocio(x, aba, st.atual?.n || '')) }, [sprite(e, !!sh, 40, nome), el('span', { class: 'jg-pk-txt' }, [el('b', { class: sh ? 'shiny' : null, text: `${nome}` }), el('small', { text: `Nv ${fmt.format(nivel || 0)}${pot ? ` · P${pot}` : ''}${ref ? ` · +${ref}` : ''}` })])]),
      avaliacao(nota),
      atributos(q, iv),
      valor(preco, moeda),
      el('button', { type: 'button', class: 'jg-outro', title: `Ver ${outro}`, onclick: () => abrir(outro) }, [el('span', { text: outro })])
    ])
  })
  caixa.className = `jg-lista${shiny ? ' so-shiny' : ''}`
  caixa.replaceChildren(...(lista.length ? [cab, ...linhas] : [el('p', { class: 'jg-nada', text: st.busca || st.moeda ? 'Nada com esses filtros.' : shiny ? 'Nenhum shiny capturado registrado.' : 'Nada registrado aqui.' })]))
  const mais = $('jg-mais')
  mais.hidden = lista.length <= st.mostrar
  mais.textContent = `Ver mais ${fmt.format(Math.min(POR_PAGINA, lista.length - st.mostrar))} (faltam ${fmt.format(lista.length - st.mostrar)})`
}

$('carga-tentar').addEventListener('click', carregar)
carregar()
