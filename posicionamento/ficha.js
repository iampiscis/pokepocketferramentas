const STATS = [['hp', 'HP'], ['atk', 'Ataque'], ['def', 'Defesa'], ['spAtk', 'Atq. esp.'], ['spDef', 'Def. esp.'], ['speed', 'Velocidade']]
const NOME_TIPO = { NORMAL: 'Normal', FIRE: 'Fogo', WATER: 'Água', ELECTRIC: 'Elétrico', GRASS: 'Planta', ICE: 'Gelo', FIGHTING: 'Lutador', POISON: 'Veneno', GROUND: 'Terra', FLYING: 'Voador', PSYCHIC: 'Psíquico', BUG: 'Inseto', ROCK: 'Pedra', GHOST: 'Fantasma', DRAGON: 'Dragão', DARK: 'Sombrio', STEEL: 'Aço', FAIRY: 'Fada' }
const COR_TIPO = { NORMAL: '#9a9a6e', FIRE: '#e8742a', WATER: '#4f7fe6', ELECTRIC: '#d9b51c', GRASS: '#5fae38', ICE: '#5ec2be', FIGHTING: '#b8302a', POISON: '#9a3c98', GROUND: '#c9a24c', FLYING: '#8f78e0', PSYCHIC: '#ec4b7d', BUG: '#94a61a', ROCK: '#a8952f', GHOST: '#6a4f8f', DRAGON: '#6a35ea', DARK: '#6a5345', STEEL: '#8c8cae', FAIRY: '#d0739f' }
const FAIXAS_SCORE = [[0, 'Baixo', '#ff6b6b'], [300, 'Regular', '#ffa94d'], [500, 'Bom', '#ffd34d'], [700, 'Excelente', '#51cf66']]
const FAIXAS_NOTA = [[1, 'Extremamente fraco', '#8d8d99'], [2, 'Fraco', '#a3a3ad'], [3, 'Mediano', '#c2c2cc'], [4, 'Razoável', '#7fc8a9'], [5, 'Bom', '#5fbf7a'], [6, 'Forte', '#5aa9e6'], [7, 'Poderoso', '#9b8cff'], [8, 'Mítico', '#ff7bc8'], [9, 'Legendário', '#ffb84d'], [Infinity, 'Divino', '#ffe066']]
const fmt = new Intl.NumberFormat('pt-BR')
const fmt2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const ehNum = (v) => v != null && v !== '' && Number.isFinite(Number(v))
const nomeTipo = (t) => NOME_TIPO[String(t || '').toUpperCase()] || t || ''
const faixaScore = (s) => [...FAIXAS_SCORE].reverse().find(([de]) => s >= de) || FAIXAS_SCORE[0]
const faixaNota = (n) => FAIXAS_NOTA.find(([ate]) => n <= ate)

