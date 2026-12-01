import * as motor from '../calculadora/motor.js'
import { decodificarCompacto, codificarCompacto } from '../calculadora/link.js'
import { carregarHunt, analisar, BIKES, bonusDoJogador } from './motor-hunt.js'
import { lerBonus, pareceBonus } from './bonus-jogo.js?v=4'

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
const pctBonus = (m) => `+${fmt1.format((m - 1) * 100)}%`
const fmt3 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 })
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
  bike: 'comum', vip: true, pocao: true,
  xpBoost: false, xpBoostPokemon: false, lootBoost: false, sacrificio: false, boostGuild: false, guildPos: 0, twitch: false, kick: false, atrasadosAlvo: '', atrasadosBoost: false,
  bola: null, captureBoost: false, shinyLure: false, liveCaptura: false, minhaHunt: '',
  podio: 0, escudo: false, prey: [{ pk: null, bonus: 'dano', est: 1 }, { pk: null, bonus: 'dano', est: 1 }],
  ordem: 'xp', soLiberadas: true, semMortes: false, regiao: ''
}
const PREVIA = 'https://pokepocket.piscis.workers.dev'
const RAW_SERVIDOR_RAMO = 'https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/servidor/servidor.json'
const st = { c: null, pk: null, op: { ...PADRAO }, r: null, mostrar: PASSO_LISTA, aberto: null, especiesHunt: [], equipe: [], servidor: null }
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {}
  Object.assign(st.op, salvo.op || {})
  if (salvo.op && (salvo.v ?? 1) < 2) st.op.vip = true
  if (salvo.pk?.speciesId) st.pk = { ...salvo.pk, desmoralizado: false }
  if (Array.isArray(salvo.equipe)) st.equipe = salvo.equipe.filter((p) => p?.speciesId).slice(0, 6).map((p) => ({ ...p, desmoralizado: false }))
} catch {}
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify({ v: 2, op: st.op, pk: st.pk, equipe: st.equipe })) } catch {}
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

const IC_TOG = {
  vip: '<path d="M3.5 8 8 12l4-6.5 4 6.5 4.5-4-2 10.5h-13z"/>',
  pocao: '<path d="M9.5 3h5M10.5 3v5.5L5.5 17a2.2 2.2 0 0 0 2 3.2h9a2.2 2.2 0 0 0 2-3.2l-5-8.5V3"/><path d="M8 14h8"/>',
  boostGuild: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M12 8v7M9 11.5h6"/>',
  sacrificio: '<path d="M12 3c.8 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2.6 1.5-3.8 2-6 1 1.2 1.6 2 2.8 2.2C12.5 7 11.6 5 12 3z"/>',
  xpBoost: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M18.5 14V5M15.5 8l3-3 3 3"/>',
  xpBoostPokemon: '<circle cx="10" cy="13" r="7"/><path d="M3 13h14"/><path d="M19 9V2.5M16.5 5 19 2.5 21.5 5"/>',
  twitch: '<path d="M4 4h16v11h-6.5L9 19.5V15H4z"/><path d="M10 8v3.5M14.5 8v3.5"/>',
  kick: '<path d="M4 4h16v11h-6.5L9 19.5V15H4z"/><path d="m12.5 6.5-3 3.5h4l-3 3.5"/>',
  lootBoost: '<path d="M6 8.5h12L17 20H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5M12 12v4M10 14h4"/>',
  captureBoost: '<circle cx="10" cy="14" r="6.5"/><path d="M3.5 14h13"/><circle cx="10" cy="14" r="1.8"/><path d="M19 3v6M16 6h6"/>',
  shinyLure: '<path d="M12 2.5c.9 4.6 2.9 6.6 7.5 7.5-4.6.9-6.6 2.9-7.5 7.5-.9-4.6-2.9-6.6-7.5-7.5 4.6-.9 6.6-2.9 7.5-7.5z"/><path d="M19 16v4.5M16.75 18.25h4.5"/>',
  liveCaptura: '<circle cx="12" cy="12" r="2.2"/><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 18.6a9.3 9.3 0 0 1 0-13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2"/>',
  atrasadosBoost: '<path d="M5 19 19 5M10 5h9v9"/>'
}

const IC_ELEM = {
  NORMAL: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  FIRE: '<path d="M12 3c.8 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2.6 1.5-3.8 2-6 1 1.2 1.6 2 2.8 2.2C12.5 7 11.6 5 12 3z"/>',
  WATER: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
  ELECTRIC: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  GRASS: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  ICE: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  FIGHTING: '<path d="M7 12V8a1.5 1.5 0 0 1 3 0v3M10 10V6.5a1.5 1.5 0 0 1 3 0V10M13 10V7a1.5 1.5 0 0 1 3 0v3.5M16 9.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-1.5c0-1 .5-1.5 1-1.5"/>',
  POISON: '<circle cx="9" cy="14.5" r="5"/><circle cx="16.5" cy="7.5" r="3"/><circle cx="18.5" cy="16" r="1.6"/>',
  GROUND: '<path d="M2.5 19.5h19M4.5 19.5l5-8.5 3 4 2.5-3.5 4.5 8"/>',
  FLYING: '<path d="M20 4C11 4 6 9 6 18l-2 2"/><path d="M6 18c6 0 11-4 14-14M9 15h5M11 11h5"/>',
  PSYCHIC: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  BUG: '<ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M12 8v12M9 4.5l1.5 3.5M15 4.5 13.5 8M7 12H4M7 16H4.5M17 12h3M17 16h2.5"/>',
  ROCK: '<path d="M8 4h8l5 8-5 8H8l-5-8z"/><path d="M8 4l4 8 4-8M3 12h18"/>',
  GHOST: '<path d="M5 20v-9a7 7 0 0 1 14 0v9l-2.4-1.8L14.3 20 12 18.2 9.7 20l-2.3-1.8z"/><path d="M9.5 11h.01M14.5 11h.01"/>',
  DRAGON: '<path d="M4 20c1-6 5-11 11-14l5-2-1.5 5c-1.5 3.5-4 5.5-7.5 6l2.5 3.5c-3.5.5-6.5.5-9.5 1.5z"/><path d="M13.5 9.5h.01"/>',
  DARK: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
  STEEL: '<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><circle cx="12" cy="12" r="3.2"/>',
  FAIRY: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/><path d="M12 2.5v2M7.5 4l1 1.5M16.5 4l-1 1.5"/>'
}

const IC_RESUMO = {
  bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h6.5l3 7.5M9 9l3.5 7.5M14 5.5h2.5L15.5 9"/>',
  xp: '<path d="M4 18.5 9.5 13l3.5 3.5L20 9.5"/><path d="M15 9.5h5v5"/>',
  bola: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>',
  dia: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'
}

