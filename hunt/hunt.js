import * as motor from '../calculadora/motor.js'
import { decodificarCompacto, codificarCompacto } from '../calculadora/link.js'
import { carregarHunt, analisar, BIKES } from './motor-hunt.js'

const NOME_TIPO = { NORMAL: 'Normal', FIRE: 'Fogo', WATER: 'Água', ELECTRIC: 'Elétrico', GRASS: 'Planta', ICE: 'Gelo', FIGHTING: 'Lutador', POISON: 'Veneno', GROUND: 'Terra', FLYING: 'Voador', PSYCHIC: 'Psíquico', BUG: 'Inseto', ROCK: 'Pedra', GHOST: 'Fantasma', DRAGON: 'Dragão', DARK: 'Sombrio', STEEL: 'Aço', FAIRY: 'Fada' }
const COR_TIPO = { NORMAL: '#9a9a6e', FIRE: '#e8742a', WATER: '#4f7fe6', ELECTRIC: '#d9b51c', GRASS: '#5fae38', ICE: '#5ec2be', FIGHTING: '#b8302a', POISON: '#9a3c98', GROUND: '#c9a24c', FLYING: '#8f78e0', PSYCHIC: '#ec4b7d', BUG: '#94a61a', ROCK: '#a8952f', GHOST: '#6a4f8f', DRAGON: '#6a35ea', DARK: '#6a5345', STEEL: '#8c8cae', FAIRY: '#d0739f' }
const TIPOS = Object.keys(NOME_TIPO)
const REGIOES = { kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: 'Unova', kalos: 'Kalos', alola: 'Alola', galar: 'Galar', paldea: 'Paldea', outland: 'Outland', orre: 'Orre' }
const BONUS_PREY = { dano: 'Dano', defesa: 'Defesa', captura: 'Captura', spawn: 'Spawn' }
const ORDENS = [
  { id: 'xp', rot: 'XP', ch: 'xpPokemonH', ic: '<path d="M12 3.5 14.6 9l6 .7-4.5 4.1 1.2 5.9L12 16.8l-5.3 2.9 1.2-5.9L3.4 9.7l6-.7z"/>' },
  { id: 'coins', rot: 'Coins', ch: 'coinsLiqH', ic: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.1 1.7 2.8 2.1 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.3 0-2.4-.6-2.9-1.5M12 6v1.8M12 16.2V18"/>' },
  { id: 'cap', rot: 'Capturas', ch: 'capturasH', ic: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>' },
  { id: 'shiny', rot: 'Shiny', ch: 'shinyH', ic: '<path d="M12 2.5c.9 4.6 2.9 6.6 7.5 7.5-4.6.9-6.6 2.9-7.5 7.5-.9-4.6-2.9-6.6-7.5-7.5 4.6-.9 6.6-2.9 7.5-7.5z"/>' },
  { id: 'ovo', rot: 'Ovo', ch: 'fragOvoH', ic: '<path d="M12 3c3.6 0 6.5 5.4 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.4 8.4 3 12 3z"/><path d="m8.5 13 2 1.5 1.5-2 1.5 2 2-1.5"/>' }
]
const icOrdem = (id) => ORDENS.find((o) => o.id === id)?.ic ?? ''
const CHAVE = 'pokepocket-hunt'
const PASSO_LISTA = 40

const $ = (id) => document.getElementById(id)
const fmtInt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const fmtCurto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumSignificantDigits: 3 })
const fmt1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const fmt2 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const curto = (v) => (Number.isFinite(v) ? (Math.abs(v) < 10000 ? fmtInt.format(v) : fmtCurto.format(v)) : '—')
const pct = (v, casas = 1) => `${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const tempoTxt = (h) => {
  if (!Number.isFinite(h) || h <= 0) return 'nunca'
  if (h < 1) return `${fmtInt.format(Math.max(1, Math.round(h * 60)))} min`
  if (h < 48) return `${fmt1.format(h)} h`
  if (h < 24 * 60) return `${fmt1.format(h / 24)} dias`
  return `${fmtCurto.format(h / 24)} dias`
}

const PADRAO = {
  treinador: '', bike: 'comum', vip: false, pocao: true,
  xpBoost: false, xpBoostPokemon: false, lootBoost: false, sacrificio: false, boostGuild: false, guildPct: '', eventoPct: '', twitch: false, kick: false, atrasados: false, atrasadosAlvo: '',
  bola: null, captureBoost: false, shinyLure: false, twitchCaptura: false, kickCaptura: false, minhaHunt: '',
  podio: 0, tipoDoDia: '', escudo: false, prey: [{ pk: null, bonus: 'dano', est: 1 }, { pk: null, bonus: 'dano', est: 1 }], bestiario: {},
  ordem: 'xp', soLiberadas: true, semMortes: false, regiao: ''
}
const st = { c: null, pk: null, op: { ...PADRAO }, r: null, mostrar: PASSO_LISTA, aberto: null, especiesHunt: [], equipe: [] }
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {}
  Object.assign(st.op, salvo.op || {})
  if (salvo.pk?.speciesId) st.pk = salvo.pk
  if (Array.isArray(salvo.equipe)) st.equipe = salvo.equipe.filter((p) => p?.speciesId).slice(0, 6)
} catch {}
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify({ op: st.op, pk: st.pk, equipe: st.equipe })) } catch {}
  if (st.pk) try { history.replaceState(null, '', `${location.pathname}${location.search}#k=${codificarCompacto({ hoje: st.pk, sim: st.pk })}`) } catch {}
}

function el(tag, attrs = {}, filhos = []) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'text') e.textContent = v
    else if (k === 'html') e.innerHTML = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of [].concat(filhos)) if (f != null) e.append(f)
  return e
}

function spriteImg(speciesId, tam = 40, shiny = false) {
  let lt = null
  try {
    const e = motor.especie(speciesId)
    lt = shiny && e?.lookShiny != null ? e.lookShiny : e?.looktype
  } catch {}
  const caixa = el('span', { class: 'hn-sprite', style: `width:${tam}px;height:${tam}px`, 'aria-hidden': 'true' })
  if (lt != null) {
    const img = el('img', { src: `../calculadora/jogo/sprites-png/${lt}.png`, alt: '', loading: tam >= 60 ? 'eager' : 'lazy', decoding: 'async' })
    img.addEventListener('error', () => { img.remove(); caixa.classList.add('sem') }, { once: true })
    caixa.append(img)
  } else caixa.classList.add('sem')
  return caixa
}

const tipoChip = (t) => el('span', { class: 'tipo', style: `--c:${COR_TIPO[t] || '#777'}`, text: NOME_TIPO[t] || t })

function mudar(chave, valor) {
  st.op[chave] = valor
  salvar()
  agendar()
}

function chipToggle(chave, rotulo, dica) {
  const b = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!st.op[chave]), title: dica || null }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: rotulo })])
  b.addEventListener('click', () => {
    const v = !st.op[chave]
    b.setAttribute('aria-pressed', String(v))
    mudar(chave, v)
    resumos()
    if (chave === 'atrasados') montarBonus()
    if (chave === 'escudo') montarCombate()
  })
  return b
}