function grande(v) {
  if (!ehNum(v)) return '—'
  const n = Number(v)
  const un = [[1e12, 'tri'], [1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']].find(([d]) => Math.abs(n) >= d)
  if (!un) return fmt.format(Math.round(n))
  const x = n / un[0]
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: x < 10 ? 1 : 0 }).format(x)} ${un[1]}`
}

import { codificarCompacto } from '../calculadora/link.js'

let el = null
let ico = null
let animJson = null
const lerJogo = (nome) => fetch(new URL(`../calculadora/jogo/${nome}`, import.meta.url)).then((r) => (r.ok ? r.json() : null)).catch(() => null)
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)')

async function animar(caixa, look) {
  if (semMovimento.matches || !(Number(look) > 0)) return
  animJson ??= lerJogo('sprites-anim.json')
  const a = await animJson
  const e = a?.looks?.[String(look)]
  if (!Array.isArray(e) || e.length < 14) return
  const url = a.paginas?.[e[0]]
  const ms = Number(e[1]) || 150
  const q = []
  for (let i = 6; i + 3 < e.length; i += 4) q.push(e.slice(i, i + 4))
  const W = Math.max(...q.map((x) => x[2]))
  const H = Math.max(...q.map((x) => x[3]))
  const [x0, y0, x1, y1] = [Math.max(0, e[2] - 3), Math.max(0, e[3] - 3), Math.min(W, e[4] + 3), Math.min(H, e[5] + 1)]
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  try { await img.decode() } catch { return }
  const tela = document.createElement('canvas')
  tela.width = x1 - x0
  tela.height = y1 - y0
  tela.className = 'pf-vivo'
  tela.setAttribute('aria-hidden', 'true')
  const ctx = tela.getContext('2d')
  ctx.imageSmoothingEnabled = false
  let i = 0
  const quadro = () => {
    if (!tela.isConnected && i) return
    const [qx, qy, qw, qh] = q[i % q.length]
    ctx.clearRect(0, 0, tela.width, tela.height)
    ctx.drawImage(img, qx, qy, qw, qh, Math.round((W - qw) / 2) - x0, H - qh - y0, qw, qh)
    i++
    setTimeout(quadro, ms)
  }
  const parada = caixa.querySelector('img')
  if (!caixa.isConnected) return
  quadro()
  parada?.replaceWith(tela)
}

function anel(p, spriteDe) {
  const caixa = el('div', { class: `pf-anel${p.shiny ? ' shiny' : ''}` }, [spriteDe(p), p.shiny ? el('span', { class: 'pf-brilho', 'aria-label': 'Shiny', text: '✦' }) : null])
  requestAnimationFrame(() => animar(caixa, p.looktype))
  return caixa
}

function tileAlcance(n) {
  const longe = n > 1
  const casas = Math.max(1, Math.min(6, Number(n) || 1))
  return el('div', { class: `pf-tile pf-alc${longe ? ' longe' : ''}`, title: longe ? `Ataca a ${n} casas de distância` : 'Luta colado no adversário' }, [
    el('span', { class: 'pf-alc-topo' }, [el('span', { class: 'pf-alc-ic', 'aria-hidden': 'true' }, [ico ? ico(longe ? 'arco' : 'espada') : null]), el('b', { class: 'pf-tile-v', text: `${n} ${n === 1 ? 'casa' : 'casas'}` })]),
    el('span', { class: 'pf-tile-r', text: 'Alcance' }),
    el('span', { class: 'pf-alc-trilha', 'aria-hidden': 'true' }, [el('i', { class: 'eu' }), ...Array.from({ length: 6 }, (_, i) => el('i', { class: i < casas ? 'on' : null }))])
  ])
}
let motor = null
let carregandoMotor = null
const carregarMotor = () => (carregandoMotor ??= import('../calculadora/motor.js').then(async (m) => { await m.carregar(); motor = m; return m }).catch((e) => { carregandoMotor = null; throw e }))

function medidor(score) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 120 66')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('pf-arco')
  const ponto = (v, r = 48) => { const t = Math.PI * (1 - v / 1000); return [60 + r * Math.cos(t), 60 - r * Math.sin(t)] }
  const novo = (tag, at) => { const n = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(at)) n.setAttribute(k, v); svg.append(n); return n }
  const arco = (de, ate, at) => { const [x1, y1] = ponto(de); const [x2, y2] = ponto(ate); return novo('path', { d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} A 48 48 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`, ...at }) }
  const valor = ehNum(score) ? Math.max(0, Math.min(1000, Number(score))) : null
  FAIXAS_SCORE.forEach(([de, , cor], i) => {
    const ate = FAIXAS_SCORE[i + 1]?.[0] ?? 1000
    const a = de + (i ? 9 : 0)
    const b = ate - (i < FAIXAS_SCORE.length - 1 ? 9 : 0)
    arco(a, b, { class: 'pf-faixa', stroke: cor })
    if (valor != null && valor > a) arco(a, Math.min(b, valor), { class: 'pf-cheio', stroke: cor })
  })
  if (valor != null) { const [mx, my] = ponto(valor); novo('circle', { class: 'pf-marca', cx: mx.toFixed(2), cy: my.toFixed(2), r: 6.5 }) }
  return svg
}