function chipToggle(chave, rotulo, dica, efeito = '') {
  const ic = IC_TOG[chave]
  const b = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!st.op[chave]), title: dica || null }, [ic ? el('span', { class: 'hn-tog-ic', html: svg(ic, 2.1) }) : el('i', { 'aria-hidden': 'true' }), el('span', { text: rotulo }), efeito ? el('b', { class: 'hn-tog-ef', text: efeito }) : null])
  b.addEventListener('click', () => {
    const v = !st.op[chave]
    b.setAttribute('aria-pressed', String(v))
    mudar(chave, v)
    resumos()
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

function seletor(chave, rotulo, opcoes, { largo = false, num = false, efeito = null } = {}) {
  const s = el('select', { class: 'campo', 'aria-label': rotulo }, opcoes.map(([v, t]) => el('option', { value: v, text: t })))
  s.value = String(st.op[chave] ?? '')
  const ef = efeito ? el('b', { class: 'hn-campo-ef', text: efeito(st.op[chave]) }) : null
  s.addEventListener('change', () => { mudar(chave, num ? Number(s.value) : s.value); if (ef) ef.textContent = efeito(st.op[chave]); resumos() })
  return el('label', { class: `hn-campo${largo ? ' largo' : ''}` }, [el('span', { class: 'hn-campo-rot' }, [el('span', { text: rotulo }), ef]), s])
}

function efeitoBike(id) {
  const c = st.c?.ritmo?.calibracao?.bikeCaminhada ?? 0.35
  const vel = BIKES.find((b) => b.id === id)?.vel ?? 0
  const f = (v) => 1 - c + (c * 2) / (1 + v)
  const d = 1 - f(vel) / f(0)
  return d > 0.005 ? `−${fmtInt.format(d * 100)}% andando` : 'a pé'
}
const efeitoPodio = (v) => (['', '+25% dano', '+10% dano', '+5% dano'][Number(v)] || 'sem bônus')
const efeitoGuild = (v) => {
  const n = Number(v) || 0
  if (!n) return 'sem bônus'
  const t = st.c?.mod?.guildPremios?.BONUS_RANKING_GP ?? {}
  return `+${t[n] ?? t.resto ?? 1}% XP e loot`
}
const efeitoBola = (v) => {
  const b = (st.c?.consts?.bolas ?? []).find((x) => x.id === Number(v))
  return b ? `força ${fmtInt.format(b.catchRate)}` : 'sem captura'
}

const ICONES = {
  conta: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  xp: '<path d="M12 3.5 14.6 9l6 .7-4.5 4.1 1.2 5.9L12 16.8l-5.3 2.9 1.2-5.9L3.4 9.7l6-.7z"/>',
  captura: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>',
  servidor: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  prey: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'
}

function cartao(ic, titulo, partes, classe = '') {
  return el('section', { class: `hn-bloco ${classe}` }, [el('h3', { class: 'hn-bloco-cab', html: `<span class="ico-cab" aria-hidden="true">${svg(ICONES[ic])}</span><span>${esc(titulo)}</span><em class="hn-bloco-ef" data-ef="${ic}"></em>` }), ...partes.filter(Boolean)])
}

function blocoLerBonus() {
  return el('small', { class: 'hn-bonus-msg', id: 'bonus-msg', hidden: '' })
}

function avisoBonus(txt, tipo = '') {
  const m = $('bonus-msg')
  if (!m) return
  m.hidden = !txt
  m.textContent = txt
  m.className = `hn-bonus-msg${tipo ? ` ${tipo}` : ''}`
}

async function lerBonusDoJogo(fonte) {
  let texto = typeof fonte === 'string' ? fonte : null
  if (texto == null) {
    avisoBonus('Lendo o print…')
    try {
      leitorMod ??= import(LEITOR)
      texto = await (await leitorMod).textoDaImagem(fonte, { aoProgresso: (f) => avisoBonus(`Lendo o print… ${fmtInt.format(Math.min(99, f * 100))}%`) })
    } catch {
      return avisoBonus('Não consegui ler esse print. Copie o texto da tela Bônus de XP e cole aqui.', 'erro')
    }
  }
  const r = lerBonus(texto, { tabelaGuild: st.c?.mod?.guildPremios?.BONUS_RANKING_GP ?? null })
  if (!r.achados) {
    avisoBonus('Não achei os bônus nesse print. No jogo, abra Bônus de XP e mande a lista inteira.', 'erro')
    return false
  }
  for (const [k, v] of Object.entries(r.op)) st.op[k] = v
  salvar()
  montarConfig()
  resumos()
  agendar(0)
  let total = null
  try { total = bonusDoJogador(opcoesAnalise(), st.c).pokemon } catch {}
  const partes = [`${r.ativos.length} ${r.ativos.length === 1 ? 'bônus marcado' : 'bônus marcados'}${total ? `: XP ${pctBonus(total)}` : ''}`]
  let tipo = 'ok'
  if (r.fora.length) { partes.push(`${r.fora.join(', ')} não entra${r.fora.length > 1 ? 'm' : ''} na conta daqui`); tipo = 'aviso' }
  if (r.total && total && Math.abs(total / r.total - 1) > 0.002) { partes.push(`o jogo mostra ${pctBonus(r.total)}`); tipo = 'aviso' }
  avisoBonus(partes.join(' · '), tipo)
  return true
}

function atualizarEfeitos() {
  const b = st.r?.bonus
  const o = st.op
  const val = {
    conta: (() => { const m = (o.vip ? 1.5 : 1) * (o.boostGuild ? 1.1 : 1) * (o.sacrificio ? 1.2 : 1); return m > 1.001 ? `XP ${pctBonus(m)}` : '' })(),
    xp: b ? `pokémon ${pctBonus(b.pokemon)}${Math.abs(b.treinador - b.pokemon) > 0.001 ? ` · treinador ${pctBonus(b.treinador)}` : ''}` : '',
    captura: [o.captureBoost || o.liveCaptura ? `captura ×${fmt2.format((o.captureBoost ? 2 : 1) * (o.liveCaptura ? 1.15 : 1))}` : null, o.shinyLure || o.liveCaptura ? `shiny ×${fmt2.format((o.shinyLure ? 2 : 1) * (o.liveCaptura ? 1.15 : 1))}` : null, b?.lootPct ? `loot +${fmtInt.format(b.lootPct)}%` : null].filter(Boolean).join(' · '),
    prey: (o.prey || []).filter((p) => p?.pk).length ? `${(o.prey || []).filter((p) => p?.pk).length} ativa${(o.prey || []).filter((p) => p?.pk).length > 1 ? 's' : ''}` : 'nenhuma'
  }
  for (const e of document.querySelectorAll('[data-ef]')) e.textContent = val[e.dataset.ef] ?? ''
}
const campos = (...f) => el('div', { class: 'hn-campos' }, f)
const togs = (...t) => el('div', { class: 'hn-togs' }, t)

function tileServidor(rot, valor, sub, cor) {
  return el('div', { class: 'hn-tile', style: cor ? `--c:${cor}` : null }, [el('span', { text: rot }), el('b', { text: valor }), el('small', { text: sub })])
}

const horaBr = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })

function diaAtivo() {
  const d = st.servidor?.dia
  return d?.tipo && Date.now() >= (d.inicio ?? 0) && Date.now() < d.fim ? d : null
}
function eventoAtivo() {
  const e = st.servidor?.evento
  return e && Date.now() < e.terminaEm && Date.now() >= (e.iniciouEm ?? 0) ? e : null
}