function campoNum(chave, rotulo, { ph = '', sufixo = '', min = 0, max = 1e9, largo = false } = {}) {
  const inp = el('input', { class: 'campo', type: 'text', inputmode: 'numeric', autocomplete: 'off', value: st.op[chave] ?? '', placeholder: ph, 'aria-label': rotulo })
  inp.addEventListener('input', () => {
    const n = Number(String(inp.value).replace(/\./g, '').replace(',', '.'))
    mudar(chave, inp.value.trim() === '' ? '' : Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : '')
    resumos()
  })
  return el('label', { class: `hn-campo${largo ? ' largo' : ''}` }, [el('span', { text: rotulo }), el('span', { class: 'hn-campo-in' }, [inp, sufixo ? el('small', { text: sufixo }) : null])])
}

function seletor(chave, rotulo, opcoes, { largo = false, num = false } = {}) {
  const s = el('select', { class: 'campo', 'aria-label': rotulo }, opcoes.map(([v, t]) => el('option', { value: v, text: t })))
  s.value = String(st.op[chave] ?? '')
  s.addEventListener('change', () => { mudar(chave, num ? Number(s.value) : s.value); resumos() })
  return el('label', { class: `hn-campo${largo ? ' largo' : ''}` }, [el('span', { text: rotulo }), s])
}

function grupo(titulo, filhos) {
  return el('div', { class: 'hn-grupo' }, [titulo ? el('span', { class: 'hn-grupo-rot', text: titulo }) : null, el('div', { class: 'hn-grupo-itens' }, filhos)])
}

function montarConta() {
  $('op-conta').replaceChildren(
    el('div', { class: 'hn-linha2' }, [
      campoNum('treinador', 'Nível do treinador', { ph: 'ex.: 1.500', max: 1e6 }),
      seletor('bike', 'Bike', BIKES.map((b) => [b.id, b.rotulo]))
    ]),
    grupo(null, [chipToggle('vip', 'VIP', 'XP ×1,5 para pokémon e treinador'), chipToggle('pocao', 'Auto-poção', 'Só morre quem leva mais que a vida inteira num golpe')])
  )
}

function montarBonus() {
  $('op-bonus').replaceChildren(...[
    grupo('XP', [chipToggle('xpBoost', 'XP Boost', 'Loja: XP do treinador ×1,5'), chipToggle('xpBoostPokemon', 'XP Pokémon', 'Loja: XP do pokémon ×1,5'), chipToggle('twitch', 'Twitch', 'Hora de bônus resgatada no canal: +15%'), chipToggle('kick', 'Kick', 'Hora de bônus resgatada no canal: +15%')]),
    grupo('Guild e outros', [chipToggle('boostGuild', 'Boost da Guild', 'XP +10% para todos da guild'), chipToggle('sacrificio', 'Sacrifício', 'XP +20% depois do Sacrifício')]),
    el('div', { class: 'hn-linha2' }, [campoNum('guildPct', 'Ranking da guild', { ph: '0', sufixo: '%', max: 100 }), campoNum('eventoPct', 'Evento de XP', { ph: '0', sufixo: '%', max: 1000 })]),
    grupo('Coins e drops', [chipToggle('lootBoost', 'Loot Boost', 'Loja: ×1,4 no bônus de loot em coins e na chance de drops')]),
    grupo('Boost dos Atrasados', [chipToggle('atrasados', 'Ativo hoje', 'XP ×10 até o nível-alvo do dia')]),
    st.op.atrasados ? campoNum('atrasadosAlvo', 'Nível-alvo do boost (o do jogo hoje)', { ph: 'obrigatório', max: 1e6, largo: true }) : null
  ].filter(Boolean))
}

function montarCaptura() {
  const bolas = st.c?.consts?.bolas ?? []
  if (st.op.bola == null || (Number(st.op.bola) !== 0 && !bolas.some((b) => b.id === Number(st.op.bola)))) st.op.bola = bolas.find((b) => b.compravel && b.priceGold > 0)?.id ?? bolas[0]?.id ?? null
  const opcoes = [['0', 'Não jogo bola'], ...bolas.map((b) => [String(b.id), `${b.nome}${b.priceGold > 0 ? ` · ${curto(b.priceGold)} coins` : ''}`])]
  $('op-captura').replaceChildren(
    seletor('bola', 'Bola', opcoes, { largo: true, num: true }),
    grupo(null, [chipToggle('captureBoost', 'Capture Boost', 'Loja: captura ×2'), chipToggle('shinyLure', 'Shiny Lure', 'Shiny Secret Lure da Loja: shiny ×2')]),
    grupo('Live (captura e shiny +15%)', [chipToggle('twitchCaptura', 'Twitch'), chipToggle('kickCaptura', 'Kick')])
  )
}

function opcaoEspecie(i) {
  const c = st.op.prey[i] || { pk: null, bonus: 'dano', est: 1 }
  const lista = st.especiesHunt
  const s = el('select', { class: 'campo', 'aria-label': `Espécie da cartela ${i + 1}` }, [el('option', { value: '', text: 'Sem cartela' }), ...lista.map((e) => el('option', { value: String(e.id), text: e.nome }))])
  s.value = c.pk ? String(c.pk) : ''
  const b = el('select', { class: 'campo', 'aria-label': `Bônus da cartela ${i + 1}` }, Object.entries(BONUS_PREY).map(([v, t]) => el('option', { value: v, text: t })))
  b.value = c.bonus
  const e = el('select', { class: 'campo hn-est', 'aria-label': `Estrelas da cartela ${i + 1}` }, [1, 2, 3, 4, 5].map((n) => el('option', { value: String(n), text: `${n}★` })))
  e.value = String(c.est)
  const salvarCartela = () => {
    const prey = [...st.op.prey]
    prey[i] = { pk: Number(s.value) || null, bonus: b.value, est: Number(e.value) || 1 }
    mudar('prey', prey)
    resumos()
  }
  for (const x of [s, b, e]) x.addEventListener('change', salvarCartela)
  return el('div', { class: 'hn-prey' }, [el('span', { class: 'hn-prey-n', text: String(i + 1) }), s, b, e])
}

function montarCombate() {
  const tipos = [['', 'Nenhum'], ...TIPOS.map((t) => [t, NOME_TIPO[t]])]
  const best = el('div', { class: 'hn-best' }, TIPOS.map((t) => {
    const inp = el('input', { class: 'campo', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: st.op.bestiario?.[t] ? String(st.op.bestiario[t]).replace('.', ',') : '', placeholder: '0', 'aria-label': `Bestiário ${NOME_TIPO[t]} em %` })
    inp.addEventListener('input', () => {
      const n = Number(String(inp.value).replace(',', '.'))
      const b = { ...(st.op.bestiario || {}) }
      if (Number.isFinite(n) && n > 0) b[t] = Math.min(100, n)
      else delete b[t]
      mudar('bestiario', b)
      resumos()
    })
    return el('label', { class: 'hn-best-tipo', style: `--c:${COR_TIPO[t]}` }, [el('span', { text: NOME_TIPO[t] }), inp])
  }))
  $('op-combate').replaceChildren(
    seletor('podio', 'Pódio no ginásio do seu tipo', [['0', 'Nenhum'], ['1', '1º lugar · +25% de dano'], ['2', '2º lugar · +10%'], ['3', '3º lugar · +5%']], { largo: true, num: true }),
    el('div', { class: 'hn-linha2' }, [seletor('tipoDoDia', 'Tipo do dia', tipos), el('div', { class: 'hn-campo hn-campo-tog' }, [el('span', { text: 'Shield do Novato' }), chipToggle('escudo', st.op.escudo ? 'Ativo' : 'Desligado', 'Selvagem do tipo do dia apanha e bate como num dia comum')])]),
    el('span', { class: 'hn-grupo-rot', text: 'Prey (cartelas completas)' }),
    opcaoEspecie(0), opcaoEspecie(1),
    el('span', { class: 'hn-grupo-rot', text: 'Bestiário: bônus de dano por tipo (%)' }),
    best
  )
}

