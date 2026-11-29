import * as motor from '../calculadora/motor.js'

const LOCAL = new URLSearchParams(location.search).get('dados') === 'local'
const BASE = LOCAL ? '/jogteste/' : 'https://raw.githubusercontent.com/iampiscis/pokepocket/jogadores/'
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

function sprite(e, shiny, tam = 40) {
  const caixa = el('span', { class: 'jg-sprite', style: `width:${tam}px;height:${tam}px`, 'aria-hidden': 'true' })
  if (!st.motorPronto || !e) return caixa
  try {
    const esp = motor.especie(e)
    const lt = shiny && esp?.lookShiny != null ? esp.lookShiny : esp?.looktype
    if (lt != null) {
      const img = el('img', { src: `../calculadora/jogo/sprites-png/${lt}.png`, alt: '', loading: 'lazy', decoding: 'async' })
      img.addEventListener('error', () => img.remove(), { once: true })
      caixa.append(img)
    }
  } catch {}
  return caixa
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
    st.indice = await lerJson(`${BASE}indice.json?t=${Math.floor(Date.now() / 600000)}`)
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
  motor.carregar().then(() => { st.motorPronto = true; if (st.atual) pintarLista(); pintarDestaques() }).catch(() => {})
}

function pintarFonte() {
  const i = st.indice
  const data = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const min = Math.max(1, Math.round((Date.now() - i.em) / 60000))
  $('jg-fonte').textContent = `${fmt.format(i.jogadores.length)} jogadores · ${fmt.format(i.vendas)} vendas do Mercado desde ${data(i.desde)} · atualizado há ${min < 60 ? `${min} min` : `${Math.round(min / 60)} h`}`
}