function montarConfig() {
  const bolas = st.c?.consts?.bolas ?? []
  if (st.op.bola == null || (Number(st.op.bola) !== 0 && !bolas.some((b) => b.id === Number(st.op.bola)))) st.op.bola = bolas.find((b) => b.compravel && b.priceGold > 0)?.id ?? bolas[0]?.id ?? null
  const posicoes = [['0', 'Sem ranking'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [String(n), `${n}º lugar`]), ['10', '10º ou abaixo']]
  const dia = diaAtivo()
  const ev = eventoAtivo()
  const evTxt = ev ? (ev.xpPokemonPct === ev.xpTreinadorPct ? `+${fmtInt.format(ev.xpPokemonPct)}% XP` : `+${fmtInt.format(ev.xpPokemonPct)}% / +${fmtInt.format(ev.xpTreinadorPct)}%`) : 'Nenhum'
  $('cfg').replaceChildren(
    cartao('conta', 'Conta', [
      campos(seletor('bike', 'Bike', BIKES.map((b) => [b.id, b.rotulo]), { efeito: efeitoBike }), seletor('podio', 'Ginásio', [['0', 'Fora do pódio'], ['1', '1º no tipo'], ['2', '2º no tipo'], ['3', '3º no tipo']], { num: true, efeito: efeitoPodio })),
      togs(chipToggle('vip', 'VIP', 'XP ×1,5 para pokémon e treinador', '×1,5'), chipToggle('pocao', 'Auto-poção', 'Só morre quem leva mais que a vida inteira num golpe', 'vida'), chipToggle('boostGuild', 'Boost Guild', 'XP +10% para todos da guild', '+10%'), chipToggle('sacrificio', 'Sacrifício', 'XP +20% depois do Sacrifício', '+20%'))
    ]),
    cartao('xp', 'Bônus de XP', [
      campos(seletor('guildPos', 'Ranking da guild', posicoes, { num: true, largo: true, efeito: efeitoGuild })),
      togs(chipToggle('xpBoost', 'XP Boost', 'Loja: XP do treinador ×1,5', '×1,5'), chipToggle('xpBoostPokemon', 'XP Pokémon', 'Loja: XP do pokémon ×1,5', '×1,5'), chipToggle('twitch', 'Twitch', 'Hora de bônus de XP da Twitch', '+15%'), chipToggle('kick', 'Kick', 'Hora de bônus de XP da Kick', '+15%')),
      blocoLerBonus()
    ]),
    cartao('captura', 'Captura e loot', [
      campos(seletor('bola', 'Bola', [['0', 'Não jogo bola'], ...bolas.map((b) => [String(b.id), `${b.nome}${b.priceGold > 0 ? ` · ${curto(b.priceGold)}` : ''}`])], { largo: true, num: true, efeito: efeitoBola })),
      togs(chipToggle('lootBoost', 'Loot Boost', 'Loja: ×1,4 no loot em coins e na chance de drops', '×1,4'), chipToggle('captureBoost', 'Capture', 'Capture Boost da Loja: captura ×2', '×2'), chipToggle('shinyLure', 'Shiny Lure', 'Shiny Secret Lure: shiny ×2', '×2'), chipToggle('liveCaptura', 'Twitch', 'Bônus Twitch com o ícone CATCH: captura e shiny +15% por 1 hora', '+15%'))
    ]),
    cartao('servidor', 'Servidor agora', [
      el('div', { class: 'hn-tiles' }, [
        tileServidor('Tipo do dia', dia ? NOME_TIPO[dia.tipo] ?? dia.tipo : '—', dia ? `até ${horaBr(dia.fim)}` : 'sem dado', dia ? COR_TIPO[dia.tipo] : null),
        tileServidor('Evento', evTxt, ev ? `até ${horaBr(ev.terminaEm)}${ev.farmPct ? ` · +${fmtInt.format(ev.farmPct)}% farm` : ''}` : 'sem evento agora')
      ]),
      campos(campoNum('atrasadosAlvo', 'Alvo dos Atrasados', { ph: 'nível do dia', max: 1e6 }), el('div', { class: 'hn-campo' }, [el('span', { text: 'Boost dos Atrasados' }), chipToggle('atrasadosBoost', 'Comprei', 'XP ×10 até chegar ao alvo do dia', '×10')]))
    ]),
    cartao('prey', 'Prey (cartelas completas)', [el('div', { class: 'hn-preys' }, [opcaoEspecie(0), opcaoEspecie(1)])], 'largo')
  )
}