function tipos(lista) {
  return el('span', { class: 'pf-tipos' }, (lista || []).map((t) => el('span', { class: 'pf-tipo', style: `--c:${COR_TIPO[String(t).toUpperCase()] || '#777'}`, text: nomeTipo(t) })))
}

function tile(valor, rotulo, sub, extra = {}) {
  return el('div', { class: `pf-tile${extra.class ? ` ${extra.class}` : ''}`, style: extra.style || null, title: extra.title || null }, [
    el('b', { class: 'pf-tile-v', text: valor }),
    el('span', { class: 'pf-tile-r', text: rotulo }),
    sub ? el('small', { class: 'pf-tile-s' }, sub) : null
  ])
}

function corIv(v) {
  return v >= 26 ? '#51cf66' : v >= 18 ? '#ffd34d' : v >= 10 ? '#ffa94d' : '#ff6b6b'
}

function corpo(p, j, s, alcance, tier, spriteDe, semZ, evolucao = null, calc = null) {
  const f = p.f
  const ref = f.refino || {}
  const refTotal = STATS.reduce((t, [k]) => t + (k === 'speed' ? 0 : Number(ref[k]) || 0), 0)
  const ivTotal = STATS.reduce((t, [k]) => t + (Number(f.ivs?.[k]) || 0), 0)
  const score = s?.score?.pvp
  const [, rotScore, corScore] = ehNum(score) ? faixaScore(score) : [0, '', '#888']
  const nota = ehNum(f.nota) ? Number(f.nota) : s?.nota
  const fxNota = ehNum(nota) ? faixaNota(nota) : null
  const poder = ehNum(f.poder) ? f.poder : s?.poder
  const fisico = (s?.stats?.atk ?? 0) >= (s?.stats?.spAtk ?? 0)
  const golpes = []
  const g0 = semZ?.golpe?.nome && !semZ.golpe.zmove ? semZ.golpe : null
  if (g0) golpes.push({ tipo: g0.tipo, nome: g0.nome, sub: [/^phys/i.test(g0.categoria || '') ? 'Físico' : /^spec/i.test(g0.categoria || '') ? 'Especial' : g0.categoria, 'melhor no PvP'].filter(Boolean).join(' · '), pw: g0.power, cd: g0.cdMs })
  if (f.tmElemental) golpes.push({ tipo: f.tmElemental, nome: `Z-Move ${nomeTipo(f.tmElemental)}`, sub: ['Z-Move', fisico ? 'Físico' : 'Especial', f.tmAoe ? 'em área' : null].filter(Boolean).join(' · '), z: true, pw: s?.golpe?.zmove ? s.golpe.power : null, cd: s?.golpe?.zmove ? s.golpe.cdMs : null })
  const lado = el('aside', { class: 'pf-lado' }, [
    tier ? el('span', { class: 'pf-tier', style: `--t:${tier.cor}`, title: `Tier ${tier.t} no tier de hoje`, text: tier.t }) : null,
    anel(p, spriteDe),
    el('h2', { class: 'pf-nome', id: 'pf-titulo', text: s?.nome || p.nome }),
    el('p', { class: 'pf-nv' }, [el('b', { text: `Nv ${fmt.format(f.level)}` }), el('span', { class: 'pf-dono', text: `de ${j.nick}` })]),
    el('p', { class: 'pf-id', text: `#${p.speciesId}${p.shiny ? ' · Shiny' : ''}` }),
    tipos(s?.tipos),
    calc ? el('a', { class: 'pf-calc', href: calc, target: '_blank', rel: 'noopener', text: 'Abrir na calculadora' }) : null
  ])
  const scoreTile = el('div', { class: 'pf-score', style: `--sc:${corScore}` }, [
    el('span', { class: 'pf-score-rot', text: 'Score PvP' }),
    el('div', { class: 'pf-score-caixa' }, [medidor(score), el('b', { class: 'pf-score-num', text: ehNum(score) ? fmt.format(score) : '—' })]),
    el('small', { class: 'pf-score-de', text: 'de 1000' }),
    rotScore ? el('span', { class: 'pf-score-selo', text: rotScore }) : null,
    ehNum(s?.score?.pve) ? el('span', { class: 'pf-score-pve', text: `PvE ${fmt.format(s.score.pve)}` }) : null
  ])
  const topo = el('div', { class: 'pf-topo' }, [
    scoreTile,
    el('div', { class: `pf-tiles${alcance == null ? ' pf-tiles-cheio' : ''}` }, [
      tile(ehNum(nota) ? fmt2.format(nota) : '—', 'Nota', fxNota?.[1] || '', { style: fxNota ? `--c:${fxNota[2]}` : null, class: 'pf-nota' }),
      tile(grande(s?.pvp), 'Poder no PvP', ehNum(s?.nivelPvp) ? [el('span', { class: 'pf-longo', text: 'conta ' }), `como Nv ${fmt.format(s.nivelPvp)}`] : ''),
      alcance != null ? tileAlcance(alcance) : null
    ]),
    el('dl', { class: 'pf-linha' }, [
      ['Potência', `P${fmt.format(f.potencia || 1)}`],
      ['Qualidade', ehNum(f.quality) ? fmt2.format(f.quality) : '—', 'q'],
      ['Poder', ehNum(poder) ? fmt.format(Math.round(poder)) : '—'],
      ['Refino', refTotal ? `+${fmt.format(refTotal)}` : '—']
    ].map(([r, v, c]) => el('div', { class: c ? `pf-f-${c}` : null }, [el('dt', { text: r }), el('dd', { text: v })])))
  ])
  const linhas = STATS.map(([k, rot]) => {
    const iv = Number(f.ivs?.[k]) || 0
    return el('tr', {}, [
      el('th', { scope: 'row', text: rot }),
      el('td', { class: 'pf-n', text: ehNum(s?.stats?.[k]) ? fmt.format(Math.round(s.stats[k])) : '—' }),
      el('td', { class: 'pf-n pf-base', text: ehNum(s?.base?.[k]) ? fmt.format(s.base[k]) : '—' }),
      el('td', { class: 'pf-iv' }, [el('span', { class: 'pf-barra', 'aria-hidden': 'true' }, [el('i', { style: `width:${Math.round((iv / 32) * 100)}%;--c:${corIv(iv)}` })]), el('b', { style: `--c:${corIv(iv)}`, text: String(iv) })]),
      el('td', { class: 'pf-n pf-ref', text: k === 'speed' ? '—' : `+${fmt.format(Number(ref[k]) || 0)}` })
    ])
  })
  const atributos = el('section', { class: 'pf-sec' }, [
    el('header', { class: 'pf-sec-cab' }, [el('h3', { text: 'Atributos' }), el('span', { class: 'pf-sec-extra', text: `IVs ${fmt.format(ivTotal)} de 192` })]),
    el('table', { class: 'pf-tab' }, [
      el('thead', {}, [el('tr', {}, ['Stat', 'Valor', 'Base', 'IV', 'Refino'].map((t, i) => el('th', { scope: 'col', class: i === 1 || i === 2 || i === 4 ? 'pf-n' : null, text: t })))]),
      el('tbody', {}, linhas)
    ])
  ])
  const golpesSec = el('section', { class: 'pf-sec' }, [
    el('header', { class: 'pf-sec-cab' }, [el('h3', { text: 'Golpes' })]),
    golpes.length ? el('ul', { class: 'pf-golpes' }, golpes.map((g) => el('li', { class: `pf-golpe${g.z ? ' z' : ''}` }, [
      el('span', { class: 'pf-tipo', style: `--c:${COR_TIPO[String(g.tipo).toUpperCase()] || '#777'}`, text: nomeTipo(g.tipo) }),
      el('span', { class: 'pf-golpe-nome' }, [el('b', { text: g.nome }), el('small', { text: g.sub })]),
      ehNum(g.pw) ? el('span', { class: 'pf-golpe-pw' }, [el('b', { text: fmt.format(g.pw) }), ehNum(g.cd) ? el('small', { text: `${fmt.format(Math.round(g.cd / 1000))} s` }) : null]) : null
    ]))) : el('p', { class: 'pf-vazio', text: 'Sem golpe calculado para esta espécie.' })
  ])
  const evo = evolucao ? evolucao() : null
  if (evo) lado.append(evo)
  return [lado, el('div', { class: 'pf-main' }, [el('p', { class: 'pf-aba', text: 'Avaliação' }), topo, el('div', { class: 'pf-secs' }, [atributos, golpesSec])])]
}

