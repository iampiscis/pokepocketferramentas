import { abrirFicha } from '../posicionamento/ficha.js?v=20261203d'

const SPRITES = '../calculadora/jogo/sprites-png/'
const BOLA = '../assets/pokebola.svg'
const CHAVE = 'pp-shinies-filtro'
const fmt = new Intl.NumberFormat('pt-BR')
const fmtNota = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtQ = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtDia = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const fmtHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const $ = (id) => document.getElementById(id)

const NOME_TIPO = { NORMAL: 'Normal', FIRE: 'Fogo', WATER: 'Água', ELECTRIC: 'Elétrico', GRASS: 'Planta', ICE: 'Gelo', FIGHTING: 'Lutador', POISON: 'Veneno', GROUND: 'Terra', FLYING: 'Voador', PSYCHIC: 'Psíquico', BUG: 'Inseto', ROCK: 'Pedra', GHOST: 'Fantasma', DRAGON: 'Dragão', DARK: 'Sombrio', STEEL: 'Aço', FAIRY: 'Fada' }
const COR_TIPO = { NORMAL: '#9a9a6e', FIRE: '#e8742a', WATER: '#4f7fe6', ELECTRIC: '#d9b51c', GRASS: '#5fae38', ICE: '#5ec2be', FIGHTING: '#b8302a', POISON: '#9a3c98', GROUND: '#c9a24c', FLYING: '#8f78e0', PSYCHIC: '#ec4b7d', BUG: '#94a61a', ROCK: '#a8952f', GHOST: '#6a4f8f', DRAGON: '#6a35ea', DARK: '#6a5345', STEEL: '#8c8cae', FAIRY: '#d0739f' }
const FAIXAS_NOTA = [[1, 'Extremamente fraco', '#b0b5bc'], [2, 'Fraco', '#c94444'], [3, 'Mediano', '#f08830'], [4, 'Razoável', '#3a9a5c'], [5, 'Bom', '#8ee4a8'], [6, 'Forte', '#42ff9a'], [7, 'Poderoso', '#c8b4ff'], [8, 'Mítico', '#d896ff'], [9, 'Lendário', '#ffb8dc'], [Infinity, 'Divino', '#ff7ec8']]
const FAIXAS_SCORE = [[0, 'Baixo', '#ff6b6b'], [300, 'Regular', '#ffb547'], [500, 'Bom', '#ffd75e'], [700, 'Excelente', '#5ee69a']]
const ESCALA_PVP = [10, 25000]
const CURVA = 1.8
const ORDENS = [['recentes', 'Captura recente'], ['favoritos', 'Mais favoritados'], ['nota', 'Maior nota'], ['notaFinal', 'Maior nota final'], ['pvp', 'Maior Score PvP'], ['pvpJogo', 'Maior Score PvE'], ['preco', 'Menor preço']]
const LADOS = [['todos', 'Todos'], ['venda', 'À venda'], ['fora', 'Fora']]
const POR_PAGINA = 30
const AO_VIVO = 'https://api.github.com/repos/iampiscis/pokepocketferramentas/contents/shinies.json?ref=shinies'
const A_CADA = 60000
const NOVO_POR = 10 * 60000
const DIA = 24 * 3600000
const REGISTRO = 'https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/registro/'
const MODOS = [['24h', 'Últimas 24 h'], ['todos', 'Todos']]
const ORDENS_TODOS = new Set(['recentes', 'nota', 'notaFinal', 'pvp', 'pvpJogo', 'preco'])
const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const fmtMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const reg = { modo: '24h', mes: null, pag: 0, idx: null, meses: new Map(), dados24: null }
try { reg.modo = localStorage.getItem('pp-shinies-modo') === 'todos' ? 'todos' : '24h' } catch {}
const todos = () => reg.modo === 'todos'

const ICO = {
  busca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  shiny: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  jogadores: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M15.5 14.6c2.6-.3 4.6 1.3 5 4.4"/>',
  venda: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.2 6.2a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>',
  hora: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  filtros: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  ordem: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
  seta: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  estrela: '<path d="M12 2.8l2.75 5.9 6.45.75-4.78 4.4 1.27 6.37L12 17l-5.69 3.22 1.27-6.37-4.78-4.4 6.45-.75z"/>',
  nivel: '<path d="M2.5 20.5 9 9.5l3.6 5.6 2.4-3.4 6.5 8.8z"/>',
  pvp: '<path d="M14.5 4.5h5v5L9 20l-5-5z"/><path d="M5 13.5 10.5 19M3.5 20.5l2-2"/>',
  dono: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>',
  troca: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
  coracao: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.6 0-2.8.9-2.8 2.1 0 2.8 5.6 1.6 5.6 4.3 0 1.2-1.2 2.1-2.8 2.1-1.2 0-2.3-.6-2.7-1.5M12 6v1.8M12 16.2V18"/>',
  gema: '<path d="M6.5 4h11l3.5 5-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
  especie: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="5.8" r="1.8"/><circle cx="14" cy="5.8" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M12 11c-3 0-5.5 4-5.5 6.2 0 1.6 1.2 2.6 2.7 2.6 1.1 0 1.8-.6 2.8-.6s1.7.6 2.8.6c1.5 0 2.7-1 2.7-2.6 0-2.2-2.5-6.2-5.5-6.2z"/>',
  tipo: '<path d="M12 3.5c3.2 4.1 6 6.7 6 10.2a6 6 0 0 1-12 0c0-3.5 2.8-6.1 6-10.2z"/>',
  forma: '<path d="M12 3.2 19.5 7.5v9L12 20.8 4.5 16.5v-9z"/><path d="M12 8.5v7M8.8 10.2l6.4 3.6M15.2 10.2l-6.4 3.6"/>'
}