function grupo(titulo, filhos) {
  return el('div', { class: 'hn-grupo' }, [titulo ? el('span', { class: 'hn-grupo-rot', text: titulo }) : null, el('div', { class: 'hn-grupo-itens' }, filhos)])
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

function resumos() {
  const c = st.c
  if (!c) return
  const b = st.r?.bonus
  const tr = treinadorEfetivo()
  const bola = (c.consts.bolas ?? []).find((x) => x.id === Number(st.op.bola))
  const dia = diaAtivo()
  const chip = (ic, rot, valor, cor) => el('span', { class: 'hn-rz', style: cor ? `--c:${cor}` : null }, [el('span', { class: 'hn-rz-ic', html: svg(ic, 2.1) }), el('small', { text: rot }), typeof valor === 'string' ? el('b', { text: valor }) : valor])
  const itens = [
    chip(IC_RESUMO.bike, 'Bike', BIKES.find((x) => x.id === st.op.bike)?.rotulo ?? '—'),
    b ? chip(IC_RESUMO.xp, 'XP', pctBonus(b.pokemon)) : null,
    b?.lootPct ? chip(IC_TOG.lootBoost, 'Loot', `+${fmtInt.format(b.lootPct)}%`) : null,
    chip(IC_RESUMO.bola, 'Bola', bola ? bola.nome.replace(/ Ball$/, '') : 'Nenhuma'),
    dia ? chip(IC_ELEM[dia.tipo] ?? IC_RESUMO.dia, 'Tipo do dia', tipoChip(dia.tipo), COR_TIPO[dia.tipo]) : null,
    Number(st.op.atrasadosAlvo) > (tr.nivel || 0) ? chip(IC_RESUMO.shield, 'Shield', st.op.atrasadosBoost ? 'Atrasados ×10' : 'Novato') : null
  ].filter(Boolean)
  $('cfg-resumo').replaceChildren(...itens)
  atualizarEfeitos()
}

function treinadorEfetivo() {
  return { nivel: st.pk ? Math.max(1, Number(st.pk.level) || 1) : null, suposto: false }
}

function opcoesAnalise() {
  const o = st.op
  const prey = (o.prey || []).filter((p) => p?.pk).map((p, i) => ({ cartela: i, pk: Number(p.pk), bonus: p.bonus, est: Number(p.est), valor: st.c?.mod?.prey?.valorDoPrey?.(p.bonus, Number(p.est)) ?? 0 }))
  const bola = (st.c?.consts?.bolas ?? []).find((b) => b.id === Number(o.bola)) ?? null
  const alvo = Number(o.atrasadosAlvo) || 0
  const abaixo = alvo > (treinadorEfetivo().nivel || 0)
  return {
    treinador: treinadorEfetivo().nivel, bikeVel: BIKES.find((b) => b.id === o.bike)?.vel ?? 1, vip: o.vip, pocao: o.pocao,
    xpBoost: o.xpBoost, xpBoostPokemon: o.xpBoostPokemon, lootBoost: o.lootBoost, boostGuild: o.boostGuild, guildPos: Number(o.guildPos) || 0, evento: eventoAtivo(),
    twitch: o.twitch, kick: o.kick, sacrificio: o.sacrificio, atrasados: !!o.atrasadosBoost && abaixo, atrasadosAlvo: alvo,
    bola, captureBoost: o.captureBoost, shinyLure: o.shinyLure, twitchCaptura: o.liveCaptura, kickCaptura: false,
    podio: Number(o.podio) || 0, tipoDoDia: diaAtivo()?.tipo ?? null, escudo: abaixo, prey, bestiario: null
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
    ivs: ivs || { hp: 16, atk: 16, def: 16, spAtk: 16, spDef: 16, speed: 16 }, refino: pk.refino || {}, tmElemental: pk.tmElemental || null, tmFisico: !!pk.tmFisico, tmAoe: !!pk.tmAoe,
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
  const outros = st.equipe.filter((p) => !st.pk || assinatura(p) !== assinatura(st.pk)).slice(0, 4)
  box.hidden = !outros.length
  if (!outros.length) return box.replaceChildren()
  box.replaceChildren(...outros.map((p) => {
    const e = motor.especie(p.speciesId)
    const b = el('button', { type: 'button', class: 'hn-eq', title: `Trocar para ${e?.nome ?? ''} Nv ${fmtInt.format(p.level)}` }, [spriteImg(p.speciesId, 28, p.shiny), el('span', {}, [el('b', { text: e?.nome ?? '?' }), el('small', { text: `Nv ${fmtInt.format(p.level)}` })])])
    b.addEventListener('click', () => { st.pk = { ...p }; guardarNaEquipe(st.pk); st.r = null; salvar(); mostrarPk(); agendar(0) })
    const x = el('button', { type: 'button', class: 'hn-eq-x', 'aria-label': `Tirar ${e?.nome ?? 'pokémon'} da lista`, text: '×' })
    x.addEventListener('click', () => { st.equipe = st.equipe.filter((q) => assinatura(q) !== assinatura(p)); salvar(); mostrarEquipe() })
    return el('span', { class: 'hn-eq-item' }, [b, x])
  }))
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
    $('copiar-link').hidden = true
    return
  }
  const e = motor.especie(pk.speciesId)
  const tipos = (e?.tipos || []).map((t) => String(t).toUpperCase())
  const sim = motor.simular(pk)
  const nomes = { hp: 'HP', atk: 'ATK', def: 'DEF', spAtk: 'SP.ATK', spDef: 'SP.DEF', speed: 'SPD' }
  const zSel = el('select', { class: 'campo', 'aria-label': 'Z-Move' }, [el('option', { value: '', text: 'Sem Z-Move' }), ...tipos.map((t) => el('option', { value: t, text: `Z-Move ${NOME_TIPO[t]}` }))])
  zSel.value = pk.tmElemental && tipos.includes(pk.tmElemental) ? pk.tmElemental : ''
  zSel.addEventListener('change', () => { st.pk.tmElemental = zSel.value || null; salvar(); mostrarPk(); agendar(0) })
  const cat = el('select', { class: 'campo', 'aria-label': 'Categoria do Z-Move', disabled: !pk.tmElemental }, [el('option', { value: '0', text: 'Especial' }), el('option', { value: '1', text: 'Físico' })])
  cat.value = pk.tmFisico ? '1' : '0'
  cat.addEventListener('change', () => { st.pk.tmFisico = cat.value === '1'; salvar(); agendar(0) })
  const aoe = el('button', { type: 'button', class: 'hn-tog', 'aria-pressed': String(!!pk.tmAoe), title: 'Disco de AoE: todo golpe acerta a área 11×11 em volta do herói' }, [el('i', { 'aria-hidden': 'true' }), el('span', { text: 'TM AoE' })])
  aoe.addEventListener('click', () => { st.pk.tmAoe = !st.pk.tmAoe; aoe.setAttribute('aria-pressed', String(st.pk.tmAoe)); salvar(); agendar(0) })
  const pot = ['', 'P1', 'P2', 'P3', 'P4', 'P5'][pk.potencia] || `P${pk.potencia}`
  const statsTxt = sim?.stats ? Object.entries(nomes).map(([k, n]) => `${n} ${curto(sim.stats[k])}`).join(' · ') : ''
  box.replaceChildren(
    el('div', { class: `hn-id-quem${pk.shiny ? ' shiny' : ''}`, title: statsTxt }, [
      spriteImg(pk.speciesId, 92, pk.shiny),
      el('div', { class: 'hn-id-txt' }, [
        el('b', { text: `${pk.shiny ? 'Shiny ' : ''}${e?.nome ?? '?'}` }),
        el('span', { class: 'hn-id-linha' }, [el('span', { class: 'tipos' }, tipos.map(tipoChip)), el('small', { text: `${pot} · qualidade ${fmt3.format(pk.quality)}${pk.ivsSupostos ? ' · IVs supostos' : ''}` })]),
        sim?.stats ? el('span', { class: 'hn-id-stats' }, Object.entries(nomes).map(([k, n]) => el('span', {}, [el('small', { text: n }), el('b', { text: sim.stats[k] < 1e6 ? fmtInt.format(sim.stats[k]) : curto(sim.stats[k]) })]))) : null
      ].filter(Boolean))
    ]),
    el('label', { class: 'hn-campo' }, [el('span', { text: 'Nível (pokémon e treinador)' }), passo(pk.level, (n) => { st.pk.level = n; guardarNaEquipe(st.pk); salvar(); agendar() }, { rot: 'nível do pokémon', max: 200000 })]),
    el('label', { class: 'hn-campo' }, [el('span', { text: 'Z-Move' }), zSel]),
    el('label', { class: 'hn-campo' }, [el('span', { text: 'Categoria' }), cat]),
    el('div', { class: 'hn-campo' }, [el('span', { text: 'Disco' }), el('div', { class: 'hn-togs' }, [aoe])])
  )
  box.hidden = false
  $('pk-entrada').hidden = true
  $('pk-trocar').hidden = false
  $('copiar-link').hidden = false
}

async function lerTexto(t) {
  t = String(t || '').trim()
  if (!t) return false
  const partes = t.split(/(?=^#\s[^#])/m).filter((x) => /^\s*(?:[-*•·◦▪‣–—+>]\s*)?\**(Esp[eé]cie|Species)\**\s*[:：]/mi.test(x))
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
  if (!(Number(f.quality) > 0) && Number(f.nota) > 0) {
    try { leitorMod ??= import(LEITOR); const d = (await leitorMod).completarPelosStats?.({ ...f, speciesId: sid }, motor); if (d?.quality) f.quality = d.quality } catch {}
  }
  definirPk({ ...f, speciesId: sid }, 'ficha')
  const faltam = !f.ivs || Object.keys(f.ivs).length < 6
  status(faltam ? 'Lido, mas a ficha não trouxe os IVs: usei 16 em todos.' : `Lido: Nv ${fmtInt.format(st.pk.level)}${f.tmElemental ? ' com Z-Move' : ''}${f.tmAoe ? ' e AoE' : ''}.`, faltam ? 'aviso' : 'ok')
  $('pk-ficha').value = ''
  return true
}

let leitorMod = null
const LEITOR = '../calculadora/leitor.js?v=20261201d'
async function lerImagemQualquer(arquivo) {
  try {
    leitorMod ??= import(LEITOR)
    status('Lendo o print…')
    const texto = await (await leitorMod).textoDaImagem(arquivo)
    if (pareceBonus(texto)) {
      status('')
      $('det-cfg').open = true
      await lerBonusDoJogo(texto)
      $('bonus-msg')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      return
    }
  } catch {}
  return lerImagem(arquivo)
}

async function lerImagem(arquivo) {
  $('leitura').hidden = false
  $('leitura-barra').style.width = '8%'
  try {
    leitorMod ??= import(LEITOR)
    const m = await leitorMod
    const r = await m.lerPrint(arquivo, { buscarEspecies: motor.buscarEspecies, aoProgresso: (f) => { $('leitura-barra').style.width = `${Math.max(8, Math.min(100, (Number(f) || 0) * 100))}%` } })
    const f = r?.ficha
    if (!f?.speciesId || !motor.especie(f.speciesId)) throw new Error('espécie')
    const completo = m.completarPelosStats?.(f, motor)
    if (completo?.speciesId && motor.especie(completo.speciesId)) f.speciesId = completo.speciesId
    if (completo?.quality) f.quality = completo.quality
    if (completo?.refino) f.refino = completo.refino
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
  ul.replaceChildren(...r.map((x) => el('li', {}, [el('button', { type: 'button', onclick: () => { ul.hidden = true; $('pk-busca').value = ''; definirPk({ speciesId: x.speciesId, level: Number(st.pk?.level) || 100 }, 'busca'); status('Sem ficha: IVs 16, qualidade 1 e P1. Cole a ficha para o número real.', 'aviso') } }, [spriteImg(x.speciesId, 28), el('span', { text: x.nome })])])))
  ul.hidden = !r.length
}

const RAW_JOG = 'https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/jogadores/'
const jog = { indice: null, nomes: null, carga: null, fatias: new Map(), pos: null, nick: '', lista: [] }
const minusculo = (s) => String(s || '').trim().toLowerCase()
function fnv(s) {
  let h = 0x811c9dc5
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) }
  return h >>> 0
}
function indiceJog() {
  jog.carga ??= fetch(`${RAW_JOG}indice.json?t=${Math.floor(Date.now() / 600000)}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((d) => { jog.indice = d; jog.nomes = (d.jogadores || []).map((j) => [minusculo(j[0]), j[0]]) }).catch(() => { jog.carga = null })
  return jog.carga
}
function fatiaJog(nick) {
  const f = (fnv(minusculo(nick)) % (jog.indice?.fatias || 256)).toString(16).padStart(2, '0')
  if (!jog.fatias.has(f)) jog.fatias.set(f, fetch(`${RAW_JOG}j/${f}.json?v=${jog.indice?.em || Math.floor(Date.now() / 600000)}`).then((r) => (r.ok ? r.json() : null)).catch(() => { jog.fatias.delete(f); return null }))
  return jog.fatias.get(f)
}
const posJog = () => (jog.pos ??= fetch('../posicionamento/posicionamento.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => { jog.pos = null; return null }))

async function sugerirJogador() {
  const inp = $('jog-nick')
  const ul = $('jog-sugestoes')
  const q = minusculo(inp.value)
  if (!q) { ul.hidden = true; return }
  if (!jog.nomes) {
    ul.replaceChildren(el('li', { class: 'hn-jog-carga', text: 'Carregando jogadores…' }))
    ul.hidden = false
    await indiceJog()
    if (!jog.nomes) { ul.replaceChildren(el('li', { class: 'hn-jog-carga', text: 'Não deu para carregar os jogadores agora.' })); return }
    if (minusculo(inp.value) !== q) return
  }
  const comeca = []
  const contem = []
  for (const [k, n] of jog.nomes) {
    if (k.startsWith(q)) comeca.push(n)
    else if (contem.length < 8 && k.includes(q)) contem.push(n)
    if (comeca.length >= 8) break
  }
  const r = [...comeca, ...contem].slice(0, 8)
  ul.replaceChildren(...(r.length ? r.map((n) => el('li', {}, [el('button', { type: 'button', class: 'hn-jog-sug', onclick: () => escolherJogador(n) }, [el('span', { class: 'hn-jog-ic', html: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', 2.2) }), el('span', { text: n })])])) : [el('li', { class: 'hn-jog-carga', text: 'Nenhum jogador com esse nick.' })]))
  ul.hidden = false
}

async function escolherJogador(nick) {
  const ul = $('jog-sugestoes')
  const box = $('jog-pks')
  ul.hidden = true
  $('jog-nick').value = nick
  jog.nick = nick
  status('')
  box.hidden = false
  box.replaceChildren(el('small', { class: 'hn-jog-msg', text: 'Buscando os pokémon…' }))
  await indiceJog()
  const [fatia, pos] = await Promise.all([fatiaJog(nick), posJog()])
  if (jog.nick !== nick) return
  const j = fatia?.[minusculo(nick)]
  const nome = j?.n || nick
  const pvp = [...(pos?.jogadores || []), ...(pos?.outros || [])].find((x) => minusculo(x.nick) === minusculo(nick))
  const lista = []
  for (const p of pvp?.pks || []) {
    if (!p?.f || !motor.especie(p.speciesId)) continue
    lista.push({ speciesId: Number(p.speciesId), shiny: !!p.shiny, level: p.f.level, potencia: p.f.potencia, quality: p.f.quality, ivs: p.f.ivs, refino: p.f.refino, tmElemental: p.f.tmElemental, tmAoe: p.f.tmAoe, completo: true })
  }
  for (const [e, sh, nv] of j?.t?.time || []) {
    if (!motor.especie(e) || lista.some((x) => x.speciesId === Number(e) && x.shiny === !!sh)) continue
    lista.push({ speciesId: Number(e), shiny: !!sh, level: Number(nv) || 100, completo: false })
  }
  jog.lista = lista
  if (!lista.length) {
    box.replaceChildren(el('small', { class: 'hn-jog-msg', text: j || pvp ? `${nome} não tem pokémon visíveis no perfil nem fichas no PvP.` : `Não achei “${nick}” nos perfis coletados.` }))
    return
  }
  box.replaceChildren(
    el('small', { class: 'hn-jog-rot', text: `${lista.length} pokémon de ${nome}${pvp ? ' · com ficha do PvP' : ' · do perfil'}` }),
    ...lista.map((p, i) => {
      const e = motor.especie(p.speciesId)
      const b = el('button', { type: 'button', class: `hn-jog-pk${p.shiny ? ' shiny' : ''}`, 'data-i': i, title: p.completo ? 'Ficha completa do PvP (IVs, qualidade, potência, Z-Move e disco)' : 'Só espécie e nível aparecem no perfil; IVs, qualidade e potência ficam supostos' }, [
        spriteImg(p.speciesId, 34, p.shiny),
        el('span', { class: 'hn-jog-txt' }, [el('b', { text: e?.nome ?? '?' }), el('small', { text: `Nv ${fmtInt.format(p.level)}${p.completo ? ' · ficha' : ''}` })])
      ])
      b.addEventListener('click', () => usarDoJogador(p, nome, b))
      return b
    })
  )
}

function usarDoJogador(p, nome, bt) {
  const { completo, ...pk } = p
  definirPk(pk, 'jogador')
  for (const b of $('jog-pks').querySelectorAll('.hn-jog-pk')) b.classList.toggle('ativo', b === bt)
  status(completo ? `Ficha do PvP de ${nome}: Nv ${fmtInt.format(st.pk.level)}${pk.tmElemental ? ' com Z-Move' : ''}${pk.tmAoe ? ' e AoE' : ''}.` : `Do perfil de ${nome}: espécie e nível. IVs 16, qualidade 1 e P1 supostos; cole a ficha para o número real.`, completo ? 'ok' : 'aviso')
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

function kpi(ic, rot, valor, sub, classe = '') {
  return el('div', { class: `hn-kpi ${classe}` }, [el('span', { class: 'hn-kpi-rot', html: `${svg(ic)}<span>${esc(rot)}</span>` }), el('b', { text: valor }), el('small', { text: sub || ' ' })])
}

function detalhe(l) {
  const xpDe = st.c.mod.atrasados.xpTotalDoNivel
  const nv = Math.floor(treinadorEfetivo().nivel || 0)
  const prox = Math.ceil((nv + 1) / 100) * 100
  const horasNivel = nv >= 1 && l.xpTreinadorH > 0 ? (xpDe(prox) - xpDe(nv)) / l.xpTreinadorH : null
  const ovosDia = l.fragOvoH > 0 ? (l.fragOvoH * 24) / (st.c.mod.ovo.CUSTO_FRAGMENTOS_OVO_SHINY || 10) : 0
  const pedra = l.pedrasH[0]
  const luta = Math.max(0, l.ttk), andar = Math.max(0, l.morto)
  const fracLuta = luta + andar > 0 ? luta / (luta + andar) : 0
  const ritmo = el('div', { class: 'hn-kpi ritmo' }, [
    el('span', { class: 'hn-kpi-rot', html: `${svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>')}<span>Por abate</span>` }),
    el('b', { text: `${fmt2.format(l.porAbate)} s` }),
    el('span', { class: 'hn-barra', title: `luta ${fmt1.format(luta)} s · andando ${fmt1.format(andar)} s` }, [el('i', { style: `width:${Math.max(3, fracLuta * 100).toFixed(1)}%` })]),
    el('small', { text: `luta ${fmt1.format(luta)} s · andando ${fmt1.format(andar)} s` })
  ])
  const risco = l.umHit
    ? kpi('<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>', 'Risco', 'Morre de 1 golpe', 'o selvagem tira mais que a vida', 'ruim')
    : l.mortesH > 0.05
      ? kpi('<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>', 'Risco', `${fmt1.format(l.mortesH)} mortes/h`, `perde ${pct(1 - l.uptime, 0)} do tempo`, 'ruim')
      : kpi('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/>', 'Risco', 'Seguro', l.hitPct >= 0.05 ? `pior golpe: ${pct(Math.min(9.99, l.hitPct), 0)} da vida` : 'sem mortes esperadas', 'bom')
  const tiles = [
    ritmo,
    risco,
    kpi(ICONES.captura, 'Captura', l.capturasH > 0 ? `${fmt1.format(l.capturasH)}/h` : '—', l.capturasH > 0 ? `${pct(l.capturaChance, 2)} por bola` : 'sem bola'),
    kpi(icOrdem('shiny'), '1 shiny a cada', shinyCurto(l), l.shinyH > 0 ? `50% de chance em ${tempoCurto(Math.LN2 / l.shinyH)}` : ''),
    kpi('<path d="M3.5 8.5 12 4l8.5 4.5v7L12 20l-8.5-4.5z"/><path d="M3.5 8.5 12 13l8.5-4.5M12 13v7"/>', 'Drops', l.fragOvoH > 0 ? `${fmt2.format(ovosDia)} ovo/dia` : pedra ? `${fmt1.format(pedra.h)}/h` : '—', l.fragOvoH > 0 ? (pedra ? `${pedra.nome} ${fmt1.format(pedra.h)}/h` : 'fragmentos de ovo shiny') : pedra ? pedra.nome : 'nada nesta hunt'),
    kpi('<path d="M2.5 20.5 9 9.5l3.6 5.6 2.4-3.4 6.5 8.8z"/><path d="M15 11.7V3.5l4.5 1.8L15 7.1"/>', `Até o Nv ${fmtInt.format(prox)}`, horasNivel ? tempoCurto(horasNivel) : '—', `com ${curto(l.xpTreinadorH)} XP/h`)
  ]
  const fonte = [
    l.horasMedidas ? `ritmo medido em ${fmt1.format(l.horasMedidas)} h` : l.origem === 'medido' ? 'ritmo medido' : 'ritmo simulado',
    l.melhorGolpe ? `golpe principal ${l.melhorGolpe.nome}` : null,
    `efetividade ${fmt1.format(l.efetividade)}×`,
    l.aoe ? 'AoE calibrada' : null,
    `abates/h ${faixaTxt(l.kphFaixa) ?? ''}`
  ].filter(Boolean)
  const q = new URLSearchParams({ xph: String(Math.round(l.xpTreinadorH)), hunt: l.nome })
  if (nv >= 1) q.set('nivel', String(nv))
  const minha = st.op.minhaHunt === l.slug
  const btMinha = el('button', { type: 'button', class: `botao pequeno vazado hn-acao${minha ? ' ativa' : ''}`, html: `${svg('<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>')}<span>${minha ? 'É a sua hunt' : 'Minha hunt atual'}</span>` })
  btMinha.addEventListener('click', () => { st.op.minhaHunt = minha ? '' : l.slug; salvar(); render() })
  const btNivel = el('a', { class: 'botao pequeno vazado hn-acao', href: `../nivel/#${q}`, 'data-goatcounter-click': 'hunt-ir-nivel', 'data-goatcounter-title': 'hunt-ir-nivel', html: `${svg('<path d="M2.5 20.5 9 9.5l3.6 5.6 2.4-3.4 6.5 8.8z"/><path d="M15 11.7V3.5l4.5 1.8L15 7.1"/>')}<span>Calcular no Nível</span>` })
  return el('div', { class: 'hn-det' }, [
    el('div', { class: 'hn-kpis' }, tiles),
    el('div', { class: 'hn-det-pe' }, [
      el('p', { class: 'hn-det-fonte', title: [...l.notas, `Espécies: ${l.especies.map((e) => `${e.nome} ${pct(e.w, 0)}`).join(', ')}`].join(' · ') }, [selo(l), el('span', { text: fonte.join(' · ') })]),
      el('div', { class: 'hn-acoes' }, [btNivel, btMinha])
    ])
  ])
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

function salvarParaNivel(r) {
  try {
    const e = motor.especie(st.pk.speciesId)
    const item = (l) => ({ nome: l.nome, nivel: l.nivel, xph: Math.round(l.xpTreinadorH) })
    const boas = r.linhas.filter((l) => !l.inviavel && l.liberada && l.xpTreinadorH > 0).sort((a, b) => b.xpTreinadorH - a.xpTreinadorH)
    const minha = r.linhas.find((l) => l.slug === st.op.minhaHunt && !l.inviavel && l.xpTreinadorH > 0)
    localStorage.setItem('pokepocket-hunt-nivel', JSON.stringify({ v: 1, em: Date.now(), pk: `${st.pk.shiny ? 'Shiny ' : ''}${e?.nome ?? ''}`, nivel: st.pk.level, minha: minha ? item(minha) : null, hunts: boas.slice(0, 8).map(item) }))
  } catch {}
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
  if (st.pk.ivsSupostos) avisos.push('Sem a ficha, os IVs são supostos (16). Cole a ficha para o número real.')
  aviso.hidden = !avisos.length
  aviso.className = 'hn-aviso'
  aviso.replaceChildren(...avisos.map((a) => el('p', { text: a })))
  const lista = filtradas()
  salvarParaNivel(r)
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
  const cfgDet = $('det-cfg')
  cfgDet.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.items || [])].some((i) => i.type.startsWith('image/'))) { e.preventDefault(); cfgDet.classList.add('soltar') } })
  cfgDet.addEventListener('dragleave', () => cfgDet.classList.remove('soltar'))
  cfgDet.addEventListener('drop', (e) => {
    const f = e.dataTransfer?.files?.[0]
    cfgDet.classList.remove('soltar')
    if (!f?.type.startsWith('image/')) return
    e.preventDefault()
    e.stopPropagation()
    cfgDet.open = true
    lerBonusDoJogo(f)
  })
  $('bonus-dica').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation() })
  $('bonus-ler-cab').addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
  })
  $('pk-colar').addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.read) {
        const itens = await navigator.clipboard.read()
        for (const it of itens) {
          if (!it.types.includes('text/plain')) continue
          const t = await (await it.getType('text/plain')).text()
          if (t.trim()) return lerTexto(t)
        }
        for (const it of itens) {
          const tipo = it.types.find((t) => t.startsWith('image/'))
          if (tipo) return lerImagemQualquer(await it.getType(tipo))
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
  $('pk-arquivo').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) lerImagemQualquer(f); e.target.value = '' })
  $('pk-busca').addEventListener('input', buscarEspecie)
  const jn = $('jog-nick')
  jn.addEventListener('focus', () => { indiceJog() }, { once: true })
  jn.addEventListener('input', () => { clearTimeout(sugerirJogador.t); sugerirJogador.t = setTimeout(sugerirJogador, 120) })
  jn.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { $('jog-sugestoes').hidden = true; return }
    if (e.key !== 'Enter') return
    e.preventDefault()
    const primeiro = $('jog-sugestoes').querySelector('.hn-jog-sug')
    if (primeiro && !$('jog-sugestoes').hidden) primeiro.click()
    else if (jn.value.trim()) escolherJogador(jn.value.trim())
  })
  document.addEventListener('click', (e) => { if (!e.target.closest?.('.hn-jog-busca')) $('jog-sugestoes').hidden = true })
  $('copiar-link').addEventListener('click', copiarLink)
  $('pk-trocar').addEventListener('click', () => { $('pk-entrada').hidden = false; $('pk-id').hidden = true; $('pk-trocar').hidden = true; $('pk-ficha').focus() })
  $('busca-hunt').addEventListener('input', () => { st.mostrar = PASSO_LISTA; render() })
  $('mais').addEventListener('click', () => { st.mostrar += PASSO_LISTA; render() })
  document.addEventListener('paste', (e) => {
    if (!st.c) return
    const alvo = e.target
    const img = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'))
    if (img) { e.preventDefault(); lerImagemQualquer(img.getAsFile()); return }
    if (alvo?.closest?.('input, textarea, select') && alvo.id !== 'pk-ficha') return
    const t = e.clipboardData?.getData('text')
    if (t && pareceBonus(t)) { e.preventDefault(); lerBonusDoJogo(t); return }
    if (t && alvo?.id !== 'pk-ficha') { e.preventDefault(); lerTexto(t) }
  })
  const zona = document.querySelector('.hn-pk')
  zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('soltar') })
  zona.addEventListener('dragleave', () => zona.classList.remove('soltar'))
  zona.addEventListener('drop', (e) => { e.preventDefault(); zona.classList.remove('soltar'); const f = e.dataTransfer?.files?.[0]; if (f?.type.startsWith('image/')) lerImagemQualquer(f) })
  window.addEventListener('hashchange', () => { if (st.c && /k=/.test(location.hash)) lerTexto(location.hash) })
}