function tabelaEvolucao(m, pk, spriteDe) {
  const atual = m.especie(pk.speciesId)
  const lista = [atual, ...m.formas(pk.speciesId).filter((f) => Number(f.speciesId) !== Number(pk.speciesId))].filter(Boolean)
  if (lista.length < 2) return null
  const linhas = lista.map((f) => {
    let s = m.simular({ ...pk, speciesId: f.speciesId })
    if (pk.tmElemental && !s?.erro && (s.stats?.atk ?? 0) >= (s.stats?.spAtk ?? 0)) s = m.simular({ ...pk, speciesId: f.speciesId, tmFisico: true })
    return { f, s: s?.erro ? null : s }
  })
  return el('section', { class: 'pf-evo-lista' }, [
    el('h3', { class: 'pf-evo-tit', text: 'Evolução' }),
    el('ul', {}, linhas.map(({ f, s }) => {
      const atualAqui = Number(f.speciesId) === Number(pk.speciesId)
      const fx = ehNum(s?.nota) ? faixaNota(s.nota) : null
      return el('li', { class: atualAqui ? 'atual' : null, title: atualAqui ? 'Forma atual' : `Se evoluir para ${f.nome}` }, [
        el('span', { class: 'pf-evo-sprite' }, [spriteDe({ looktype: pk.shiny ? f.lookShiny || f.looktype : f.looktype, speciesId: f.speciesId, shiny: pk.shiny })]),
        el('span', { class: 'pf-evo-txt' }, [
          el('b', { text: f.nome }),
          el('small', { style: fx ? `color:${fx[2]}` : null, text: ehNum(s?.nota) ? `nota ${fmt2.format(s.nota)}` : 'nota —' })
        ])
      ])
    }))
  ])
}