function resumos() {
  const c = st.c
  if (!c) return
  const opAn = opcoesAnalise()
  const b = window.__bonusUltimo
  const itens = b?.itens?.map((i) => i.nome) ?? []
  $('bonus-resumo').textContent = b ? `XP ×${fmt2.format(b.pokemon)}${b.lootPct ? ` · loot +${fmtInt.format(b.lootPct)}%` : ''}` : itens.length ? `${itens.length} ativos` : 'nenhum'
  const bola = (c.consts.bolas ?? []).find((x) => x.id === st.op.bola)
  $('captura-resumo').textContent = bola ? bola.nome : 'sem bola'
  const nPrey = opAn.prey.length
  const nBest = Object.keys(st.op.bestiario || {}).length
  $('combate-resumo').textContent = [st.op.podio ? `pódio ${st.op.podio}º` : null, st.op.tipoDoDia ? NOME_TIPO[st.op.tipoDoDia] : null, nPrey ? `${nPrey} prey` : null, nBest ? `${nBest} tipos` : null].filter(Boolean).join(' · ') || 'nada'
}

function treinadorEfetivo() {
  const t = Number(st.op.treinador) || 0
  if (t > 0) return { nivel: t, suposto: false }
  const minimo = st.pk ? Math.max(1, Number(st.pk.level) - (st.c?.mod?.obediencia?.FOLGA_NIVEL_POKEMON ?? 5)) : null
  return { nivel: minimo, suposto: true }
}

function opcoesAnalise() {
  const o = st.op
  const prey = (o.prey || []).filter((p) => p?.pk).map((p, i) => ({ cartela: i, pk: Number(p.pk), bonus: p.bonus, est: Number(p.est), valor: st.c?.mod?.prey?.valorDoPrey?.(p.bonus, Number(p.est)) ?? 0 }))
  const bestiario = Object.fromEntries(Object.entries(o.bestiario || {}).map(([t, v]) => [t, Math.round(Number(v) * 100)]))
  const bola = (st.c?.consts?.bolas ?? []).find((b) => b.id === Number(o.bola)) ?? null
  return {
    treinador: treinadorEfetivo().nivel, bikeVel: BIKES.find((b) => b.id === o.bike)?.vel ?? 1, vip: o.vip, pocao: o.pocao,
    xpBoost: o.xpBoost, xpBoostPokemon: o.xpBoostPokemon, lootBoost: o.lootBoost, boostGuild: o.boostGuild, guildPct: Number(o.guildPct) || 0, eventoPct: Number(o.eventoPct) || 0,
    twitch: o.twitch, kick: o.kick, sacrificio: o.sacrificio, atrasados: o.atrasados && Number(o.atrasadosAlvo) > 0, atrasadosAlvo: Number(o.atrasadosAlvo) || 0,
    bola, captureBoost: o.captureBoost, shinyLure: o.shinyLure, twitchCaptura: o.twitchCaptura, kickCaptura: o.kickCaptura,
    podio: Number(o.podio) || 0, tipoDoDia: o.tipoDoDia || null, escudo: o.escudo, prey, bestiario: Object.keys(bestiario).length ? bestiario : null
  }
}

function status(txt, tipo = '') {
  const p = $('pk-status')
  p.textContent = txt
  p.className = `status${tipo ? ` ${tipo}` : ''}`
}

function definirPk(pk, origem) {
  const esp = motor.especie(pk.speciesId)
  if (!esp) return status('Não achei essa espécie no catálogo do jogo.', 'erro')
  const ivs = pk.ivs && Object.keys(pk.ivs).length >= 6 ? pk.ivs : null
  st.pk = {
    speciesId: Number(pk.speciesId), level: Math.max(1, Number(pk.level) || 100), potencia: Number(pk.potencia) || 1, quality: Number(pk.quality) || 1, shiny: !!pk.shiny,
    ivs: ivs || { hp: 16, atk: 16, def: 16, spAtk: 16, spDef: 16, speed: 16 }, refino: pk.refino || {}, tmElemental: pk.tmElemental || null, tmFisico: !!pk.tmFisico, tmAoe: !!pk.tmAoe, desmoralizado: !!pk.desmoralizado,
    origem, ivsSupostos: !ivs, em: Date.now()
  }
  guardarNaEquipe(st.pk)
  st.r = null
  salvar()
  mostrarPk()
  agendar(0)
}

const assinatura = (p) => JSON.stringify([p.speciesId, p.potencia, p.quality, p.shiny, p.ivs])
function guardarNaEquipe(pk) {
  const k = assinatura(pk)
  st.equipe = [pk, ...st.equipe.filter((p) => assinatura(p) !== k)].slice(0, 6)
}

function mostrarEquipe() {
  const box = $('pk-equipe')
  const outros = st.equipe.filter((p) => !st.pk || assinatura(p) !== assinatura(st.pk))
  box.hidden = !outros.length
  if (!outros.length) return box.replaceChildren()
  box.replaceChildren(el('span', { class: 'hn-grupo-rot', text: 'Seus outros pokémon' }), el('div', { class: 'hn-equipe-lista' }, outros.map((p) => {
    const e = motor.especie(p.speciesId)
    const dias = p.em ? Math.floor((Date.now() - p.em) / 86400000) : null
    const b = el('button', { type: 'button', class: 'hn-eq', title: `${e?.nome ?? ''} Nv ${fmtInt.format(p.level)}${dias != null ? ` · colado ${dias ? `há ${dias} d` : 'hoje'}` : ''}` }, [spriteImg(p.speciesId, 30, p.shiny), el('span', {}, [el('b', { text: e?.nome ?? '?' }), el('small', { text: `Nv ${fmtInt.format(p.level)}` })])])
    b.addEventListener('click', () => { st.pk = { ...p }; guardarNaEquipe(st.pk); st.r = null; salvar(); mostrarPk(); agendar(0) })
    const x = el('button', { type: 'button', class: 'hn-eq-x', 'aria-label': `Tirar ${e?.nome ?? 'pokémon'} da lista`, text: '×' })
    x.addEventListener('click', () => { st.equipe = st.equipe.filter((q) => assinatura(q) !== assinatura(p)); salvar(); mostrarEquipe() })
    return el('span', { class: 'hn-eq-item' }, [b, x])
  })))
}

function passo(valor, aoMudar, { min = 1, max = 1e6, rot }) {
  const inp = el('input', { class: 'campo', type: 'text', inputmode: 'numeric', value: fmtInt.format(valor), 'aria-label': rot })
  const aplicar = (v) => {
    const n = Math.min(max, Math.max(min, Math.round(v)))
    inp.value = fmtInt.format(n)
    aoMudar(n)
  }
  inp.addEventListener('change', () => aplicar(Number(inp.value.replace(/\D/g, '')) || min))
  const menos = el('button', { type: 'button', class: 'hn-passo-bt', 'aria-label': `Diminuir ${rot}`, text: '−', onclick: () => aplicar((Number(inp.value.replace(/\D/g, '')) || min) - 1) })
  const mais = el('button', { type: 'button', class: 'hn-passo-bt', 'aria-label': `Aumentar ${rot}`, text: '+', onclick: () => aplicar((Number(inp.value.replace(/\D/g, '')) || min) + 1) })
  return el('span', { class: 'hn-passo' }, [menos, inp, mais])
}