function progresso(p, texto) {
  const f = typeof p === 'number' ? p : null
  if (f != null) $('carga-barra').style.width = `${Math.max(8, Math.min(90, f * 90)).toFixed(1)}%`
  if (texto) $('carga-txt').textContent = texto
}

const b64url = (txt) => btoa(String.fromCharCode(...new TextEncoder().encode(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const deB64url = (t) => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0)))
const CHAVES_LINK = { b: 'bike', v: 'vip', p: 'pocao', g: 'boostGuild', s: 'sacrificio', gp: 'guildPos', x: 'xpBoost', xk: 'xpBoostPokemon', t: 'twitch', kk: 'kick', l: 'lootBoost', cb: 'captureBoost', sl: 'shinyLure', lc: 'liveCaptura', bo: 'bola', po: 'podio', aa: 'atrasadosAlvo', ab: 'atrasadosBoost', so: 'soLiberadas', sm: 'semMortes', re: 'regiao' }

function melhorDoCriterio() {
  const ord = ORDENS.find((o) => o.id === st.op.ordem) ?? ORDENS[0]
  const l = filtradas().find((x) => !x.inviavel && !perigosa(x)) ?? null
  if (!l) return null
  const valor = ord.id === 'shiny' ? `1 a cada ${tempoCurto(1 / l.shinyH)}` : ord.id === 'ovo' ? `${fmt2.format(l.fragOvoH)} frag./h` : ord.id === 'cap' ? `${fmt1.format(l.capturasH)} capturas/h` : ord.id === 'coins' ? `${curto(l.coinsLiqH)} coins/h` : `${curto(l.xpPokemonH)} XP/h`
  return { l, ord, valor }
}