function corpoSemFicha(p, j, e, alcance, tier, spriteDe, parcial = null) {
  const nv = ehNum(parcial?.nv) && Number(parcial.nv) > 0 ? Number(parcial.nv) : null
  const lado = el('aside', { class: 'pf-lado' }, [
    tier ? el('span', { class: 'pf-tier', style: `--t:${tier.cor}`, title: `Tier ${tier.t} no tier de hoje`, text: tier.t }) : null,
    anel(p, spriteDe),
    el('h2', { class: 'pf-nome', id: 'pf-titulo', text: p.nome || e?.nome }),
    el('p', { class: 'pf-nv' }, [nv ? el('b', { text: `Nv ${fmt.format(nv)}` }) : null, j?.nick ? el('span', { class: 'pf-dono', text: `de ${j.nick}` }) : null]),
    el('p', { class: 'pf-id', text: `#${p.speciesId}${p.shiny ? ' · Shiny' : ''}` }),
    tipos(e?.tipos)
  ])
  const base = e?.base ? el('section', { class: 'pf-sec' }, [
    el('header', { class: 'pf-sec-cab' }, [el('h3', { text: 'Atributos base' })]),
    el('table', { class: 'pf-tab' }, [
      el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', text: 'Stat' }), el('th', { scope: 'col', class: 'pf-n', text: 'Base' })])]),
      el('tbody', {}, STATS.map(([k, rot]) => el('tr', {}, [el('th', { scope: 'row', text: rot }), el('td', { class: 'pf-n', text: ehNum(e.base[k]) ? fmt.format(e.base[k]) : '—' })])))
    ])
  ]) : null
  if (!parcial) {
    return [lado, el('div', { class: 'pf-main' }, [
      el('p', { class: 'pf-aba', text: 'Avaliação' }),
      el('p', { class: 'pf-aviso', text: `Sem ficha: esse pokémon não está no time de PvP atual de ${j.nick}, então nível, IVs e refino não aparecem.` }),
      el('div', { class: 'pf-tiles pf-tiles-2' }, [tileAlcance(alcance), tile(tier ? tier.t : '—', 'Tier', tier ? 'no tier de hoje' : 'fora do tier')]),
      base
    ])]
  }
  const nota = ehNum(parcial.nota) ? Number(parcial.nota) : null
  const fxNota = nota != null ? faixaNota(nota) : null
  const tiles = [
    nota != null ? tile(fmt2.format(nota), 'Nota', fxNota?.[1] || '', { style: fxNota ? `--c:${fxNota[2]}` : null, class: 'pf-nota' }) : null,
    ehNum(parcial.potencia) && Number(parcial.potencia) > 0 ? tile(`P${fmt.format(parcial.potencia)}`, 'Potência') : null,
    ehNum(parcial.qualidade) ? tile(fmt2.format(parcial.qualidade), 'Qualidade') : null
  ].filter(Boolean)
  const extras = (parcial.linhas || []).filter(([, v]) => v != null && v !== '')
  return [lado, el('div', { class: 'pf-main' }, [
    el('p', { class: 'pf-aba', text: 'Avaliação' }),
    el('p', { class: 'pf-aviso', text: parcial.aviso || 'Ficha resumida: o jogo só mostra estes dados deste pokémon. IVs e refino não aparecem.' }),
    tiles.length ? el('div', { class: 'pf-tiles pf-tiles-res' }, tiles) : null,
    extras.length ? el('dl', { class: 'pf-linha' }, extras.map(([r, v]) => el('div', {}, [el('dt', { text: r }), el('dd', { text: String(v) })]))) : null,
    base
  ])]
}