function mostrarPk() {
  const pk = st.pk
  const box = $('pk-id')
  mostrarEquipe()
  if (!pk) {
    box.hidden = true
    $('pk-entrada').hidden = false
    $('pk-trocar').hidden = true
    return
  }
  const e = motor.especie(pk.speciesId)
  const tipos = (e?.tipos || []).map((t) => String(t).toUpperCase())
  const sim = motor.simular(pk)
  const nomes = { hp: 'HP', atk: 'ATK', def: 'DEF', spAtk: 'SP.ATK', spDef: 'SP.DEF', speed: 'SPD' }
  const stats = sim?.stats ? el('div', { class: 'hn-stats' }, Object.entries(nomes).map(([k, n]) => el('span', {}, [el('small', { text: n }), el('b', { text: curto(sim.stats[k]) })]))) : null
  const zSel = el('select', { class: 'campo', 'aria-label': 'Z-Move' }, [el('option', { value: '', text: 'Sem Z-Move' }), ...tipos.map((t) => el('option', { value: t, text: `Z-Move ${NOME_TIPO[t]}` }))])
  zSel.value = pk.tmElemental && tipos.includes(pk.tmElemental) ? pk.tmElemental : ''
  zSel.addEventListener('change', () => { st.pk.tmElemental = zSel.value || null; salvar(); mostrarPk(); agendar(0) })
  const cat = el('select', { class: 'campo', 'aria-label': 'Categoria do Z-Move', disabled: !pk.tmElemental }, [el('option', { value: '0', text: 'Especial' }), el('option', { value: '1', text: 'Físico' })])
  cat.value = pk.tmFisico ? '1' : '0'
  cat.addEventListener('change', () => { st.pk.tmFisico = cat.value === '1'; salvar(); agendar(0) })
  const aoe = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!pk.tmAoe), title: 'Disco de AoE: todo golpe acerta a área 11×11 em volta do herói' }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: 'TM AoE' })])
  aoe.addEventListener('click', () => { st.pk.tmAoe = !st.pk.tmAoe; aoe.setAttribute('aria-pressed', String(st.pk.tmAoe)); salvar(); agendar(0) })
  const desm = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!pk.desmoralizado), title: 'Passou pelo Leilão dos Banidos: 10% menos dano' }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: 'Desmoralizado' })])
  desm.addEventListener('click', () => { st.pk.desmoralizado = !st.pk.desmoralizado; desm.setAttribute('aria-pressed', String(st.pk.desmoralizado)); salvar(); agendar(0) })
  const pot = ['', 'P1', 'P2', 'P3', 'P4', 'P5'][pk.potencia] || `P${pk.potencia}`
  box.replaceChildren(
    el('div', { class: 'hn-id-topo' }, [
      spriteImg(pk.speciesId, 64, pk.shiny),
      el('div', { class: 'hn-id-txt' }, [
        el('b', { text: `${pk.shiny ? 'Shiny ' : ''}${e?.nome ?? '?'}` }),
        el('span', { class: 'tipos' }, tipos.map(tipoChip)),
        el('small', { text: `${pot} · qualidade ${fmt2.format(pk.quality)}${pk.ivsSupostos ? ' · IVs supostos (16)' : ''}` })
      ])
    ]),
    el('label', { class: 'hn-campo' }, [el('span', { text: 'Nível do pokémon' }), passo(pk.level, (n) => { st.pk.level = n; guardarNaEquipe(st.pk); salvar(); mostrarPkStats(); agendar() }, { rot: 'nível do pokémon', max: 200000 })]),
    el('details', { class: 'hn-ajustar', open: !matchMedia('(max-width: 720px)').matches }, [
      el('summary', { html: `<span>Ajustes</span><small>${esc([pk.tmElemental ? `Z-Move ${NOME_TIPO[pk.tmElemental] ?? pk.tmElemental}` : 'sem Z-Move', pk.tmAoe ? 'com AoE' : 'sem AoE'].join(' · '))}</small>${svg('<path d="m6 9 6 6 6-6"/>', 2.6)}` }),
      el('div', { class: 'hn-id-ajustes' }, [
        el('div', { class: 'hn-linha2' }, [el('label', { class: 'hn-campo' }, [el('span', { text: 'Z-Move' }), zSel]), el('label', { class: 'hn-campo' }, [el('span', { text: 'Categoria' }), cat])]),
        el('div', { class: 'hn-grupo-itens' }, [aoe, desm]),
        stats
      ])
    ])
  )
  box.hidden = false
  $('pk-entrada').hidden = true
  $('pk-trocar').hidden = false
}

function mostrarPkStats() {
  const sim = motor.simular(st.pk)
  const box = $('pk-id').querySelector('.hn-stats')
  if (!box || !sim?.stats) return
  const ks = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'speed']
  box.querySelectorAll('b').forEach((b, i) => { b.textContent = curto(sim.stats[ks[i]]) })
}