function payloadLink() {
  const c = {}
  for (const [k, campo] of Object.entries(CHAVES_LINK)) {
    const v = st.op[campo]
    if (v === PADRAO[campo] || v === '' || v == null) continue
    c[k] = typeof v === 'boolean' ? +v : v
  }
  const prey = (st.op.prey || []).filter((x) => x?.pk).map((x) => [x.pk, x.bonus, x.est])
  if (prey.length) c.pr = prey
  if (st.op.minhaHunt) c.mh = st.op.minhaHunt
  const m = melhorDoCriterio()
  const e = motor.especie(st.pk.speciesId)
  return { k: codificarCompacto({ hoje: st.pk, sim: st.pk }), c, o: st.op.ordem, r: { p: `${st.pk.shiny ? 'Shiny ' : ''}${e?.nome ?? ''}`, n: st.pk.level, h: m ? `${m.l.nome} (Nv ${fmtInt.format(m.l.nivel)})` : '', v: m?.valor ?? '' } }
}

function aplicarLink(token) {
  let d = null
  try { d = JSON.parse(deB64url(token)) } catch { return false }
  if (!d?.k) return false
  let pk = null
  try { pk = decodificarCompacto(d.k)?.hoje } catch {}
  if (!pk?.speciesId) return false
  st.op = { ...PADRAO, bola: st.op.bola }
  const c = d.c && typeof d.c === 'object' && !Array.isArray(d.c) ? d.c : {}
  for (const [k, campo] of Object.entries(CHAVES_LINK)) {
    if (!(k in c)) continue
    const tipo = typeof PADRAO[campo]
    const v = c[k]
    if (tipo === 'boolean') st.op[campo] = !!v
    else if (tipo === 'number' && Number.isFinite(Number(v))) st.op[campo] = Number(v)
    else if (tipo === 'string' && (typeof v === 'string' || typeof v === 'number')) st.op[campo] = String(v).slice(0, 40)
    else if (PADRAO[campo] === null && (v === null || Number.isFinite(Number(v)))) st.op[campo] = v === null ? null : Number(v)
  }
  if (Array.isArray(c.pr)) c.pr.slice(0, 2).forEach((item, i) => {
    if (!Array.isArray(item)) return
    const [p, bonus, est] = item
    st.op.prey[i] = { pk: Number(p) || null, bonus: typeof bonus === 'string' && BONUS_PREY[bonus] ? bonus : 'dano', est: Math.min(5, Math.max(1, Number(est) || 1)) }
  })
  st.op.minhaHunt = typeof c.mh === 'string' ? c.mh.slice(0, 80) : ''
  if (ORDENS.some((o) => o.id === d.o)) st.op.ordem = d.o
  definirPk(pk, 'link')
  status('Cálculo aberto pelo link compartilhado.', 'ok')
  try { history.replaceState(null, '', location.pathname + location.search) } catch {}
  return true
}