function linkCalc(pk) {
  try { return `${new URL('../calculadora/', import.meta.url).pathname}#k=${codificarCompacto({ hoje: pk, sim: pk })}` } catch { return null }
}

let dlg = null
export async function abrirFicha({ p, j, alcance, tier, criar, spriteDe, icone, parcial = null }) {
  el = criar
  ico = icone || null
  if (!p) return false
  if (!dlg) {
    dlg = el('dialog', { class: 'pf-dlg', 'aria-labelledby': 'pf-titulo' })
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
    document.body.append(dlg)
  }
  const fechar = el('button', { type: 'button', class: 'pf-fechar', 'aria-label': 'Fechar', text: '×' })
  fechar.onclick = () => dlg.close()
  const caixa = el('div', { class: 'pf-caixa' }, [el('div', { class: 'pf-carga' }, [el('b', { text: 'Montando a ficha' })])])
  dlg.replaceChildren(fechar, caixa)
  if (!dlg.open) dlg.showModal()
  try {
    const m = motor || await carregarMotor()
    if (!p.f) {
      caixa.replaceChildren(...corpoSemFicha(p, j, m.especie(p.speciesId), alcance, tier, spriteDe, parcial))
      return true
    }
    const pk = { speciesId: p.speciesId, shiny: !!p.shiny, level: p.f.level, potencia: p.f.potencia, quality: p.f.quality, ivs: p.f.ivs, refino: p.f.refino, tmElemental: p.f.tmElemental, tmFisico: false, tmAoe: !!p.f.tmAoe }
    let s = m.simular(pk)
    let usado = pk
    if (pk.tmElemental && !s?.erro && (s.stats?.atk ?? 0) >= (s.stats?.spAtk ?? 0)) { usado = { ...pk, tmFisico: true }; s = m.simular(usado) }
    const semZ = pk.tmElemental ? m.simular({ ...pk, tmElemental: null, tmFisico: false }) : s
    caixa.replaceChildren(...corpo(p, j, s?.erro ? null : s, alcance, tier, spriteDe, semZ?.erro ? null : semZ, () => tabelaEvolucao(m, pk, spriteDe), linkCalc(usado)))
  } catch {
    caixa.replaceChildren(el('div', { class: 'pf-carga' }, [el('b', { text: 'Não deu para montar a ficha agora.' })]))
  }
  return true
}