function pintarDestaques() {
  const d = st.indice?.destaques || {}
  const card = (titulo, ic, lista, moeda) => el('article', { class: 'jg-dest' }, [
    el('h3', { class: 'jg-dest-cab', html: `<span class="jg-dest-ic">${svg(ic)}</span><span>${titulo}</span>` }),
    el('ol', { class: 'jg-dest-lista' }, (lista || []).slice(0, 8).map(([nick, v], i) => el('li', {}, [
      el('button', { type: 'button', class: 'jg-dest-linha', onclick: () => abrir(nick) }, [
        el('span', { class: `jg-dest-n${i < 3 ? ' top' : ''}`, text: String(i + 1) }),
        el('span', { class: 'jg-dest-nick', text: nick }),
        moeda ? valor(v, moeda) : el('span', { class: 'jg-dest-qtd', text: fmt.format(v) })
      ])
    ])))
  ])
  $('jg-destaques').replaceChildren(
    el('h2', { class: 'jg-tit', html: `<span class="jg-tit-ic">${svg(IC.topo)}</span>Destaques do Mercado` }),
    el('div', { class: 'jg-dest-grade' }, [
      card('Mais gastaram coins', IC.compra, d.compraCoins, 'g'),
      card('Mais receberam coins', IC.venda, d.vendaCoins, 'g'),
      card('Mais gastaram gemas', IC.compra, d.compraGemas, 'o'),
      card('Mais compras', IC.maior, d.maisCompras, null),
      card('Mais vendas', IC.maior, d.maisVendas, null),
      card('Mais shinies', IC.shiny, d.maisShinies, null)
    ])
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
    } else if (e.key === 'Escape') ul.hidden = true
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
      dados = await lerJson(`${BASE}j/${f}.json?t=${Math.floor(Date.now() / 600000)}`)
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
  const dois = (s) => el('span', { class: 'jg-kpi-dois' }, [s.g ? valor(s.g, 'g') : null, s.o ? valor(s.o, 'o') : null, !s.g && !s.o ? el('b', { text: '—' }) : null])
  const kpi = (ic, rot, corpo, sub) => el('div', { class: 'jg-kpi' }, [el('span', { class: 'jg-kpi-rot', html: `${svg(ic)}<span>${rot}</span>` }), corpo, sub ? el('small', { text: sub }) : null])
  const saldo = v.g - c.g
  const tudo = [...j.c, ...j.v, ...j.s].map((x) => x[0])
  const desde = tudo.length ? Math.min(...tudo) : null
  $('jg-perfil').replaceChildren(
    el('div', { class: 'jg-cab' }, [
      el('span', { class: 'jg-cab-ic', html: svg(IC.jogador) }),
      el('div', { class: 'jg-cab-txt' }, [el('h2', { text: j.n }), el('small', { text: desde ? `Atividade registrada desde ${new Date(desde).toLocaleDateString('pt-BR')}` : '' })]),
      el('button', { type: 'button', class: 'botao-leve jg-voltar', text: 'Ver destaques', onclick: () => { history.pushState(null, '', location.pathname + location.search); fecharPerfil() } })
    ]),
    el('div', { class: 'jg-kpis' }, [
      kpi(IC.compra, `Compras · ${fmt.format(j.c.length)}`, dois(c), 'gasto no Mercado'),
      kpi(IC.venda, `Vendas · ${fmt.format(j.v.length)}`, dois(v), 'recebido no Mercado'),
      kpi(IC.saldo, 'Saldo em coins', el('span', { class: `jg-saldo ${saldo >= 0 ? 'pos' : 'neg'}` }, [moedaIc('g'), el('b', { text: `${saldo >= 0 ? '+' : '−'}${curto(Math.abs(saldo))}` })]), 'vendas menos compras'),
      kpi(IC.maior, 'Maior compra', mc ? valor(mc[8], 'g') : el('b', { text: '—' }), mc ? `${mc[2]}${mc[3] ? ' shiny' : ''}` : ''),
      kpi(IC.maior, 'Maior venda', mv ? valor(mv[8], 'g') : el('b', { text: '—' }), mv ? `${mv[2]}${mv[3] ? ' shiny' : ''}` : ''),
      kpi(IC.shiny, 'Shinies capturados', el('b', { class: 'jg-kpi-num', text: fmt.format(j.s.length) }), st.indice?.shiniesDesde ? `desde ${new Date(st.indice.shiniesDesde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : '')
    ]),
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

function avaliacao(n) {
  if (!(n >= 0)) return el('span', { class: 'jg-nota vazia', text: '—' })
  const [, nome, cor] = faixa(n)
  return el('span', { class: 'jg-nota', style: `--c:${cor}`, title: `Nota ${fmt3.format(n)} de 10 (${nome})` }, [el('b', { text: fmt3.format(n) }), el('small', { text: nome })])
}

function pintarLista() {
  const lista = filtrada()
  const caixa = $('jg-lista')
  if (!caixa) return
  const shiny = st.aba === 's'
  const cab = el('div', { class: 'jg-linha jg-cabec' }, (shiny ? ['Captura', 'Pokémon', 'Avaliação', 'Qualidade', '', ''] : ['Data', 'Pokémon', 'Avaliação', 'Qualidade · IV', 'Preço', st.aba === 'c' ? 'Vendedor' : 'Comprador']).map((t) => el('span', { text: t })))
  const linhas = lista.slice(0, st.mostrar).map((x) => {
    const [dia, hora] = quando(x[0])
    if (shiny) {
      const [, e, nome, nivel, pot, nota, q] = x
      return el('div', { class: 'jg-linha' }, [
        el('span', { class: 'jg-quando' }, [el('b', { text: dia }), el('small', { text: hora })]),
        el('span', { class: 'jg-pk' }, [sprite(e, true), el('span', { class: 'jg-pk-txt' }, [el('b', { class: 'shiny', text: `${nome}` }), el('small', { text: `Nv ${fmt.format(nivel || 0)}${pot ? ` · P${pot}` : ''}` })])]),
        avaliacao(nota),
        el('span', { class: 'jg-q', text: q ? fmt3.format(q) : '—' }),
        el('span'), el('span')
      ])
    }
    const [, e, nome, sh, nivel, pot, nota, moeda, preco, outro, q, iv, ref] = x
    return el('div', { class: 'jg-linha' }, [
      el('span', { class: 'jg-quando' }, [el('b', { text: dia }), el('small', { text: hora })]),
      el('span', { class: 'jg-pk' }, [sprite(e, !!sh), el('span', { class: 'jg-pk-txt' }, [el('b', { class: sh ? 'shiny' : null, text: `${nome}` }), el('small', { text: `Nv ${fmt.format(nivel || 0)}${pot ? ` · P${pot}` : ''}${ref ? ` · +${ref}` : ''}` })])]),
      avaliacao(nota),
      el('span', { class: 'jg-q', text: [q ? fmt3.format(q) : null, iv ? `${iv}/192` : null].filter(Boolean).join(' · ') || '—' }),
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