const linksFeitos = new Map()
const comPrazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), ms))])

async function imagemDoLink(dados) {
  const { desenharCartaoHunt } = await import('./cartao-hunt.js')
  const m = melhorDoCriterio()
  const e = motor.especie(st.pk.speciesId)
  const lt = st.pk.shiny && e?.lookShiny != null ? e.lookShiny : e?.looktype
  const principal = m?.l.especies.slice().sort((a, b) => b.w - a.w)[0]
  const lh = principal ? motor.especie(principal.id)?.looktype : null
  const pot = ['', 'P1', 'P2', 'P3', 'P4', 'P5'][st.pk.potencia] || ''
  const b = st.r?.bonus
  const bola = (st.c.consts.bolas ?? []).find((x) => x.id === Number(st.op.bola))
  return desenharCartaoHunt({
    nome: e?.nome ?? dados.r.p, shiny: !!st.pk.shiny, sub: `Nv ${fmtInt.format(st.pk.level)} · ${pot}${st.pk.tmElemental ? ' · Z-Move' : ''}${st.pk.tmAoe ? ' · AoE' : ''}`,
    spritePk: lt != null ? new URL(`../calculadora/jogo/sprites-png/${lt}.png`, import.meta.url).href : null,
    spriteHunt: lh != null ? new URL(`../calculadora/jogo/sprites-png/${lh}.png`, import.meta.url).href : null,
    criterio: `Melhor hunt para ${m?.ord.rot ?? 'XP'}`, hunt: m?.l.nome, huntSub: m ? `Nv ${fmtInt.format(m.l.nivel)} · ${REGIOES[m.l.regiao] || ''}` : '',
    rotuloValor: m?.ord.id === 'shiny' ? '1 shiny a cada' : m?.ord.id === 'ovo' ? 'Fragmento de ovo' : m?.ord.id === 'cap' ? 'Capturas por hora' : m?.ord.id === 'coins' ? 'Coins líquido por hora' : 'XP por hora',
    valor: m ? (m.ord.id === 'shiny' ? tempoCurto(1 / m.l.shinyH) : m.ord.id === 'ovo' ? `${fmt2.format(m.l.fragOvoH)}/h` : m.ord.id === 'cap' ? `${fmt1.format(m.l.capturasH)}/h` : m.ord.id === 'coins' ? curto(m.l.coinsLiqH) : curto(m.l.xpPokemonH)) : '—',
    valorSub: m ? (m.ord.id === 'xp' ? `faixa ${faixaTxt(m.l.xpFaixa) ?? ''}` : `${curto(m.l.xpPokemonH)} XP/h`) : '',
    valor2: m ? curto(m.l.kph) : '—', valor2Sub: m ? (m.l.origem === 'medido' ? 'ritmo medido em jogo' : 'ritmo simulado') : '',
    rodape: [`Bike ${BIKES.find((x) => x.id === st.op.bike)?.rotulo.toLowerCase() ?? ''}`, b ? `XP ${pctBonus(b.pokemon)}` : null, bola?.nome ?? 'sem bola', diaAtivo() ? `dia ${NOME_TIPO[diaAtivo().tipo] ?? ''}` : null].filter(Boolean).join(' · ')
  })
}