function el(tag, attrs = {}, filhos = []) {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'text') n.textContent = v
    else if (k === 'class') n.className = v
    else n.setAttribute(k, v === true ? '' : v)
  }
  for (const f of [].concat(filhos)) if (f != null && f !== false) n.append(f)
  return n
}
function ico(nome, cheio = false) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true')
  if (cheio) s.setAttribute('fill', 'currentColor')
  else { s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2.1'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round') }
  s.innerHTML = ICO[nome]
  return s
}
const ehNum = (v) => v != null && v !== '' && Number.isFinite(Number(v))
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
function curto(v) {
  const n = Number(v), a = Math.abs(n)
  const f = (x, s) => `${x >= 100 ? Math.round(x) : x.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${s}`
  if (a >= 1e9) return f(n / 1e9, 'bi')
  if (a >= 1e6) return f(n / 1e6, 'mi')
  if (a >= 1e3) return f(n / 1e3, 'mil')
  return fmt.format(Math.round(n))
}
function fmtHa(ms) {
  const m = Math.max(0, Math.round(ms / 60000))
  if (m < 1) return 'agora'
  if (m < 60) return `há ${m} min`
  const h = Math.floor(m / 60)
  if (h < 48) return `há ${h} h`
  return `há ${Math.floor(h / 24)} dias`
}
const faixaNota = (n) => FAIXAS_NOTA.find(([ate]) => n <= ate)
const faixaScore = (s) => [...FAIXAS_SCORE].reverse().find(([de]) => s >= de) || FAIXAS_SCORE[0]
function scorePoder(v) {
  if (!(Number(v) > 0)) return null
  const [lo, hi] = ESCALA_PVP
  const x = Math.max(0, Math.min(1, (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))))
  return Math.round(1000 * x ** CURVA)
}
const scoreDe = (l, k) => scorePoder(Number(l.fz?.[k]) || 0) ?? 0
const notaDe = (l) => Number(l.nf ?? l.nota)
const primeiroDono = (l) => l.cap === true || (typeof l.cap === 'string' && !!l.dono && l.cap.toLowerCase() === String(l.dono).toLowerCase())

function sprite(l) {
  const img = el('img', { alt: '', loading: 'lazy', decoding: 'async' })
  const tentativas = [...new Set([l.look, ehNum(l.sp) ? 70000 + Number(l.sp) : null, ehNum(l.sp) ? 60000 + Number(l.sp) : null].filter(ehNum).map(Number))].map((x) => `${SPRITES}${x}.png`)
  const proxima = () => {
    const url = tentativas.shift()
    if (url) img.src = url
    else { img.onerror = null; img.src = BOLA; img.className = 'bola' }
  }
  img.onerror = proxima
  proxima()
  return img
}

const padrao = () => ({ lado: 'todos', ordem: 'recentes', jogador: '', especie: '', especieNome: '', tipo: '', forma: '', notaMin: '', scoreMin: '', scorePvpMin: '', primeiroDono: false })
let f = padrao()
try { const { busca, nivelMin, nivelMax, ...salvo } = JSON.parse(localStorage.getItem(CHAVE) || '{}'); f = { ...f, ...salvo } } catch {}
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(f)) } catch {} }
const lerNota = (v) => { const t = String(v ?? '').trim().replace(',', '.'); const n = Number(t); return t && n > 0 && n <= 10 ? n : null }
const lerScore = (v) => { const t = String(v ?? '').trim(); const n = Number(t); return t && Number.isFinite(n) && n > 0 && n <= 1000 ? n : null }
const ehMega = (l) => /^Mega /.test(String(l.nome || ''))
const nAtivos = () => [f.especie, f.tipo, f.forma, f.jogador.trim(), lerNota(f.notaMin), lerScore(f.scoreMin), lerScore(f.scorePvpMin), f.primeiroDono].filter(Boolean).length

function filtrar(linhas) {
  const jogador = normalizar(f.jogador)
  const nota = lerNota(f.notaMin)
  const scMin = lerScore(f.scoreMin)
  const pvpMin = lerScore(f.scorePvpMin)
  return linhas.filter((l) => (!scMin || scoreDe(l, 'pvp') >= scMin)
    && (!pvpMin || scoreDe(l, 'pvpJogo') >= pvpMin)
    && (!f.primeiroDono || primeiroDono(l))
    && (!f.especie || Number(l.sp) === Number(f.especie))
    && (!f.tipo || (l.tipos || []).includes(f.tipo))
    && (!f.forma || (f.forma === 'mega') === ehMega(l))
    && (!jogador || normalizar(l.dono).includes(jogador))
    && (!nota || notaDe(l) >= nota))
}
const ladoOk = (l) => f.lado === 'todos' || (f.lado === 'venda' ? !!l.an : !l.an)
function ordenar(linhas) {
  const cap = (l) => Number(l.em) || 0
  const precoOrd = (l) => (l.an ? (l.an.moeda === 'orb' ? 1e12 : 0) + Number(l.an.preco) : Infinity)
  const por = {
    recentes: (a, b) => cap(b) - cap(a),
    nota: (a, b) => (Number(b.nota) || 0) - (Number(a.nota) || 0),
    notaFinal: (a, b) => (notaDe(b) || 0) - (notaDe(a) || 0),
    favoritos: (a, b) => (Number(b.an?.fav) || 0) - (Number(a.an?.fav) || 0) || (b.an ? 1 : 0) - (a.an ? 1 : 0),
    preco: (a, b) => precoOrd(a) - precoOrd(b),
    pvp: (a, b) => (Number(b.fz?.pvp) || 0) - (Number(a.fz?.pvp) || 0),
    pvpJogo: (a, b) => (Number(b.fz?.pvpJogo) || 0) - (Number(a.fz?.pvpJogo) || 0)
  }
  const ordem = todos() && !ORDENS_TODOS.has(f.ordem) ? 'recentes' : f.ordem
  return [...linhas].sort((a, b) => (por[ordem] || por.recentes)(a, b) || cap(b) - cap(a))
}

function barraScore(sc) {
  return el('span', { class: 'sh-barra', 'aria-hidden': 'true' }, FAIXAS_SCORE.map(([de, , cor], i) => {
    const ate = FAIXAS_SCORE[i + 1]?.[0] ?? 1000
    const cheio = Math.max(0, Math.min(1, (sc - de) / (ate - de)))
    const aqui = sc >= de && (sc < ate || ate === 1000)
    return el('span', { class: 'sh-barra-faixa', style: `flex:${ate - de} 1 0;--c:${cor}` }, [el('i', { class: 'sh-barra-cheio', style: `width:${(cheio * 100).toFixed(1)}%` }), aqui ? el('i', { class: 'sh-barra-marca', style: `left:${(cheio * 100).toFixed(1)}%` }) : null])
  }))
}