async function lerTexto(t) {
  t = String(t || '').trim()
  if (!t) return false
  const partes = t.split(/(?=^#\s[^#])/m).filter((x) => /^\s*[-*•]\s*\**(Esp[eé]cie|Species)/mi.test(x))
  if (partes.length > 1) {
    const lidos = []
    for (const parte of partes.reverse()) if (await lerTexto(parte)) lidos.push(st.pk)
    if (lidos.length) status(`${lidos.length} pokémon lidos. Troque entre eles em Seus outros pokémon.`, 'ok')
    return lidos.length > 0
  }
  const k = /#?k=([A-Za-z0-9_-]+)/.exec(t)
  if (k) {
    try {
      const d = decodificarCompacto(k[1])
      if (d?.hoje?.speciesId) { definirPk(d.hoje, 'link'); status('Pokémon do link da Calculadora.', 'ok'); return true }
    } catch {}
  }
  let f = null
  try { f = motor.lerFicha(t) } catch {}
  if (!f) { status('Não reconheci esse texto. No jogo, abra a ficha e use Copiar p/ ChatGPT.', 'erro'); return false }
  let sid = Number(f.speciesId) || null
  if (!sid && f.nome) sid = Number(motor.buscarEspecies(f.nome, 1)?.[0]?.speciesId) || null
  if (!sid) { status(`Não achei a espécie${f.nome ? ` "${f.nome}"` : ''}.`, 'erro'); return false }
  definirPk({ ...f, speciesId: sid }, 'ficha')
  const faltam = !f.ivs || Object.keys(f.ivs).length < 6
  status(faltam ? 'Lido, mas a ficha não trouxe os IVs: usei 16 em todos.' : `Lido: Nv ${fmtInt.format(st.pk.level)}${f.tmElemental ? ' com Z-Move' : ''}${f.tmAoe ? ' e AoE' : ''}.`, faltam ? 'aviso' : 'ok')
  $('pk-ficha').value = ''
  return true
}

let leitorMod = null
async function lerImagem(arquivo) {
  $('leitura').hidden = false
  $('leitura-barra').style.width = '8%'
  try {
    leitorMod ??= import('../calculadora/leitor.js')
    const m = await leitorMod
    const r = await m.lerPrint(arquivo, { buscarEspecies: motor.buscarEspecies, aoProgresso: (f) => { $('leitura-barra').style.width = `${Math.max(8, Math.min(100, (Number(f) || 0) * 100))}%` } })
    const f = r?.ficha
    if (!f?.speciesId || !motor.especie(f.speciesId)) throw new Error('espécie')
    definirPk(f, 'print')
    status(r.avisos?.length ? `Lido do print (${r.avisos.join('; ')}). Confira o nível.` : 'Lido do print. Confira o nível.', 'aviso')
  } catch {
    status('Não consegui ler esse print. Cole a ficha (Copiar p/ ChatGPT) ou tente outro print.', 'erro')
  } finally {
    $('leitura').hidden = true
  }
}

function buscarEspecie() {
  const q = $('pk-busca').value
  const ul = $('pk-resultados')
  const r = q.trim() ? motor.buscarEspecies(q, 8) : []
  ul.replaceChildren(...r.map((x) => el('li', {}, [el('button', { type: 'button', onclick: () => { ul.hidden = true; $('pk-busca').value = ''; definirPk({ speciesId: x.speciesId, level: Number(st.op.treinador) || 100 }, 'busca'); status('Sem ficha: IVs 16, qualidade 1 e P1. Cole a ficha para o número real.', 'aviso') } }, [spriteImg(x.speciesId, 28), el('span', { text: x.nome })])])))
  ul.hidden = !r.length
}

let timer = 0
function agendar(ms = 120) {
  if (st.pk && !st.r && st.c) {
    $('vazio').hidden = true
    $('lista').replaceChildren(el('p', { class: 'hn-nada', text: `Calculando ${fmtInt.format(st.c.hunts.length)} hunts…` }))
  }
  clearTimeout(timer)
  timer = setTimeout(recalcular, ms)
}

function recalcular() {
  if (!st.c || !st.pk) return render()
  if (!st.r) return void requestAnimationFrame(() => setTimeout(calcularAgora, 0))
  calcularAgora()
}

function calcularAgora() {
  try {
    st.r = analisar(st.pk, st.c, opcoesAnalise())
    window.__bonusUltimo = st.r.bonus
  } catch (err) {
    st.r = { erro: err?.message || String(err) }
  }
  resumos()
  render()
}

const LIMITE_MORTES_H = 0.05
const perigosa = (l) => !!l.umHit || l.mortesH > LIMITE_MORTES_H

function filtradas() {
  const r = st.r
  if (!r?.linhas) return []
  const o = st.op
  const q = $('busca-hunt').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const ord = ORDENS.find((x) => x.id === o.ordem) ?? ORDENS[0]
  return r.linhas.filter((l) => {
    if (o.soLiberadas && !l.liberada) return false
    if (o.semMortes && (l.inviavel || perigosa(l))) return false
    if (o.regiao && l.regiao !== o.regiao) return false
    if (q && !`${l.nome} ${l.slug} ${l.especies.map((e) => e.nome).join(' ')}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)) return false
    return true
  }).sort((a, b) => (a.inviavel - b.inviavel) || (!!a.umHit - !!b.umHit) || ((b[ord.ch] || 0) - (a[ord.ch] || 0)) || ((b.xpPokemonH || 0) - (a.xpPokemonH || 0)))
}

const ORIGEM = {
  medido: ['Medido', 'Ritmo do mapa medido pelas nossas contas'],
  simulador: ['Simulado', 'Mapa sem medida nossa: simulador do jogo, calibrado nas medidas'],
  'simulador-tipo': ['Simulado', 'O jogo trocou o mapa: faixa dos mapas do mesmo tipo'],
  estimado: ['Estimado', 'Mapa sem medida nem simulação: mediana dos mapas']
}

function selo(l) {
  const [t, d] = ORIGEM[l.origem] ?? ORIGEM.estimado
  return el('span', { class: `hn-selo ${l.origem}`, title: d + (l.horasMedidas ? ` (${fmt1.format(l.horasMedidas)} h medidas)` : '') }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: t })])
}

function numero(rot, valor, sub, classe = '', rotCurto = rot) {
  return el('div', { class: `hn-num ${classe}`, title: sub ? `${rot}: ${valor} (${sub})` : null }, [el('small', {}, [el('span', { class: 'l', text: rot }), el('span', { class: 'c', text: rotCurto })]), el('b', { text: valor }), sub ? el('i', { text: sub }) : null])
}

const faixaTxt = (f) => (f && Number.isFinite(f[0]) && Number.isFinite(f[1]) ? `${curto(f[0])}–${curto(f[1])}` : null)
const tempoCurto = (h) => (!Number.isFinite(h) || h <= 0 ? '—' : h < 48 ? `${fmt1.format(h)} h` : h < 24 * 365 ? `${fmtInt.format(h / 24)} d` : `${fmt1.format(h / 24 / 365)} anos`)
const shinyTxt = (l) => (l.shinyH > 0 ? `1 a cada ${tempoTxt(1 / l.shinyH)}` : '—')
const shinyCurto = (l) => (l.shinyH > 0 ? tempoCurto(1 / l.shinyH) : '—')

function detalhe(l) {
  const r = st.r
  const ovos = l.fragOvoH > 0 ? (l.fragOvoH * 24) / (st.c.mod.ovo.CUSTO_FRAGMENTOS_OVO_SHINY || 10) : 0
  const blocos = [
    el('div', { class: 'hn-det-bloco' }, [
      el('h4', { html: `${svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>')}<span>Ritmo</span>` }),
      el('p', { html: `<b>${fmt2.format(l.porAbate)} s</b> por abate: ${fmt2.format(l.ttk)} s de luta e ${fmt2.format(l.morto)} s andando.` }),
      el('p', { text: `${fmt1.format(l.aoe ? l.ataquesKill / (st.c.ritmo.calibracao?.aoe?.alvos ?? 2.3) : l.ataquesKill)} ${l.ataquesKill >= 1.95 ? 'golpes' : 'golpe'} por abate${l.melhorGolpe ? ` · principal: ${l.melhorGolpe.nome}` : ''} · efetividade ${fmt2.format(l.efetividade)}×` }),
      el('p', { class: 'hn-det-sub', text: `Abates/h ${faixaTxt(l.kphFaixa) ?? ''}${l.aoe ? ` · AoE: ${fmt1.format(st.c.ritmo.calibracao?.aoe?.alvos ?? 2)} selvagens por golpe` : ''}` })
    ]),
    el('div', { class: 'hn-det-bloco' }, [
      el('h4', { html: `${svg('<path d="M12 21s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 8.1a4.3 4.3 0 0 1 7.5 2.7C19.5 16.4 12 21 12 21z"/><path d="M8.5 12.5h2l1-2 1.5 4 1-2h1.5"/>')}<span>Risco</span>` }),
      el('p', { html: l.umHit ? '<b class="ruim">Morre de um golpe</b>: o pior golpe do selvagem passa da sua vida.' : l.mortesH > 0.05 ? `<b class="ruim">${fmt1.format(l.mortesH)} mortes/h</b>, perdendo ${pct(1 - l.uptime, 0)} do tempo.` : '<b class="bom">Sem mortes</b> esperadas.' }),
      el('p', { text: `Pior golpe do selvagem: ${pct(Math.min(9.99, l.hitPct), 0)} da sua vida${l.atacantes >= 1.2 ? ` · até ${fmt1.format(l.atacantes)} batendo juntos` : ''}` })
    ]),
    el('div', { class: 'hn-det-bloco' }, [
      el('h4', { html: `${svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>')}<span>Captura</span>` }),
      el('p', { html: l.capturasH > 0 ? `<b>${pct(l.capturaChance, 2)}</b> por bola · ${fmt1.format(l.capturasH)} capturas/h` : 'Sem bola.' }),
      el('p', { html: `Shiny: <b>${shinyTxt(l)}</b>${l.shinyH > 0 ? ` (metade das vezes em ${tempoTxt(Math.LN2 / l.shinyH)})` : ''}` }),
      el('p', { class: 'hn-det-sub', text: l.custoBolasH > 0 ? `Bolas: ${curto(l.bolasH)}/h custando ${curto(l.custoBolasH)} coins/h` : 'Sem custo de bolas.' })
    ]),
    el('div', { class: 'hn-det-bloco' }, [
      el('h4', { html: `${svg('<path d="M3.5 8.5 12 4l8.5 4.5v7L12 20l-8.5-4.5z"/><path d="M3.5 8.5 12 13l8.5-4.5M12 13v7"/>')}<span>Drops por hora</span>` }),
      el('p', { html: l.fragOvoH > 0 ? `Fragmento de ovo: <b>${fmt2.format(l.fragOvoH)}</b>/h · ${fmt2.format(ovos)} ovo/dia` : 'Fragmento de ovo: só de Unova em diante (hunt 5.000+).' }),
      l.fragBikeH > 0 ? el('p', { text: `Fragmento de bike: ${fmt2.format(l.fragBikeH)}/h` }) : null,
      el('p', { text: l.pedrasH.length ? l.pedrasH.map((p) => `${p.nome}: ${p.h >= 10 ? curto(p.h) : fmt1.format(p.h)}/h`).join(' · ') : 'Sem pedras nesta hunt.' })
    ]),
    blocoNivel(l),
    el('div', { class: 'hn-det-bloco meio' }, [
      el('h4', { html: `${svg('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>')}<span>De onde vem o número</span>` }),
      el('p', { text: `${(ORIGEM[l.origem] ?? ORIGEM.estimado)[1]}${l.horasMedidas ? `: ${fmt1.format(l.horasMedidas)} h de hunt medidas` : ''}. Bike, bônus, Prey e Bestiário entram por cima.` }),
      l.notas.length ? el('p', { class: 'hn-det-sub', text: l.notas.join(' · ') }) : null,
      el('p', { class: 'hn-det-sub', text: `Espécies: ${l.especies.map((e) => `${e.nome} ${pct(e.w, 0)}`).join(', ')}` })
    ])
  ]
  const minha = st.op.minhaHunt === l.slug
  const bt = el('button', { type: 'button', class: `botao pequeno vazado hn-minha${minha ? ' ativa' : ''}`, html: `${svg('<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>')}<span>${minha ? 'Esta é a sua hunt' : 'É a minha hunt atual'}</span>` })
  bt.addEventListener('click', () => { st.op.minhaHunt = minha ? '' : l.slug; salvar(); render() })
  blocos[blocos.length - 1].append(bt)
  return el('div', { class: 'hn-det' }, blocos)
}

function blocoNivel(l) {
  const tr = treinadorEfetivo()
  const xpDe = st.c.mod.atrasados.xpTotalDoNivel
  const nv = Math.floor(tr.nivel || 0)
  const filhos = [el('h4', { html: `${svg('<path d="M2.5 20.5 9 9.5l3.6 5.6 2.4-3.4 6.5 8.8z"/><path d="M15 11.7V3.5l4.5 1.8L15 7.1"/>')}<span>Nível da conta nesta hunt</span>` })]
  if (nv >= 1 && l.xpTreinadorH > 0) {
    const marcos = [...new Set([Math.ceil((nv + 1) / 100) * 100, Math.ceil((nv + 1) / 1000) * 1000])].filter((m) => m > nv)
    for (const m of marcos) filhos.push(el('p', { html: `Até o Nv ${fmtInt.format(m)}: <b>${tempoTxt((xpDe(m) - xpDe(nv)) / l.xpTreinadorH)}</b>` }))
    filhos.push(el('p', { class: 'hn-det-sub', text: `Do Nv ${fmtInt.format(nv)}${tr.suposto ? ' (suposto)' : ''} com ${curto(l.xpTreinadorH)} XP/h, sem contar o que já tem no nível.` }))
  }
  const q = new URLSearchParams({ xph: String(Math.round(l.xpTreinadorH)), hunt: l.nome })
  if (nv >= 1) q.set('nivel', String(nv))
  filhos.push(el('a', { class: 'botao pequeno vazado hn-ir-nivel', href: `../nivel/#${q}`, 'data-goatcounter-click': 'hunt-ir-nivel', 'data-goatcounter-title': 'hunt-ir-nivel', html: `${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.4)}<span>Calcular no Nível</span>` }))
  return el('div', { class: 'hn-det-bloco meio' }, filhos)
}

const COLUNAS = [
  { id: 'xp', rot: 'XP/h', classe: 'xp' },
  { id: 'coins', rot: 'Coins líq./h', classe: 'coins' },
  { id: null, rot: 'Abates/h', classe: 'kph' },
  { id: 'cap', rot: 'Capturas/h', classe: 'cap' },
  { id: 'shiny', rot: '1 shiny a cada', classe: 'shiny' }
]

function cabecalho() {
  const ord = st.op.ordem
  return el('div', { class: 'hn-cab', 'aria-hidden': 'true' }, [
    el('span', { text: '#' }), el('span', { text: 'Hunt' }),
    el('span', { class: 'hn-nums' }, COLUNAS.map((c) => {
      const rot = c.classe === 'shiny' && ord === 'ovo' ? 'Frag. ovo/h' : c.rot
      const id = c.classe === 'shiny' && ord === 'ovo' ? 'ovo' : c.id
      if (!id) return el('span', { class: c.classe, text: rot })
      const b = el('button', { type: 'button', class: `${c.classe}${ord === id ? ' ativo' : ''}`, tabindex: '-1', text: rot })
      b.addEventListener('click', () => { st.op.ordem = id; st.mostrar = PASSO_LISTA; salvar(); montarOrdem(); render() })
      return b
    })),
    el('span', { text: 'Ritmo' }), el('span')
  ])
}

function linha(l, i, ctx = {}) {
  const ord = st.op.ordem
  const principal = l.especies.slice().sort((a, b) => b.w - a.w)[0]
  const top = i < 3 && !l.inviavel ? ` top${i + 1}` : ''
  const aberto = st.aberto === l.slug
  const atual = st.op.minhaHunt === l.slug
  const art = el('article', { class: `hn-item${top}${l.inviavel ? ' inviavel' : ''}${!l.liberada ? ' trancada' : ''}${aberto ? ' aberto' : ''}${atual ? ' atual' : ''}` })
  const chave = (ORDENS.find((o) => o.id === ord) ?? ORDENS[0]).ch
  const extra = []
  if (atual) extra.push('sua hunt')
  else if (ctx.ref && !l.inviavel && ctx.ref[chave] > 0) {
    const d = l[chave] / ctx.ref[chave] - 1
    extra.push(`${d >= 0 ? '+' : '−'}${fmtInt.format(Math.abs(d * 100))}% vs a sua`)
  }
  if (ctx.empates?.has(l.slug)) extra.push('empate com o 1º')
  if (!l.liberada) extra.push('trancada')
  const sub = `Nv ${fmtInt.format(l.nivel)} · ${REGIOES[l.regiao] || l.regiao || ''}`
  const cab = el('button', { type: 'button', class: 'hn-linha', 'aria-expanded': String(aberto) }, [
    el('span', { class: 'pos-lugar', text: String(i + 1) }),
    el('span', { class: 'hn-h' }, [spriteImg(principal?.id, 40), el('span', { class: 'hn-h-txt' }, [el('b', { text: l.nome }), el('small', {}, [el('span', { text: sub }), extra.length ? el('br') : null, extra.length ? el('em', { class: atual ? 'atual' : '', text: extra.join(' · ') }) : null])])]),
    el('span', { class: 'hn-nums' }, l.inviavel
      ? [el('span', { class: 'hn-inviavel', text: l.motivo })]
      : [
          numero('XP/h', curto(l.xpPokemonH), Math.abs(l.xpTreinadorH / Math.max(1, l.xpPokemonH) - 1) > 0.01 ? `treinador ${curto(l.xpTreinadorH)}` : faixaTxt(l.xpFaixa), `xp${ord === 'xp' ? ' ativo' : ''}`, 'XP/h'),
          numero('Coins líq./h', curto(l.coinsLiqH), l.custoBolasH > 0 ? `bolas −${curto(l.custoBolasH)}` : null, `coins${ord === 'coins' ? ' ativo' : ''}`, 'Coins/h'),
          numero('Abates/h', curto(l.kph), perigosa(l) ? (l.umHit ? 'morre de 1 golpe' : `${fmt1.format(l.mortesH)} mortes/h`) : null, `kph${perigosa(l) ? ' perigo' : ''}`, 'Abates/h'),
          numero('Capturas/h', l.capturasH > 0 ? fmt1.format(l.capturasH) : '—', l.capturasH > 0 ? `${pct(l.capturaChance, 1)} por bola` : null, `cap${ord === 'cap' ? ' ativo' : ''}`, 'Capt./h'),
          ord === 'ovo'
            ? numero('Frag. ovo/h', l.fragOvoH > 0 ? fmt2.format(l.fragOvoH) : '—', l.fragOvoH > 0 ? `${fmt2.format((l.fragOvoH * 24) / 10)} ovo/dia` : null, 'shiny ativo', 'Ovo/h')
            : numero('1 shiny a cada', shinyCurto(l), null, `shiny${ord === 'shiny' ? ' ativo' : ''}`, 'Shiny')
        ]),
    selo(l),
    el('span', { class: 'hn-seta', html: svg('<path d="m6 9 6 6 6-6"/>', 2.6) })
  ])
  cab.addEventListener('click', () => {
    st.aberto = st.aberto === l.slug ? null : l.slug
    render()
  })
  art.append(cab)
  if (aberto && !l.inviavel) art.append(detalhe(l))
  return art
}

const DESTAQUES = [
  { ch: 'xpPokemonH', rot: 'Mais XP', curto: 'XP', val: (l) => `${curto(l.xpPokemonH)}/h`, ic: icOrdem('xp') },
  { ch: 'coinsLiqH', rot: 'Mais coins líquido', curto: 'Coins', val: (l) => `${curto(l.coinsLiqH)}/h`, ic: icOrdem('coins') },
  { ch: 'shinyH', rot: 'Mais shiny', curto: 'Shiny', val: (l) => `1 a cada ${tempoCurto(1 / l.shinyH)}`, ic: icOrdem('shiny') },
  { ch: 'capturasH', rot: 'Mais capturas', curto: 'Capturas', val: (l) => `${fmt1.format(l.capturasH)}/h`, ic: icOrdem('cap') }
]

function renderDestaques(lista) {
  const seguras = lista.filter((l) => !l.inviavel && !perigosa(l))
  const box = $('destaques')
  if (!seguras.length) { box.hidden = true; return }
  box.replaceChildren(...DESTAQUES.map((d) => {
    const melhor = seguras.reduce((m, l) => ((l[d.ch] || 0) > (m?.[d.ch] || 0) ? l : m), null)
    if (!melhor || !(melhor[d.ch] > 0)) return el('div', { class: 'hn-dest vazio' }, [el('span', { class: 'hn-dest-rot', html: `${svg(d.ic)}<span class="l">${esc(d.rot)}</span><span class="c">${esc(d.curto)}</span>` }), el('b', { text: '—' })])
    const principal = melhor.especies.slice().sort((a, b) => b.w - a.w)[0]
    return el('button', { type: 'button', class: 'hn-dest', onclick: () => { st.aberto = melhor.slug; st.op.ordem = ORDENS.find((o) => o.ch === d.ch)?.id ?? st.op.ordem; salvar(); montarOrdem(); render(); requestAnimationFrame(() => document.querySelector('.hn-item.aberto')?.scrollIntoView({ block: 'center', behavior: 'smooth' })) } }, [
      el('span', { class: 'hn-dest-rot', html: `${svg(d.ic)}<span class="l">${esc(d.rot)}</span><span class="c">${esc(d.curto)}</span>` }),
      el('span', { class: 'hn-dest-h' }, [spriteImg(principal?.id, 36), el('span', {}, [el('b', { text: melhor.nome }), el('small', { text: `Nv ${fmtInt.format(melhor.nivel)}` })])]),
      el('strong', { text: d.val(melhor) })
    ])
  }))
  box.hidden = false
}

function render() {
  const r = st.r
  const temPk = !!st.pk
  $('vazio').hidden = temPk
  const aviso = $('aviso')
  if (!temPk || !r) {
    $('lista').replaceChildren()
    $('destaques').hidden = true
    $('mais').hidden = true
    aviso.hidden = true
    $('fonte').hidden = true
    return
  }
  if (r.erro) {
    aviso.hidden = false
    aviso.className = 'hn-aviso erro'
    aviso.textContent = `Não deu para calcular: ${r.erro}.`
    $('lista').replaceChildren()
    return
  }
  const avisos = []
  if (!r.obedece) avisos.push(`Seu treinador precisa do nível ${fmtInt.format(st.pk.level - (st.c.mod.obediencia.FOLGA_NIVEL_POKEMON ?? 5))} para usar este pokémon: o jogo só deixa usar até ${fmtInt.format(r.nivelMaxObediencia)}.`)
  const tr = treinadorEfetivo()
  if (tr.suposto && tr.nivel) avisos.push(`Treinador suposto no Nv ${fmtInt.format(tr.nivel)}, o mínimo para este pokémon. Qual é o seu?`)
  if (st.pk.ivsSupostos) avisos.push('Sem a ficha, os IVs são supostos (16). Cole a ficha para o número real.')
  aviso.hidden = !avisos.length
  aviso.className = `hn-aviso${!r.obedece ? ' erro' : ''}`
  aviso.replaceChildren(...avisos.map((a) => el('p', { text: a })))
  if (tr.suposto && tr.nivel) {
    const inp = el('input', { class: 'campo', type: 'text', inputmode: 'numeric', placeholder: 'Nível do treinador', 'aria-label': 'Nível do treinador' })
    const ok = el('button', { type: 'button', class: 'botao pequeno hn-aviso-ok', text: 'Usar' })
    const aplicar = () => { const n = Number(inp.value.replace(/\D/g, '')); if (n > 0) { st.op.treinador = n; salvar(); montarConta(); agendar(0) } }
    ok.addEventListener('click', aplicar)
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') aplicar() })
    aviso.append(el('div', { class: 'hn-aviso-campo' }, [inp, ok]))
  }
  const lista = filtradas()
  renderDestaques(lista)
  const ordAtual = (ORDENS.find((o) => o.id === st.op.ordem) ?? ORDENS[0]).ch
  const ref = st.op.minhaHunt ? r.linhas.find((l) => l.slug === st.op.minhaHunt && !l.inviavel) ?? null : null
  const empates = new Set()
  const primeiro = lista.find((l) => !l.inviavel)
  if (primeiro && primeiro[ordAtual] > 0) {
    const piso = primeiro[ordAtual] * (primeiro.kphFaixa[0] / primeiro.kph)
    for (const l of lista.slice(1, 10)) if (!l.inviavel && l[ordAtual] * (l.kphFaixa[1] / l.kph) >= piso) empates.add(l.slug)
  }
  $('lista').replaceChildren(cabecalho(), ...lista.slice(0, st.mostrar).map((l, i) => linha(l, i, { ref, empates })))
  if (!lista.length) $('lista').replaceChildren(el('p', { class: 'hn-nada', text: 'Nenhuma hunt com esses filtros.' }))
  $('mais').hidden = lista.length <= st.mostrar
  $('mais').textContent = `Ver mais ${fmtInt.format(Math.min(PASSO_LISTA, lista.length - st.mostrar))} (faltam ${fmtInt.format(lista.length - st.mostrar)})`
  const rit = st.c.ritmo
  const medidas = r.linhas.filter((l) => l.origem === 'medido').length
  $('fonte').hidden = false
  $('fonte').innerHTML = `${fmtInt.format(r.linhas.length)} hunts · ${fmtInt.format(medidas)} com mapa medido (${fmtInt.format(rit.medido?.horas ?? 0)} h de hunt, até ${esc((rit.medido?.ate ?? '').split('-').reverse().join('/'))}) · o resto pelo simulador do jogo · shiny a ${pct(rit.calibracao?.shinyReal ?? 0.7, 0)} da taxa declarada, como medimos`
}

function montarOrdem() {
  $('ordem').replaceChildren(...ORDENS.map((o) => {
    const b = el('button', { type: 'button', class: 'farm-chip', role: 'tab', 'aria-selected': String(st.op.ordem === o.id), html: `${svg(o.ic)}<span>${esc(o.rot)}</span>` })
    b.addEventListener('click', () => { st.op.ordem = o.id; st.mostrar = PASSO_LISTA; salvar(); montarOrdem(); render() })
    return b
  }))
}

function montarFiltros() {
  const tog = (chave, rot) => {
    const b = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!st.op[chave]) }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: rot })])
    b.addEventListener('click', () => { st.op[chave] = !st.op[chave]; b.setAttribute('aria-pressed', String(st.op[chave])); salvar(); st.mostrar = PASSO_LISTA; render() })
    return b
  }
  const regioes = [...new Set(st.c.hunts.map((h) => h.regiao).filter(Boolean))]
  const s = el('select', { class: 'campo hn-regiao', 'aria-label': 'Região' }, [el('option', { value: '', text: 'Regiões' }), ...regioes.map((r) => el('option', { value: r, text: REGIOES[r] || r }))])
  s.value = st.op.regiao || ''
  s.addEventListener('change', () => { st.op.regiao = s.value; salvar(); st.mostrar = PASSO_LISTA; render() })
  $('filtros').replaceChildren(tog('soLiberadas', 'Só liberadas'), tog('semMortes', 'Sem mortes'), s)
}