async function linkCurto() {
  const dados = payloadLink()
  const token = `H${document.documentElement.dataset.isolado ? 'i' : 'o'}_${b64url(JSON.stringify(dados))}`
  if (linksFeitos.has(token)) return linksFeitos.get(token)
  const longo = `${PREVIA}/p/${token}`
  const tarefa = (async () => {
    try {
      const r = await comPrazo(fetch(`${PREVIA}/s`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: token }), 5000)
      if (!r.ok) return longo
      const { id, temImagem } = await r.json()
      if (!/^[0-9A-Za-z]{7}$/.test(id || '')) return longo
      if (!temImagem) {
        const img = await comPrazo(imagemDoLink(dados), 15000).catch(() => null)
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

let timerLinkOk = 0
async function copiarLink() {
  const bt = $('copiar-link')
  if (!st.pk || !st.r?.linhas) return
  bt.classList.add('gerando')
  const texto = linkCurto()
  let ok = false
  try {
    if (typeof ClipboardItem === 'function' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': texto.then((t) => new Blob([t], { type: 'text/plain' })) })])
      ok = true
    }
  } catch {}
  if (!ok) { try { await navigator.clipboard.writeText(await texto); ok = true } catch {} }
  bt.classList.remove('gerando')
  const aviso = $('link-ok')
  aviso.textContent = ok ? 'Link copiado' : await texto
  aviso.classList.toggle('erro', !ok)
  clearTimeout(timerLinkOk)
  timerLinkOk = setTimeout(() => { aviso.textContent = '' }, ok ? 2500 : 15000)
}

async function carregarServidor() {
  const t = Math.floor(Date.now() / 60000)
  const urls = [`${RAW_SERVIDOR_RAMO}?t=${t}`, new URL('dados/servidor.json', import.meta.url).href]
  const lidos = await Promise.all(urls.map((u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)))
  return lidos.filter((j) => j && (j.dia || j.evento)).sort((a, b) => (b.em || 0) - (a.em || 0))[0] ?? null
}

let timerServidor = 0
function agendarServidor() {
  clearTimeout(timerServidor)
  const agora = Date.now()
  const viradas = [st.servidor?.dia?.fim, st.servidor?.evento?.terminaEm].map(Number).filter((t) => t > agora)
  const espera = diaAtivo() ? Math.min(...viradas, agora + 3600000) - agora + 60000 : 5 * 60000
  timerServidor = setTimeout(async () => {
    const novo = await carregarServidor()
    if (novo) st.servidor = novo
    montarConfig()
    resumos()
    agendar(0)
    agendarServidor()
  }, Math.max(30000, espera))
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
  st.servidor = await carregarServidor()
  agendarServidor()
  montarConfig(); montarOrdem(); montarFiltros()
  ligar()
  const doLink = location.hash
  const h = /[#&]h=([A-Za-z0-9_-]+)/.exec(doLink)
  let aplicou = false
  try { aplicou = !!(h && aplicarLink(h[1])) } catch { st.op = { ...PADRAO, bola: st.op.bola } }
  if (aplicou) { montarConfig(); montarOrdem(); montarFiltros() }
  else if (/k=/.test(doLink)) await lerTexto(doLink)
  else if (st.pk) { if (!motor.especie(st.pk.speciesId)) st.pk = null; mostrarPk() }
  resumos()
  agendar(0)
}

$('carga-tentar').addEventListener('click', () => location.reload())
iniciar()