function cartao(l) {
  const nota = ehNum(l.nota) ? Number(l.nota) : null
  const fx = nota != null ? faixaNota(nota) : null
  const sc = scorePoder(l.fz?.pvp)
  const scJogo = scorePoder(l.fz?.pvpJogo)
  const fs = sc != null ? faixaScore(sc) : null
  const nf = Number(l.nf)
  const temFinal = Number.isFinite(nf) && l.nf != null && !(Number(l.nota) >= nf - 0.0005)
  const tipos = (l.tipos || []).filter((t) => NOME_TIPO[t])
  const pe = [l.fz?.mesma === false && l.fz?.nome ? `como ${l.fz.nome}` : '', scJogo != null ? `PvE ${fmt.format(scJogo)}` : ''].filter(Boolean).join(' · ')
  const lado = l.an
    ? el('span', { class: `sh-preco ${l.an.moeda}`, title: l.an.moeda === 'orb' ? 'À venda em Gemas' : 'À venda em Coins' }, [ico(l.an.moeda === 'orb' ? 'gema' : 'coin'), el('b', { text: l.an.moeda === 'orb' ? fmt.format(l.an.preco) : curto(l.an.preco) })])
    : el('span', { class: 'sh-fora', text: 'Fora do Mercado' })
  const fav = Number(l.an?.fav) || 0
  const quem = l.cap === true ? l.dono : typeof l.cap === 'string' && l.cap ? l.cap : null
  const quando = ehNum(l.em) ? new Date(Number(l.em)) : null
  const pessoa = (rot, nome) => el('span', { class: 'sh-pessoa', title: nome ? `${rot}: ${nome}` : null }, [el('small', { text: rot }), el('b', { text: nome || '—' })])
  const meta = [
    el('div', { class: 'sh-pessoas' }, [pessoa('Capturou', quem), pessoa('Dono atual', l.dono)]),
    el('div', { class: 'sh-quando' }, [
      ico('hora'),
      el('span', { text: quando ? `${fmtData.format(quando)} às ${fmtHora.format(quando)}` : 'Data da captura desconhecida', title: quando ? `Capturado ${fmtHa(Date.now() - quando.getTime())}` : null }),
      fav > 0 ? el('span', { class: 'sh-fav', title: `${fmt.format(fav)} ${fav === 1 ? 'jogador favoritou' : 'jogadores favoritaram'} este anúncio` }, [ico('coracao', true), el('span', { text: fmt.format(fav) })]) : null
    ])
  ]
  const selo = el('span', { class: 'sh-selo', style: fx ? `--n:${fx[2]}` : null, title: fx ? `Nota ${fmtNota.format(nota)} · ${fx[1]}${temFinal ? ` · nota final ${fmtNota.format(nf)} se evoluir` : ''}` : 'Sem nota' }, [
    ico('estrela', true),
    el('span', { text: nota != null ? fmtNota.format(nota) : 'shiny' }),
    temFinal ? el('span', { class: 'sh-final', style: `color:${faixaNota(nf)?.[2] || 'inherit'}`, text: `› ${fmtNota.format(nf)}` }) : null
  ])
  const d = (rot, val, titulo) => el('span', { class: 'sh-d', title: titulo }, [el('small', { text: rot }), el('b', { text: val })])
  const art = el('article', { class: `sh-cartao sh-abre${ehNovo(l) ? ' sh-recente' : ''}${acabouDeChegar(l) ? ' sh-chegou' : ''}`, role: 'button', tabindex: '0', title: 'Ver ficha' }, [
    el('div', { class: 'sh-topo' }, [
      el('span', { class: 'sh-arte' }, [sprite(l), el('i', { class: 'sh-brilho', 'aria-hidden': 'true', text: '✦' })]),
      el('div', { class: 'sh-id' }, [
        el('div', { class: 'sh-nome' }, [el('b', { text: l.nome || 'Pokémon' }), ehNum(l.nv) ? el('span', { class: 'sh-nv', text: `Nv ${fmt.format(l.nv)}` }) : null, ehNovo(l) ? el('span', { class: 'sh-novo', text: 'novo' }) : null]),
        el('div', { class: 'sh-linha2' }, [selo, ...tipos.map((t) => el('span', { class: 'chip-tipo sh-tipo', style: `--c:${COR_TIPO[t]}`, text: NOME_TIPO[t] }))]),
        el('div', { class: 'sh-meta' }, meta)
      ]),
      sc != null ? el('div', { class: 'sh-score', style: `--s:${fs[2]}`, title: `Score PvP ${sc} de 1000 (${fs[1]}): ataque real em 60 s + resistência por tipo contra o meta, na evolução máxima e sem refino` }, [el('b', { text: fmt.format(sc) }), el('small', { text: fs[1] })]) : null
    ]),
    sc != null ? el('div', { class: 'sh-faixa' }, [barraScore(sc), pe ? el('small', { text: pe, title: pe }) : null]) : null,
    el('div', { class: 'sh-rodape' }, [
      d('Pot', `P${l.p || 1}`, 'Potência'),
      d('Qual', ehNum(l.q) ? fmtQ.format(l.q) : '—', 'Qualidade'),
      d('IV', ehNum(l.iv) ? `${fmt.format(l.iv)}/192` : '—', 'Soma dos IVs'),
      el('span', { class: 'sh-lado' }, [lado])
    ])
  ])
  art.onclick = () => abrirFichaShiny(l)
  art.onkeydown = (e) => { if (e.target === art && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFichaShiny(l) } }
  return art
}