function ligar() {
  $('pk-ficha').addEventListener('input', () => { clearTimeout(lerTexto.t); lerTexto.t = setTimeout(() => lerTexto($('pk-ficha').value), 250) })
  $('pk-imagem').addEventListener('click', () => $('pk-arquivo').click())
  $('pk-colar').addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.read) {
        const itens = await navigator.clipboard.read()
        for (const it of itens) {
          const tipo = it.types.find((t) => t.startsWith('image/'))
          if (tipo) return lerImagem(await it.getType(tipo))
        }
      }
      const t = await navigator.clipboard.readText()
      if (!t?.trim()) return status('A área de transferência está vazia. No jogo, toque em Copiar p/ ChatGPT na ficha.', 'erro')
      lerTexto(t)
    } catch {
      $('pk-ficha').focus()
      status('O navegador não deixou ler a área de transferência. Cole no campo (Ctrl+V ou segure e Colar).', 'aviso')
    }
  })
  $('pk-arquivo').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) lerImagem(f); e.target.value = '' })
  $('pk-busca').addEventListener('input', buscarEspecie)
  $('pk-trocar').addEventListener('click', () => { $('pk-entrada').hidden = false; $('pk-id').hidden = true; $('pk-trocar').hidden = true; $('pk-ficha').focus() })
  $('busca-hunt').addEventListener('input', () => { st.mostrar = PASSO_LISTA; render() })
  $('mais').addEventListener('click', () => { st.mostrar += PASSO_LISTA; render() })
  document.addEventListener('paste', (e) => {
    if (!st.c) return
    const alvo = e.target
    const img = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'))
    if (img) { e.preventDefault(); lerImagem(img.getAsFile()); return }
    if (alvo?.closest?.('input, textarea, select') && alvo.id !== 'pk-ficha') return
    const t = e.clipboardData?.getData('text')
    if (t && alvo?.id !== 'pk-ficha') { e.preventDefault(); lerTexto(t) }
  })
  const zona = document.querySelector('.hn-pk')
  zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('soltar') })
  zona.addEventListener('dragleave', () => zona.classList.remove('soltar'))
  zona.addEventListener('drop', (e) => { e.preventDefault(); zona.classList.remove('soltar'); const f = e.dataTransfer?.files?.[0]; if (f?.type.startsWith('image/')) lerImagem(f) })
  window.addEventListener('hashchange', () => { if (st.c && /k=/.test(location.hash)) lerTexto(location.hash) })
}

