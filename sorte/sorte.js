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

const ESTRELA = (x, y, r, c = '#fff6c9') => `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="${c}"/>`
const FOLHA = 'M0 0C-5.4-3-10.2-6.9-10.2-12a5.1 5.1 0 0 1 10.2-1.5A5.1 5.1 0 0 1 10.2-12C10.2-6.9 5.4-3 0 0z'
const TREVO = `${[0, 90, 180, 270].map((r) => `<path d="${FOLHA}" transform="rotate(${r})" fill="#51cf66" stroke="#2f9e44" stroke-width="1.2"/>`).join('')}<path d="M0 0c2 7 5 13 10 18" stroke="#2f9e44" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
const MOEDA = '<circle r="3.4" fill="#ffd34d" stroke="#e2a93f" stroke-width="1"/><path d="M0-1.6v3.2" stroke="#e2a93f" stroke-width="1"/>'
const SUSTO = '<g class="susto"><path d="M0-9v6" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/><circle cy="1" r="1.7" fill="#ffd34d"/></g>'
const GATO = '<path d="M-14 0c0-7 4-11 10-11h10c4 0 6-3 6-6l3 3 3-3c0 5-1 10-4 12v5H10l-1-5H0l-1 5h-4l-1-5c-3 0-5 2-6 5h-2z" fill="#111" stroke="#2b2326" stroke-width="1"/><path d="M-14-3c-5-1-8-5-7-10" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="13" cy="-12" r="1.3" fill="#ffd34d"/>'
const CHUVA = [0, 6, 12, 18, 24].map((x, i) => `<path d="M${x} 0v6" style="--d:${(i * 0.17).toFixed(2)}s"/>`).join('')
const NUVEM = '<circle cx="8" cy="5" r="8"/><circle cx="19" cy="0" r="10"/><circle cx="30" cy="6" r="7"/><rect x="0" y="5" width="38" height="8" rx="4"/>'
const CENAS = {
  sortudos: [
    { id: 'pote', nome: 'Pote de ouro no arco-íris', svg: (sp) => `
      <g fill="none" stroke-width="5">${['#ff6b6b', '#ffa94d', '#ffd34d', '#69db7c', '#4dabf7', '#9775fa'].map((c, i) => `<path d="M${30 + i * 5} 84A${44 - i * 5} ${44 - i * 5} 0 0 1 ${118 - i * 5} 84" stroke="${c}" opacity=".7"/>`).join('')}</g>
      <g transform="translate(96 0)"><ellipse cx="0" cy="72" rx="12" ry="3.5" fill="#ffd34d"/><path d="M-12 72h24l-3 11a4 4 0 0 1-4 3h-10a4 4 0 0 1-4-3z" fill="#2b2326"/><path d="M-12 72h24" stroke="#4a3d42" stroke-width="2.5" stroke-linecap="round"/></g>
      ${[1, 2, 3].map((i) => `<g class="moeda m${i}">${MOEDA}</g>`).join('')}
      ${sp}
      <g class="brilho b1">${ESTRELA(0, 0, 3.5)}</g><g class="brilho b2">${ESTRELA(0, 0, 2.6)}</g>` },
    { id: 'trevo', nome: 'Trevo de quatro folhas', svg: (sp) => `
      <path d="M0 86h120" stroke="rgba(81,207,102,.25)" stroke-width="2"/>
      ${[12, 26, 100, 112].map((x) => `<path d="M${x} 86l-2-5M${x} 86l1-6M${x} 86l3-4" stroke="#2f9e44" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
      ${sp}
      <g class="trevo"><g class="trevo-giro">${TREVO}</g></g>
      <g class="brilho b1">${ESTRELA(0, 0, 3.2)}</g><g class="brilho b2">${ESTRELA(0, 0, 2.4)}</g>` },
    { id: 'estrela', nome: 'Desejo na estrela cadente', svg: (sp) => `
      <g class="ceu">${ESTRELA(14, 12, 1.6)}${ESTRELA(100, 22, 1.8)}${ESTRELA(110, 8, 1.4)}${ESTRELA(60, 6, 1.2)}</g>
      <g class="cadente"><path d="M-44 -12L-4 0" stroke="url(#sc-rastro)" stroke-width="3" stroke-linecap="round"/>${ESTRELA(0, 0, 6, '#ffe066')}</g>
      ${sp}
      <g class="desejo d1">${ESTRELA(0, 0, 3, '#ffe066')}</g><g class="desejo d2">${ESTRELA(0, 0, 2.2, '#fff6c9')}</g><g class="desejo d3">${ESTRELA(0, 0, 2.6, '#ffe066')}</g>` }
  ],
  azarados: [
    { id: 'bola', nome: 'Shiny fugiu da pokébola', svg: (sp) => `
      ${sp}
      <g class="bola"><g class="bola-giro"><path d="M-8 0a8 8 0 0 0 16 0z" fill="#f1f3f5"/><g class="tampa"><path d="M-8 0a8 8 0 0 1 16 0z" fill="#e03131"/></g><path d="M-8 0h16" stroke="#1d1015" stroke-width="2"/><circle r="2.6" fill="#f1f3f5" stroke="#1d1015" stroke-width="1.6"/></g></g>
      <g class="foge">${ESTRELA(0, 0, 6, '#ffe066')}${ESTRELA(-9, 7, 2.4)}</g>
      <g class="alerta">${SUSTO}</g>` },
    { id: 'chuva', nome: 'Nuvem de chuva particular', svg: (sp) => `
      <path d="M0 86h120" stroke="rgba(116,192,252,.18)" stroke-width="2"/>
      ${sp}
      <g class="nuvem"><g class="gotas" stroke="#74c0fc" stroke-width="2" stroke-linecap="round" transform="translate(6 12)">${CHUVA}</g><g fill="#5c5f66">${NUVEM}</g></g>
      <ellipse class="poca" cx="65" cy="87" rx="14" ry="2.4" fill="rgba(116,192,252,.35)"/>` },
    { id: 'gato', nome: 'Gato preto no caminho', svg: (sp) => `
      <path d="M0 87h120" stroke="rgba(255,233,163,.08)" stroke-width="2"/>
      ${sp}
      <g class="gato">${GATO}</g>
      <g class="alerta">${SUSTO}</g>` }
  ]
}