const STATS_FICHA = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'speed']
async function abrirFichaShiny(l) {
  const porStat = (a) => Object.fromEntries(STATS_FICHA.map((k, i) => [k, Number(a?.[i]) || 0]))
  const comIvs = Array.isArray(l.ivs) && l.ivs.length > 0
  const base = { speciesId: l.sp, nome: l.nome, shiny: true, looktype: l.look }
  const p = comIvs ? { ...base, f: { level: Number(l.nv) || 1, potencia: Number(l.p) || 1, quality: Number(l.q) || 1, ivs: porStat(l.ivs), refino: porStat(l.rf), tmElemental: l.tm || null, tmAoe: !!l.aoe, nota: l.nota, poder: l.pw } } : base
  const sc = scorePoder(l.fz?.pvp)
  const scJogo = scorePoder(l.fz?.pvpJogo)
  const como = l.fz?.mesma === false && l.fz?.nome ? ` como ${l.fz.nome}` : ''
  const nf = Number(l.nf)
  const temFinal = l.nf != null && Number.isFinite(nf) && !(Number(l.nota) >= nf - 0.0005)
  const parcial = comIvs ? null : {
    nv: l.nv,
    potencia: l.p,
    nota: l.nota,
    qualidade: l.q,
    linhas: [
      ['Nota final', temFinal ? fmtNota.format(nf) : null],
      ['Score PvP', sc != null ? `${fmt.format(sc)}${como}` : null],
      ['Score PvE', scJogo != null ? `${fmt.format(scJogo)}${como}` : null],
      ['Soma dos IVs', ehNum(l.iv) ? `${fmt.format(l.iv)}/192` : null]
    ],
    aviso: 'Ficha resumida: a lista de shinies não trouxe os IVs deste pokémon, então atributos e refino não aparecem.'
  }
  const ok = await abrirFicha({ p, j: { nick: l.dono || (comIvs ? '?' : '') }, alcance: null, tier: null, criar: el, spriteDe: (x) => sprite({ look: x.looktype, sp: x.speciesId }), icone: ico, parcial })
  if (!ok) return
  const quem = l.cap === true ? l.dono : typeof l.cap === 'string' ? l.cap : null
  const quando = ehNum(l.em) ? new Date(Number(l.em)) : null
  const mercado = l.an ? `${fmt.format(l.an.preco)} ${l.an.moeda === 'orb' ? 'Gemas' : 'Coins'}` : 'Fora'
  const item = (rot, val, titulo, largo = false) => el('div', { class: largo ? 'largo' : null, title: titulo || null }, [el('dt', { text: rot }), el('dd', { text: val })])
  const captura = el('section', { class: 'pf-sec' }, [
    el('header', { class: 'pf-sec-cab' }, [el('h3', { text: 'Captura' })]),
    el('dl', { class: 'pf-cap-dl' }, [
      item('Capturado por', quem || '—', quem || null),
      item('Dono atual', l.dono || '—', l.dono || null),
      item('Em', quando ? fmtData.format(quando) : '—', quando ? `às ${fmtHora.format(quando)}` : null),
      item('Mercado', mercado)
    ])
  ])
  if (!comIvs) {
    document.querySelector('.pf-dlg .pf-main')?.append(captura)
    return
  }
  const golpes = document.querySelector('.pf-dlg .pf-secs')?.children?.[1]
  if (!golpes) return
  const col = el('div', { class: 'pf-col' })
  golpes.before(col)
  col.append(golpes, captura)
}

let dados = null
let limite = POR_PAGINA
let aberto = false