function progresso(p, texto) {
  const f = typeof p === 'number' ? p : null
  if (f != null) $('carga-barra').style.width = `${Math.max(8, Math.min(90, f * 90)).toFixed(1)}%`
  if (texto) $('carga-txt').textContent = texto
}

async function iniciar() {
  try {
    await motor.carregar(progresso)
    $('carga-txt').textContent = 'Carregando as hunts'
    $('carga-barra').style.width = '92%'
    st.c = await carregarHunt(motor.contextoJogo())
  } catch (err) {
    $('carga').classList.add('falhou')
    $('carga-txt').textContent = 'Não deu para carregar'
    $('carga-erro-txt').textContent = err?.message || 'Verifique a conexão e tente de novo.'
    $('carga-erro').hidden = false
    return
  }
  const vistos = new Map()
  for (const h of st.c.hunts) for (const e of h.especies || []) if (!vistos.has(e.pokeId)) { const esp = st.c.especies.get(e.pokeId); if (esp) vistos.set(e.pokeId, { id: e.pokeId, nome: esp.name }) }
  st.especiesHunt = [...vistos.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  $('carga').hidden = true
  $('hunt').hidden = false
  if (matchMedia('(max-width: 1080px)').matches) $('det-bonus').open = false
  montarConta(); montarBonus(); montarCaptura(); montarCombate(); montarOrdem(); montarFiltros()
  ligar()
  const doLink = location.hash
  if (/k=/.test(doLink)) await lerTexto(doLink)
  else if (st.pk) { if (!motor.especie(st.pk.speciesId)) st.pk = null; mostrarPk() }
  resumos()
  agendar(0)
}

$('carga-tentar').addEventListener('click', () => location.reload())
iniciar()