const SILHUETA = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="5" fill="#6b5a60"/><path d="M7 28c0-6 4-10 9-10s9 4 9 10z" fill="#6b5a60"/></svg>'
const SP_SILHUETA = '<g fill="#6b5a60"><circle cx="18" cy="11" r="6"/><path d="M7 36c0-8 5-13 11-13s11 5 11 13z"/></g>'

function cena(tipo, pos, linha) {
  const c = CENAS[tipo][pos]
  if (!linha) return null
  const [nick, , v] = linha
  const o = indice?.destaques?.roupas?.[nick]
  const img = o ? `<image class="sp-img" href="${BASE}o/${o}.png" x="0" y="0" width="38" height="38" preserveAspectRatio="xMidYMax meet"/>` : SP_SILHUETA
  const sp = `<g class="sp"><ellipse cx="19" cy="38" rx="12" ry="2.6" fill="rgba(0,0,0,.35)"/><g class="sp-corpo">${img}</g></g>`
  const fundo = el('span', { class: 'sc-fundo', html: `<svg class="cn cn-${c.id}" viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="sc-rastro" x1="0" x2="1"><stop offset="0" stop-color="#ffe066" stop-opacity="0"/><stop offset="1" stop-color="#ffe066"/></linearGradient></defs>${c.svg(sp)}</svg>` })
  const im = fundo.querySelector('image')
  if (im) im.addEventListener('error', () => { im.outerHTML = SP_SILHUETA })
  return el('a', { class: `sc-cel sc-p${pos + 1}`, href: `../jogadores/#${encodeURIComponent(nick)}`, title: `${c.nome} · ver ${nick} em Jogadores` }, [
    el('span', { class: 'sc-palco' }, [fundo]),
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