async function lerAoVivo() {
  const r = await fetch(AO_VIVO, { cache: 'no-cache', headers: { accept: 'application/vnd.github.raw' } })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
async function lerRaw() {
  const r = await fetch(`https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/shinies/shinies.json?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-cache' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
async function lerEstatico() {
  const r = await fetch(`shinies.json?t=${Math.floor(Date.now() / 300000)}`, { cache: 'no-cache' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
const vistos = new Map()
let pausaAoVivoAte = 0
function receber(d) {
  const corte = Date.now() - DIA
  d.linhas = (d.linhas || []).filter((l) => !ehNum(l.em) || Number(l.em) >= corte)
  const primeira = !dados
  const agora = Date.now()
  for (const l of d.linhas) if (!vistos.has(l.id)) vistos.set(l.id, primeira ? 0 : agora)
  dados = d
}
const ehNovo = (l) => (vistos.get(l.id) || 0) > Date.now() - NOVO_POR
const acabouDeChegar = (l) => (vistos.get(l.id) || 0) > Date.now() - A_CADA + 5000
async function buscar() {
  if (Date.now() >= pausaAoVivoAte) {
    try { return { d: await lerAoVivo(), vivo: true } } catch { pausaAoVivoAte = Date.now() + 5 * 60000 }
  }
  try { return { d: await lerRaw(), vivo: true } } catch {}
  return { d: await lerEstatico(), vivo: false }
}
async function carregar() {
  const corpo = $('sh-corpo')
  corpo.replaceChildren(el('div', { class: 'carga vao' }, [el('img', { class: 'carga-bola', src: BOLA, alt: '' }), el('b', { text: 'Carregando os shinies' })]))
  try {
    const { d, vivo } = await buscar()
    receber(d)
    dados.vivo = vivo
    reg.dados24 = dados
    montar()
    tituloModo()
    if (todos() && !document.documentElement.classList.contains('embed')) trocarModo('todos')
    if (!document.documentElement.classList.contains('embed')) agendada = setTimeout(atualizar, A_CADA)
  } catch {
    const tentar = el('button', { type: 'button', class: 'botao pequeno', text: 'Tentar de novo' })
    tentar.onclick = carregar
    corpo.replaceChildren(el('div', { class: 'carga vao falhou' }, [el('b', { text: 'Não deu para carregar os shinies agora.' }), tentar]))
  }
}
let ultimaBusca = Date.now()
let agendada = null
const aviso = el('button', { type: 'button', class: 'sh-aviso', hidden: true })
aviso.onclick = () => { aviso.hidden = true; lista.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }
document.body.append(aviso)
let avisoTimer = null
function avisarNovos(n) {
  if (!n) return
  const topoLista = lista.getBoundingClientRect().top
  if (topoLista > 60 && topoLista < innerHeight - 120) return
  aviso.replaceChildren(el('i', { 'aria-hidden': 'true', text: '✦' }), el('span', { text: n === 1 ? '1 shiny novo' : `${fmt.format(n)} shinies novos` }), ico('seta'))
  aviso.hidden = false
  clearTimeout(avisoTimer)
  avisoTimer = setTimeout(() => { aviso.hidden = true }, 9000)
}
async function atualizar() {
  clearTimeout(agendada)
  if (document.hidden) return
  if (todos()) { agendada = setTimeout(atualizar, A_CADA); return }
  ultimaBusca = Date.now()
  try {
    const { d, vivo } = await buscar()
    const antes = dados?.lidoEm
    if (d.lidoEm !== antes || vivo !== dados?.vivo) {
      receber(d)
      dados.vivo = vivo
      pintarInds()
      const digitando = topo.contains(document.activeElement)
      if (aberto || digitando) pintarLista()
      else pintar()
      avisarNovos(filtrar(dados.linhas).filter(ladoOk).filter(acabouDeChegar).length)
    } else pintarInds()
  } catch {}
  agendada = setTimeout(atualizar, A_CADA)
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && dados && Date.now() - ultimaBusca > A_CADA) atualizar() })

const topo = el('div', { class: 'sh-filtros' })
const contagem = el('p', { class: 'sh-contagem' })
const lista = el('div', { class: 'sh-lista' })
const mais = el('div', { class: 'sh-mais' })

function mudar() { salvar(); limite = POR_PAGINA; reg.pag = 0; pintar() }

function campo({ valor, placeholder, rotulo, modo = 'decimal', ler, aoMudar }) {
  const i = el('input', { class: 'campo sh-campo', type: 'text', inputmode: modo, placeholder, 'aria-label': rotulo, autocomplete: 'off', value: valor || '' })
  let t = null
  i.addEventListener('input', () => {
    i.classList.toggle('invalido', !!i.value.trim() && ler(i.value) == null)
    clearTimeout(t)
    t = setTimeout(() => aoMudar(i.value), 350)
  })
  return i
}
function grupo(icone, titulo, conteudo) {
  return el('div', { class: 'sh-grupo' }, [el('span', { class: 'sh-grupo-tit' }, [ico(icone), el('b', { text: titulo })]), conteudo])
}
function segmentado(opcoes, atual, aoEscolher, rotulo, contagens = null) {
  const s = el('div', { class: 'sh-seg', role: 'radiogroup', 'aria-label': rotulo })
  for (const [k, rot] of opcoes) {
    const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(k === atual), class: k === atual ? 'ativo' : '' }, [el('span', { text: rot }), contagens ? el('small', { text: fmt.format(contagens[k] || 0) }) : null])
    b.onclick = () => aoEscolher(k)
    s.append(b)
  }
  return s
}

function contar(chave) {
  const m = new Map()
  for (const l of dados?.linhas || []) for (const k of [].concat(chave(l))) if (k != null && k !== '') m.set(k, (m.get(k) || 0) + 1)
  return m
}
function campoEspecie() {
  const ns = new Map()
  for (const l of dados?.linhas || []) if (ehNum(l.sp) && !ns.has(Number(l.sp))) ns.set(Number(l.sp), l)
  const cont = contar((l) => (ehNum(l.sp) ? Number(l.sp) : null))
  const todas = [...ns.entries()].map(([sp, l]) => ({ sp, nome: String(l.nome || ''), chave: normalizar(l.nome), l, n: cont.get(sp) || 0 })).sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome))
  const inp = el('input', { class: 'campo', type: 'search', placeholder: 'Espécie', 'aria-label': 'Espécie', autocomplete: 'off', spellcheck: 'false', value: f.especie ? f.especieNome : '' })
  const menu = el('div', { class: 'sh-menu sh-esp-menu', role: 'listbox', 'aria-label': 'Espécies', hidden: true })
  const caixa = el('div', { class: 'sh-esp' }, [el('label', { class: `busca sh-busca${f.especie ? ' ligado' : ''}` }, [el('span', { class: 'busca-ico', 'aria-hidden': 'true' }, [ico('especie')]), inp]), menu])
  const escolher = (x) => { f.especie = x ? String(x.sp) : ''; f.especieNome = x ? x.nome : ''; mudar() }
  const mostrar = () => {
    const q = normalizar(inp.value)
    const r = (q ? [...todas.filter((x) => x.chave.startsWith(q)), ...todas.filter((x) => !x.chave.startsWith(q) && x.chave.includes(q))] : todas).slice(0, 40)
    menu.replaceChildren(...(r.length ? r.map((x) => {
      const b = el('button', { type: 'button', role: 'option', class: 'sh-menu-op sh-esp-op', 'aria-selected': String(String(x.sp) === String(f.especie)) }, [el('span', { class: 'sh-esp-pk' }, [el('span', { class: 'sh-esp-img' }, [sprite(x.l)]), el('span', { text: x.nome })]), el('span', { class: 'sh-menu-n', text: fmt.format(x.n) })])
      b.onclick = () => escolher(x)
      return b
    }) : [el('span', { class: 'sh-menu-sec', text: 'Nenhuma espécie na lista' })]))
    menu.hidden = false
  }
  const fora = (e) => { if (!caixa.contains(e.target)) { menu.hidden = true; document.removeEventListener('pointerdown', fora) } }
  inp.addEventListener('focus', () => { mostrar(); document.addEventListener('pointerdown', fora) })
  inp.addEventListener('input', () => { if (!inp.value.trim() && f.especie) return escolher(null); mostrar() })
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { menu.hidden = true; return }
    if (e.key === 'Enter') { e.preventDefault(); menu.querySelector('.sh-esp-op')?.click(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); menu.querySelector('.sh-esp-op')?.focus() }
  })
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const ops = [...menu.querySelectorAll('.sh-esp-op')]
    const k = ops.indexOf(document.activeElement)
    if (e.key === 'ArrowUp' && k <= 0) return inp.focus()
    ops[Math.min(ops.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1))]?.focus()
  })
  return caixa
}

function painel(visiveis) {
  const busca = el('input', { class: 'campo', type: 'search', placeholder: 'Jogador', 'aria-label': 'Buscar jogador', autocomplete: 'off', spellcheck: 'false', value: f.jogador })
  let t = null
  busca.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { f.jogador = busca.value; salvar(); limite = POR_PAGINA; reg.pag = 0; pintarLista(); pintarRodapePainel() }, 220) })
  const nota = campo({ valor: f.notaMin, placeholder: '3,5', rotulo: 'Nota final mínima', ler: lerNota, aoMudar: (v) => { f.notaMin = v; mudar() } })
  const score = (k, rot) => campo({ valor: f[k], placeholder: '700', rotulo: rot, modo: 'numeric', ler: lerScore, aoMudar: (v) => { f[k] = v; mudar() } })
  const tipos = contar((l) => l.tipos || [])
  const tipo = menuPilula({ classe: 'sh-tipo', icone: 'tipo', titulo: 'Tipo', valor: f.tipo, ligado: !!f.tipo, itens: [{ k: '', nome: 'Todos', rot: 'Todos' }, ...Object.keys(NOME_TIPO).filter((k) => tipos.has(k) || k === f.tipo).map((k) => ({ k, nome: NOME_TIPO[k], n: tipos.get(k) || 0 }))], escolher: (k) => { f.tipo = k; mudar() } })
  const forma = segmentado([['', 'Todas'], ['normal', 'Normal'], ['mega', 'Mega']], f.forma, (k) => { f.forma = k; mudar() }, 'Forma')
  const dono = segmentado([['todos', 'Todos'], ['primeiro', 'Só 1º']], f.primeiroDono ? 'primeiro' : 'todos', (k) => { f.primeiroDono = k === 'primeiro'; mudar() }, 'Dono do shiny')
  const limpar = el('button', { type: 'button', class: 'sh-limpar', text: 'Limpar filtros', disabled: !nAtivos() })
  limpar.onclick = () => { f = { ...padrao(), lado: f.lado, ordem: f.ordem }; mudar() }
  const ver = el('button', { type: 'button', class: 'botao pequeno sh-ver', text: `Ver ${fmt.format(visiveis)}` })
  ver.onclick = () => { aberto = false; pintar() }
  return el('div', { class: 'sh-painel', id: 'sh-painel' }, [
    el('div', { class: 'sh-buscas' }, [campoEspecie(), el('label', { class: 'busca sh-busca' }, [el('span', { class: 'busca-ico', 'aria-hidden': 'true' }, [ico('jogadores')]), busca])]),
    el('div', { class: 'sh-grupos' }, [
      grupo('tipo', 'Tipo', tipo),
      grupo('forma', 'Forma', forma),
      grupo('estrela', 'Nota final mínima', el('div', { class: 'sh-campos' }, [nota])),
      grupo('pvp', 'Score PvP mínimo', el('div', { class: 'sh-campos' }, [score('scoreMin', 'Score PvP mínimo')])),
      grupo('nivel', 'Score PvE mínimo', el('div', { class: 'sh-campos' }, [score('scorePvpMin', 'Score PvE mínimo')])),
      grupo('dono', '1º dono', dono)
    ]),
    el('div', { class: 'sh-painel-pe' }, [limpar, ver])
  ])
}

function chipsAtivos() {
  const itens = []
  const chip = (rot, limpar, icone) => {
    const b = el('button', { type: 'button', class: 'sh-chip', 'aria-label': `Remover filtro ${rot}` }, [ico(icone), el('span', { text: rot }), ico('x')])
    b.onclick = () => { limpar(); mudar() }
    itens.push(b)
  }
  if (f.especie) chip(f.especieNome || 'Espécie', () => { f.especie = ''; f.especieNome = '' }, 'especie')
  if (f.tipo) chip(NOME_TIPO[f.tipo] || f.tipo, () => { f.tipo = '' }, 'tipo')
  if (f.forma) chip(f.forma === 'mega' ? 'Mega' : 'Sem Mega', () => { f.forma = '' }, 'forma')
  if (f.jogador.trim()) chip(f.jogador.trim(), () => { f.jogador = '' }, 'jogadores')
  if (lerNota(f.notaMin)) chip(`Nota final ≥ ${f.notaMin}`, () => { f.notaMin = '' }, 'estrela')
  if (lerScore(f.scoreMin)) chip(`PvP ≥ ${f.scoreMin}`, () => { f.scoreMin = '' }, 'pvp')
  if (lerScore(f.scorePvpMin)) chip(`PvE ≥ ${f.scorePvpMin}`, () => { f.scorePvpMin = '' }, 'nivel')
  if (f.primeiroDono) chip('1º dono', () => { f.primeiroDono = false }, 'dono')
  return itens.length ? el('div', { class: 'sh-chips' }, itens) : null
}

let pintarRodapePainel = () => {}
function pintarTopo() {
  const base = filtrar(dados.linhas)
  const n = { todos: base.length, venda: base.filter((l) => l.an).length, fora: base.filter((l) => !l.an).length }
  const seg = segmentado(LADOS, f.lado, (k) => { if (k === f.lado) return; f.lado = k; mudar() }, 'Situação no Mercado', n)
  seg.classList.add('sh-lados')
  const ordens = todos() ? ORDENS.filter(([k]) => ORDENS_TODOS.has(k)) : ORDENS
  const atual = ordens.find(([k]) => k === f.ordem) || ordens[0]
  const ordem = menuPilula({ classe: 'sh-ordem', icone: 'ordem', titulo: 'Ordem', valor: atual[0], ligado: atual[0] !== 'recentes', itens: ordens.map(([k, nome]) => ({ k, nome })), escolher: (k) => { f.ordem = k; mudar() } })
  const na = nAtivos()
  const abrir = el('button', { type: 'button', class: `sh-pilula sh-abrir${na ? ' ligado' : ''}${aberto ? ' aberto' : ''}`, 'aria-expanded': String(aberto), 'aria-controls': 'sh-painel', 'aria-label': na ? `Filtros: ${na} ${na === 1 ? 'ativo' : 'ativos'}` : 'Filtros' }, [ico('filtros'), el('b', { text: 'Filtros' }), na ? el('span', { class: 'sh-contador', text: String(na) }) : null])
  abrir.onclick = () => { aberto = !aberto; pintar() }
  const vis = () => filtrar(dados.linhas).filter(ladoOk).length
  const extra = aberto ? painel(vis()) : chipsAtivos()
  pintarRodapePainel = () => { const v = topo.querySelector('.sh-ver'); if (v) v.textContent = `Ver ${fmt.format(vis())}` }
  const modo = segmentado(MODOS, reg.modo, (k) => { if (k !== reg.modo) trocarModo(k) }, 'Período')
  modo.classList.add('sh-modos')
  const mes = todos() && reg.idx ? seletorMes() : null
  topo.replaceChildren(...[el('div', { class: 'sh-barra-topo' }, [el('div', { class: 'sh-barra-esq' }, [modo, mes, seg].filter(Boolean)), el('div', { class: 'sh-barra-dir' }, [ordem, abrir])]), extra].filter(Boolean))
}

function pintarLista() {
  const vis = ordenar(filtrar(dados.linhas).filter(ladoOk))
  if (!vis.length) {
    lista.replaceChildren(el('p', { class: 'vazio sh-vazio' }, [el('b', { text: dados.linhas.length ? 'Nenhum shiny com esse filtro' : todos() ? 'Nenhum shiny neste mês' : 'Nenhum shiny nas últimas 24 h' }), dados.linhas.length ? el('span', { text: 'Mude a busca ou limpe os filtros.' }) : null]))
    mais.replaceChildren()
    return
  }
  if (todos()) {
    const paginas = Math.max(1, Math.ceil(vis.length / POR_PAGINA))
    reg.pag = Math.min(reg.pag, paginas - 1)
    lista.replaceChildren(...vis.slice(reg.pag * POR_PAGINA, reg.pag * POR_PAGINA + POR_PAGINA).map(cartao))
    mais.replaceChildren(...(paginas > 1 ? [paginador(paginas)] : []))
    return
  }
  lista.replaceChildren(...vis.slice(0, limite).map(cartao))
  const resto = vis.length - limite
  if (resto > 0) {
    const b = el('button', { type: 'button', class: 'botao sh-mais-botao', text: `Mostrar mais (${fmt.format(resto)})` })
    b.onclick = () => { limite += POR_PAGINA; pintarLista() }
    mais.replaceChildren(b)
  } else mais.replaceChildren()
}

function pintar() {
  pintarTopo()
  pintarLista()
}

const infoUl = el('ul', { class: 'indicadores', 'aria-label': 'Resumo' })
function pintarInds() {
  if (todos()) return pintarIndsTodos()
  const ls = dados.linhas || []
  const jogadores = new Set(ls.map((l) => String(l.dono || '').toLowerCase())).size
  const g = new Date(dados.lidoEm || dados.geradoEm)
  const ind = (icone, texto, titulo, classe = '') => el('li', { class: `ind ind-${icone}${classe}`, title: titulo || null }, [ico(icone), el('span', { text: texto })])
  const vivo = dados.vivo && !Number.isNaN(g.getTime()) && Date.now() - g.getTime() < 15 * 60000
  infoUl.replaceChildren(...[
    vivo ? el('li', { class: 'ind sh-vivo', title: 'A lista se atualiza sozinha a cada minuto' }, [el('i', { class: 'sh-vivo-ponto', 'aria-hidden': 'true' }), el('span', { text: 'Ao vivo' })]) : null,
    ind('shiny', `${fmt.format(ls.length)} ${ls.length === 1 ? 'shiny' : 'shinies'}`, 'Capturados nas últimas 24 h'),
    ind('jogadores', `${fmt.format(jogadores)} ${jogadores === 1 ? 'jogador' : 'jogadores'}`),
    ind('venda', `${fmt.format(ls.filter((l) => l.an).length)} à venda`),
    Number.isNaN(g.getTime()) ? null : ind('hora', `${vivo ? 'Atualizado' : 'Lido'} ${fmtDia.format(g)} às ${fmtHora.format(g)}`, 'Hora da última leitura da lista de shinies do jogo')
  ].filter(Boolean))
}
function pintarIndsTodos() {
  const ls = dados.linhas || []
  const ind = (icone, texto, titulo) => el('li', { class: `ind ind-${icone}`, title: titulo || null }, [ico(icone), el('span', { text: texto })])
  const jogadores = new Set(ls.map((l) => String(l.dono || '').toLowerCase())).size
  const g = new Date(reg.idx?.em || 0)
  infoUl.replaceChildren(...[
    ind('shiny', `${fmt.format(reg.idx?.publicados || 0)} shinies no servidor`, 'Todos os shinies que ainda existem no jogo, do registro de shinies'),
    ind('jogadores', `${fmt.format(jogadores)} ${jogadores === 1 ? 'dono' : 'donos'} neste período`),
    ind('venda', `${fmt.format(ls.filter((l) => l.an).length)} à venda`),
    Number.isNaN(g.getTime()) || !reg.idx?.em ? null : ind('hora', `Registro lido ${fmtDia.format(g)} às ${fmtHora.format(g)}`, 'O registro completo é relido a cada 6 h')
  ].filter(Boolean))
}
const nomeMes = (m) => { const [a, mm] = m.split('-').map(Number); return a && mm ? fmtMes.format(new Date(Date.UTC(a, mm - 1, 1))).replace(/^./, (c) => c.toUpperCase()) : 'Sem data' }
function menuPilula({ classe, icone, titulo, valor, ligado, itens, escolher }) {
  const atual = itens.find((x) => x.k === valor)
  const bt = el('button', { type: 'button', class: `sh-pilula ${classe}${ligado ? ' ligado' : ''}`, 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, [ico(icone), el('span', { class: 'sh-pilula-txt' }, [el('small', { text: titulo }), el('b', { text: atual?.rot || atual?.nome || '' })]), ico('seta')])
  const filhos = itens.map((x) => {
    if (x.sec) return el('span', { class: 'sh-menu-sec', text: x.sec })
    const b = el('button', { type: 'button', role: 'option', class: 'sh-menu-op', 'aria-selected': String(x.k === valor) }, [el('span', { text: x.nome }), x.n != null ? el('span', { class: 'sh-menu-n', text: fmt.format(x.n) }) : null])
    b.onclick = () => { fechar(); if (x.k !== valor) escolher(x.k) }
    return b
  })
  const menu = el('div', { class: 'sh-menu', role: 'listbox', 'aria-label': titulo, hidden: true }, filhos)
  const caixa = el('div', { class: `sh-menu-caixa ${classe}-caixa` }, [bt, menu])
  const fora = (e) => { if (!caixa.contains(e.target)) fechar() }
  const tecla = (e) => {
    if (e.key === 'Escape') { fechar(); bt.focus(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const ops = [...menu.querySelectorAll('.sh-menu-op')]
    const k = ops.indexOf(document.activeElement)
    ops[(k + (e.key === 'ArrowDown' ? 1 : -1) + ops.length) % ops.length]?.focus()
  }
  function fechar() { menu.hidden = true; bt.setAttribute('aria-expanded', 'false'); bt.classList.remove('aberto'); document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', tecla) }
  bt.onclick = () => {
    if (!menu.hidden) return fechar()
    menu.hidden = false
    bt.setAttribute('aria-expanded', 'true')
    bt.classList.add('aberto')
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', tecla)
    menu.querySelector('[aria-selected="true"]')?.focus()
  }
  return caixa
}
function seletorMes() {
  const itens = [{ k: 'tudo', nome: 'Todos os meses', n: reg.idx?.publicados || 0 }]
  let ano = null
  for (const [m, n] of reg.idx?.meses || []) {
    const a = m.slice(0, 4)
    if (a !== ano) { ano = a; itens.push({ sec: a }) }
    itens.push({ k: m, nome: nomeMes(m).replace(/ de \d{4}$/, ''), rot: nomeMes(m), n })
  }
  return menuPilula({ classe: 'sh-mes', icone: 'hora', titulo: 'Capturados em', valor: reg.mes, ligado: true, itens, escolher: escolherMes })
}
function paginador(paginas) {
  const ir = (p) => { reg.pag = p; pintarLista(); lista.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }
  const ant = el('button', { type: 'button', class: 'botao-leve sh-pag-bt', text: 'Anterior', disabled: reg.pag === 0 })
  const prox = el('button', { type: 'button', class: 'botao-leve sh-pag-bt', text: 'Próxima', disabled: reg.pag >= paginas - 1 })
  ant.onclick = () => ir(reg.pag - 1)
  prox.onclick = () => ir(reg.pag + 1)
  return el('nav', { class: 'sh-pag', 'aria-label': 'Páginas' }, [ant, el('span', { class: 'sh-pag-txt', text: `Página ${fmt.format(reg.pag + 1)} de ${fmt.format(paginas)}` }), prox])
}
async function lerRegistro(caminho) {
  const r = await fetch(`${REGISTRO}${caminho}`, { cache: 'no-cache' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
async function linhasDoMes(m) {
  if (m === 'tudo') {
    const todas = []
    for (const [mm] of reg.idx.meses) todas.push(...await linhasDoMes(mm))
    return todas
  }
  if (!reg.meses.has(m)) reg.meses.set(m, lerRegistro(`m/${m}.json?v=${reg.idx.em}`).then((d) => d.linhas || []).catch((e) => { reg.meses.delete(m); throw e }))
  return reg.meses.get(m)
}
function carregandoLista(texto) {
  lista.replaceChildren(el('div', { class: 'carga vao' }, [el('img', { class: 'carga-bola', src: BOLA, alt: '' }), el('b', { text: texto })]))
  mais.replaceChildren()
}
async function escolherMes(m) {
  reg.mes = m
  reg.pag = 0
  carregandoLista(m === 'tudo' ? 'Carregando todos os meses' : `Carregando ${nomeMes(m).toLowerCase()}`)
  try {
    const linhas = await linhasDoMes(m)
    if (!todos() || reg.mes !== m) return
    dados = { linhas, lidoEm: reg.idx.em, todos: true }
    pintarInds()
    pintar()
  } catch {
    const tentar = el('button', { type: 'button', class: 'botao pequeno', text: 'Tentar de novo' })
    tentar.onclick = () => escolherMes(m)
    lista.replaceChildren(el('div', { class: 'carga vao falhou' }, [el('b', { text: 'Não deu para carregar esse mês agora.' }), tentar]))
  }
}
function tituloModo() {
  const span = document.querySelector('.abre h1 .shiny')
  if (span) span.textContent = todos() ? 'do servidor' : '24h'
  const sub = document.querySelector('.abre > p')
  if (sub) sub.textContent = todos() ? 'Todos os shinies que ainda existem no servidor, desde o começo do jogo, por mês de captura' : 'Os shinies capturados no servidor nas últimas 24 horas, com nota, score, dono e preço'
}
async function trocarModo(k) {
  reg.modo = k
  try { localStorage.setItem('pp-shinies-modo', k) } catch {}
  tituloModo()
  reg.pag = 0
  if (!todos()) {
    if (reg.dados24) dados = reg.dados24
    pintarInds()
    pintar()
    atualizar()
    return
  }
  if (!dados?.todos) reg.dados24 = dados
  pintarTopo()
  carregandoLista('Carregando o registro de shinies')
  try {
    reg.idx ??= await lerRegistro(`indice.json?t=${Math.floor(Date.now() / 60000)}`)
    if (!reg.mes || (reg.mes !== 'tudo' && !reg.idx.meses.some(([m]) => m === reg.mes))) reg.mes = reg.idx.meses[0]?.[0] || 'tudo'
    await escolherMes(reg.mes)
  } catch {
    const tentar = el('button', { type: 'button', class: 'botao pequeno', text: 'Tentar de novo' })
    tentar.onclick = () => trocarModo('todos')
    lista.replaceChildren(el('div', { class: 'carga vao falhou' }, [el('b', { text: 'O registro completo ainda não está disponível.' }), tentar]))
  }
}

function montar() {
  const corpo = $('sh-corpo')
  const ls = dados.linhas || []
  if (document.documentElement.classList.contains('embed')) {
    const top = [...ls].sort((x, y) => (Number(y.fz?.pvp) || 0) - (Number(x.fz?.pvp) || 0)).slice(0, 4)
    corpo.replaceChildren(el('div', { class: 'sh-lista' }, top.map(cartao)))
    return
  }
  pintarInds()
  corpo.replaceChildren(el('div', { class: 'info-linha' }, [infoUl]), topo, lista, mais)
  pintar()
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberto) { aberto = false; pintar() } })
carregar()
