import { criarCena, LARGURA, ALTURA } from './cenas.js?v=6'
const LOCAL = new URLSearchParams(location.search).get('dados') === 'local'
const BASE = LOCAL ? '/jogteste/' : 'https://raw.githubusercontent.com/iampiscis/pokepocketferramentas/jogadores/'
const QUANTOS = 20

const $ = (id) => document.getElementById(id)
const fmt = new Intl.NumberFormat('pt-BR')
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const IC = {
  azarados: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.6 3.8M6.6 6.6C4.4 8 3 10.2 2.5 12c1 2.5 4.5 7 9.5 7 1.8 0 3.4-.6 4.8-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  sortudos: '<path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(90 12 12)"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(180 12 12)"/><path d="M12 12C10.2 11 8.6 9.7 8.6 8a1.7 1.7 0 0 1 3.4-.5 1.7 1.7 0 0 1 3.4.5c0 1.7-1.6 3-3.4 4z" transform="rotate(270 12 12)"/><path d="M12 12c.8 3.2 2.4 6 5 8.5"/>'
}
const escolha = { azarados: 0, sortudos: 0 }
let indice = null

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

const nv = (x) => (x ? `Nv ${fmt.format(x)}` : '—')
const pct = (a, b) => `${fmt.format(Math.round((100 * a) / b))}%`

function secoes() {
  const d = indice?.destaques || {}
  const lidos = indice?.registroShinies?.jogadores ? `${fmt.format(indice.registroShinies.jogadores)} jogadores lidos até agora · ` : ''
  return [
    { id: 'azarados', nome: 'Azarados', opcoes: [
      ['Mais vistos sem captura', (d.semCaptura || []).map(([n, v, l]) => [n, nv(l), fmt.format(v)]), ['Nível', 'Vistos'], `${lidos}nenhum shiny capturado`],
      ['Maior nível sem captura', (d.semCapturaNivel || []).map(([n, l, v]) => [n, fmt.format(v), nv(l)]), ['Vistos', 'Nível'], `${lidos}nenhum shiny capturado`]
    ] },
    { id: 'sortudos', nome: 'Sortudos', opcoes: [
      ['Maior taxa', (d.maiorTaxa || []).map(([n, c, v]) => [n, `${fmt.format(c)} de ${fmt.format(v)}`, pct(c, v)]), ['Capturados', 'Taxa'], `${lidos}pelo menos 50 shinies vistos`],
      ['Mais capturados', (d.maisCapturados || []).map(([n, c]) => [n, null, fmt.format(c)]), [null, 'Capturados'], 'Shinies capturados que ainda existem no jogo']
    ] }
  ]
}

const CENAS = {
  sortudos: [{ id: 'dupla', nome: 'Dois lendários numa pokébola só' }, { id: 'trevo', nome: 'Trevo de quatro folhas' }, { id: 'pote', nome: 'Pote de ouro no arco-íris' }],
  azarados: [{ id: 'rattata', nome: 'Nem um Rattata shiny' }, { id: 'chuva', nome: 'Nuvem de chuva particular' }, { id: 'murkrow', nome: 'Murkrow cruzou o caminho' }]
}

function cena(tipo, pos, linha) {
  const c = CENAS[tipo][pos]
  if (!linha) return null
  const [nick, , v] = linha
  const o = indice?.destaques?.roupas?.[nick]
  const tela = el('canvas', { class: 'sc-tela', width: LARGURA, height: ALTURA, role: 'img', 'aria-label': `${nick}: ${c.nome}` })
  criarCena(tela, c.id, o ? `${BASE}o/${o}.png` : null)
  return el('a', { class: `sc-cel sc-p${pos + 1}`, href: `../jogadores/#${encodeURIComponent(nick)}`, title: `Ver ${nick} em Jogadores` }, [
    el('span', { class: 'sc-palco' }, [tela]),
    el('span', { class: 'sc-legenda', text: c.nome }),
    el('span', { class: 'sc-quem' }, [el('span', { class: 'jg-dest-n', text: String(pos + 1) }), el('b', { text: nick }), el('span', { class: 'sc-v', text: v })])
  ])
}

function palco(tipo, linhas) {
  const l = (linhas || []).slice(0, 3)
  if (!l.length) return null
  return el('div', { class: `sc-linha sc-${tipo}` }, [1, 0, 2].map((i) => cena(tipo, i, l[i])))
}

function tabela(linhas, [rotSec, rotV]) {
  const l = (linhas || []).slice(0, QUANTOS)
  if (!l.length) return el('p', { class: 'jg-nada', text: 'Sem dados ainda.' })
  return el('div', { class: 'jg-sorte-tab' }, [
    el('div', { class: 'jg-sorte-cab', 'aria-hidden': 'true' }, [el('span', { text: '#' }), el('span', { text: 'Jogador' }), el('span', { text: rotSec || '' }), el('span', { text: rotV })]),
    el('ol', { class: 'jg-sorte-lista' }, l.map(([nick, sec, v], i) => el('li', {}, [
      el('a', { class: `jg-sorte-linha${i < 3 ? ' podio' : ''}`, href: `../jogadores/#${encodeURIComponent(nick)}`, title: `Ver ${nick} em Jogadores` }, [
        el('span', { class: 'jg-dest-n', text: String(i + 1) }),
        el('span', { class: 'jg-dest-nick', text: nick }),
        el('span', { class: 'jg-sorte-sec', text: sec ?? '' }),
        el('b', { class: 'jg-sorte-v', text: v })
      ])
    ])))
  ])
}

function secao(s) {
  const k = escolha[s.id] ?? 0
  const [, linhas, cols, nota] = s.opcoes[k] || s.opcoes[0]
  return el('article', { class: `jg-dest jg-sorte ${s.id}` }, [
    el('header', { class: 'jg-dest-cab' }, [el('span', { class: 'jg-dest-ic', html: svg(IC[s.id]) }), el('h3', { text: s.nome }), el('small', { text: `Top ${QUANTOS}` })]),
    el('div', { class: 'jg-dest-seg seg', role: 'group', 'aria-label': s.nome }, s.opcoes.map(([nome], i) => el('button', { type: 'button', 'aria-pressed': String(i === k), text: nome, onclick: () => { escolha[s.id] = i; pintar() } }))),
    palco(s.id, linhas),
    tabela(linhas, cols),
    nota ? el('p', { class: 'jg-dest-nota', text: nota }) : null
  ])
}

function pintar() {
  const em = indice?.em ? new Date(indice.em) : null
  $('sorte-fonte').textContent = `Vistos: perfil do jogo · capturados: registro de shinies do jogo, desde o começo (só os que ainda existem)${em ? ` · atualizado ${em.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${em.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}`
  $('sorte-grade').replaceChildren(...secoes().map(secao))
}

async function carregar() {
  $('carga').classList.remove('falhou')
  $('carga-erro').hidden = true
  $('carga-barra').style.width = '30%'
  try {
    const r = await fetch(`${BASE}indice.json?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-cache' })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    indice = await r.json()
  } catch {
    $('carga').classList.add('falhou')
    $('carga-txt').textContent = 'Não deu para carregar'
    $('carga-erro-txt').textContent = 'Os dados não responderam. Tente de novo em instantes.'
    $('carga-erro').hidden = false
    return
  }
  $('carga-barra').style.width = '100%'
  $('carga').hidden = true
  $('sorte').hidden = false
  pintar()
}

$('carga-tentar').addEventListener('click', carregar)
carregar()
