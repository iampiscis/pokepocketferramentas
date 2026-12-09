const API = 'https://pokepocket-sugestoes.piscis.workers.dev'
const BASE = new URL('./', import.meta.url).href
const VISIVEIS = 3
const LIMITE_DIA = 3
const PREMIO = '100 diamantes'
const CHAVE_ENVIOS = 'pp-sugestoes-envios'
const CHAVE_VISTO = 'pp-novidades-visto'

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const IC = {
  novidades: svg('<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3 2"/>'),
  sugerir: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
  votacao: svg('<path d="M4 20.5h16"/><path d="M6.5 20.5v-6h4v6M10.5 20.5V9.5h4v11M14.5 20.5v-8h4v8"/>'),
  diamante: svg('<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>'),
  pessoa: svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>'),
  data: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  ferramenta: svg('<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16v4h4l5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>'),
  fechar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
}

const el = (tag, props = {}, filhos = []) => {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue
    if (k === 'class') e.className = v
    else if (k === 'text') e.textContent = v
    else if (k === 'html') e.innerHTML = v
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of [].concat(filhos)) if (f != null) e.append(f)
  return e
}
const fmtN = new Intl.NumberFormat('pt-BR')
const NOMES_PAG = { inicio: 'Início', calculadora: 'Calculadora', hunt: 'Onde caçar', nivel: 'Nível', tier: 'Tier PvP', posicionamento: 'Posicionamento', 'monte-seu-time': 'Monte seu time', farm: 'Top farm', shinies: 'Shinies', sorte: 'Sortudos & Azarados', jogadores: 'Jogadores' }
const semanaAtual = (agora = Date.now()) => {
  const fuso = 3 * 36e5
  const local = new Date(agora - fuso)
  const volta = (local.getUTCDay() - 3 + 7) % 7
  const ini = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - volta) + fuso
  return { ini, fim: ini + 7 * 864e5 }
}
const quandoFoi = (ms) => {
  const dia = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5)
  const n = dia(new Date()) - dia(new Date(ms))
  if (n <= 0) return 'hoje'
  if (n === 1) return 'ontem'
  if (n < 30) return `há ${n} dias`
  return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
}
const fmtData = (iso) => {
  const [, m, d] = String(iso).split('-')
  return d && m ? `${d}/${m}` : iso
}
const ler = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const gravar = (k, v) => { try { localStorage.setItem(k, v) } catch {} }

const folha = (href, marca) => {
  const ja = document.querySelector(`link[${marca}]`)
  if (ja) return ja._pronto || Promise.resolve()
  const l = el('link', { rel: 'stylesheet', href, [marca]: true })
  l._pronto = new Promise((ok) => { l.onload = ok; l.onerror = ok })
  document.head.append(l)
  return l._pronto
}
const cssNovidades = folha(`${BASE}novidades.css?v=11`, 'data-novidades')

let pop = null
let abas = {}
let paineis = {}
let carregado = false

function montar() {
  pop = el('dialog', { class: 'nv-pop', 'aria-labelledby': 'nv-pop-tit' })
  const fechar = el('button', { type: 'button', class: 'apoie-fechar nv-fechar', 'aria-label': 'Fechar', html: IC.fechar })
  fechar.addEventListener('click', () => pop.close())
  const lista = el('div', { class: 'nv-abas', role: 'tablist', 'aria-label': 'Novidades e sugestões' })
  for (const [id, nome] of [['novidades', 'Novidades'], ['sugerir', 'Sugerir'], ['votacao', 'Votação']]) {
    const b = el('button', { type: 'button', role: 'tab', id: `nv-aba-${id}`, 'aria-controls': `nv-p-${id}`, 'aria-selected': 'false', class: 'nv-aba', html: IC[id] }, [el('span', { text: nome })])
    b.addEventListener('click', () => mostrar(id))
    abas[id] = b
    lista.append(b)
    paineis[id] = el('div', { class: 'nv-painel', role: 'tabpanel', id: `nv-p-${id}`, 'aria-labelledby': `nv-aba-${id}`, hidden: true })
  }
  abas.votacao.hidden = true
  lista.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const vis = Object.values(abas).filter((b) => !b.hidden)
    const i = vis.indexOf(document.activeElement)
    if (i < 0) return
    const prox = vis[(i + (e.key === 'ArrowRight' ? 1 : -1) + vis.length) % vis.length]
    prox.focus()
    prox.click()
  })
  pop.append(el('h2', { id: 'nv-pop-tit', class: 'nv-oculto', text: 'Novidades e sugestões' }), fechar, lista, ...Object.values(paineis))
  pop.addEventListener('click', (e) => { if (e.target === pop) pop.close() })
  document.body.append(pop)
  paineis.novidades.append(el('p', { class: 'nv-vazio', text: 'Carregando' }))
  formulario(paineis.sugerir)
}

function mostrar(id) {
  if (abas[id]?.hidden) id = 'novidades'
  for (const [k, b] of Object.entries(abas)) {
    const sim = k === id
    b.setAttribute('aria-selected', String(sim))
    b.tabIndex = sim ? 0 : -1
    paineis[k].hidden = !sim
  }
  if (id === 'sugerir') setTimeout(() => paineis.sugerir.querySelector('textarea')?.focus({ preventScroll: true }), 60)
}

export function abrir(aba = 'novidades') {
  if (!pop) montar()
  mostrar(aba)
  if (!pop.open) pop.showModal()
  if (!carregado) {
    carregado = true
    versoes()
    ranking().then((tem) => { if (tem && aba === 'votacao') mostrar('votacao') })
  }
}

async function versoes() {
  const p = paineis.novidades
  try {
    const r = await fetch(`${BASE}novidades.json`, { cache: 'no-cache' })
    if (!r.ok) throw new Error()
    const vs = (await r.json()).versoes || []
    const lista = el('ol', { class: 'nv-versoes' }, vs.map((v, i) => el('li', { class: `nv-versao${i === 0 ? ' atual' : ''}`, hidden: i >= VISIVEIS }, [
      el('div', { class: 'nv-cab' }, [
        el('span', { class: 'nv-num', text: `v${v.versao}` }),
        el('b', { class: 'nv-tit', text: v.titulo }),
        el('time', { class: 'nv-data', datetime: v.data, text: fmtData(v.data) })
      ]),
      el('ul', { class: 'nv-itens' }, (v.itens || []).map((t) => el('li', { text: t })))
    ])))
    const ocultas = Math.max(0, vs.length - VISIVEIS)
    const mais = ocultas ? el('button', { type: 'button', class: 'nv-mais', text: `Ver as ${ocultas} anteriores` }) : null
    mais?.addEventListener('click', () => {
      lista.querySelectorAll('.nv-versao[hidden]').forEach((li) => { li.hidden = false })
      mais.remove()
    })
    const convite = el('a', { class: 'nv-convite nv-epic', href: EPIC.url, target: '_blank', rel: 'noopener' }, [
      el('img', { class: 'nv-epic-logo', src: `${BASE}epicsaga/logo.png`, alt: '', width: '160', height: '100' }),
      el('span', { class: 'nv-convite-txt' }, [el('b', { text: 'EpicSaga: pré-registro do beta' }), el('small', { text: `${epicQuando()} · grátis, no navegador` })]),
      el('span', { class: 'nv-convite-seta', html: svg('<path d="m9 6 6 6-6 6"/>') })
    ])
    p.replaceChildren(convite, lista, mais)
    if (vs[0]?.versao) {
      gravar(CHAVE_VISTO, vs[0].versao)
      document.querySelectorAll('a.nv-tem-novo').forEach((a) => a.classList.remove('nv-tem-novo'))
    }
  } catch {
    p.replaceChildren(el('p', { class: 'nv-vazio', text: 'Não deu para carregar agora. Tente de novo.' }))
    carregado = false
  }
}

const enviosHoje = () => {
  try {
    const agora = Date.now()
    return (JSON.parse(ler(CHAVE_ENVIOS)) || []).filter((t) => agora - t < 864e5)
  } catch { return [] }
}
const espera = (s) => {
  const m = Math.ceil(s / 60)
  if (m < 2) return 'em 1 minuto'
  if (m < 60) return `em ${m} minutos`
  const h = Math.ceil(m / 60)
  return h === 1 ? 'em 1 hora' : `em ${h} horas`
}
const pagina = () => {
  const p = location.pathname.split('/').filter(Boolean).pop()
  return p && p !== 'pokepocketferramentas' && p !== 'pokepocket' ? p.slice(0, 40) : 'inicio'
}

function formulario(p) {
  const texto = el('textarea', { name: 'texto', rows: '5', maxlength: '500', required: true, placeholder: 'Ex.: filtro por nível na lista de shinies' })
  const conta = el('span', { text: '0' })
  const nick = el('input', { name: 'nick', type: 'text', maxlength: '24', autocomplete: 'nickname', required: true, placeholder: 'Seu nick no PokeIdle' })
  const isca = el('input', { name: 'site', type: 'text', tabindex: '-1', autocomplete: 'off' })
  const botao = el('button', { type: 'submit', class: 'botao nv-enviar', text: 'Enviar' })
  const status = el('p', { class: 'nv-status', role: 'status', 'aria-live': 'polite' })
  const form = el('form', { class: 'nv-form', novalidate: true }, [
    el('p', { class: 'nv-premio', html: IC.diamante }, [el('span', {}, ['A melhor sugestão da semana ganha ', el('b', { text: PREMIO })])]),
    el('label', { class: 'nv-campo' }, [el('span', { text: 'Sua ideia' }), texto, el('small', { class: 'nv-conta' }, [conta, '/500'])]),
    el('label', { class: 'nv-campo' }, [el('span', {}, ['Nick no jogo ', el('em', { text: 'obrigatório, para receber o prêmio' })]), nick]),
    el('label', { class: 'nv-isca', 'aria-hidden': 'true' }, ['Site', isca]),
    botao,
    status,
    el('p', { class: 'nv-nota', text: 'Até 3 por dia. Só o autor lê; as melhores vão para votação.' })
  ])
  p.append(form)
  const aviso = (msg, tipo = '') => {
    status.textContent = msg
    status.className = `nv-status${tipo ? ` ${tipo}` : ''}`
  }
  const travar = () => {
    if (enviosHoje().length < LIMITE_DIA) return false
    botao.disabled = true
    aviso('Você já mandou 3 hoje. Volte amanhã.', 'info')
    return true
  }
  nick.addEventListener('input', () => { if (status.classList.contains('erro')) aviso('') })
  texto.addEventListener('input', () => {
    conta.textContent = fmtN.format(texto.value.length)
    if (status.classList.contains('erro')) aviso('')
  })
  nick.value = ler('pp-sugestoes-nick') || ''
  travar()
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    if (travar()) return
    const t = texto.value.trim()
    if (t.length < 10) {
      aviso('Escreva pelo menos 10 letras.', 'erro')
      texto.focus()
      return
    }
    if (nick.value.trim().length < 2) {
      aviso('Informe seu nick no jogo.', 'erro')
      nick.focus()
      return
    }
    botao.disabled = true
    aviso('Enviando')
    try {
      const r = await fetch(`${API}/enviar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ texto: t, nick: nick.value.trim(), pagina: pagina(), site: isca.value })
      })
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.ok) {
        gravar(CHAVE_ENVIOS, JSON.stringify([...enviosHoje(), Date.now()]))
        if (nick.value.trim()) gravar('pp-sugestoes-nick', nick.value.trim())
        texto.value = ''
        conta.textContent = '0'
        aviso('Recebida. Obrigado.', 'ok')
        if (!travar()) botao.disabled = false
        return
      }
      if (r.status === 429) aviso(`Limite atingido. Tente de novo ${espera(Number(j.espera) || 60)}.`, 'info')
      else if (r.status === 409) aviso('Essa ideia já chegou. Obrigado.', 'info')
      else if (j.erro === 'texto') aviso('Escreva de 10 a 500 letras, sem muitos links.', 'erro')
      else if (j.erro === 'nick') aviso('Informe seu nick no jogo, de 2 a 24 letras.', 'erro')
      else aviso('Não deu para enviar. Tente de novo.', 'erro')
    } catch {
      aviso('Sem conexão. Tente de novo.', 'erro')
    }
    botao.disabled = false
  })
}

const CHAVE_DISP = 'pp-voto-disp'
const CHAVE_DISP_OK = 'pp-voto-ok'
const TS_SITE = '0x4AAAAAAGcvAhsnlxCk6pmj'
let tsScript = null
const carregarTs = () => tsScript ||= new Promise((ok, falha) => {
  const sc = document.createElement('script')
  sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  sc.async = true
  sc.onload = () => ok(window.turnstile)
  sc.onerror = () => { tsScript = null; falha(new Error('ts')) }
  document.head.append(sc)
})
async function tokenTs(caixa) {
  const ts = await carregarTs()
  return new Promise((ok, falha) => {
    caixa.replaceChildren()
    caixa.hidden = false
    const alvo = document.createElement('div')
    caixa.append(alvo)
    const fim = (fn, v) => { try { ts.remove(alvo) } catch {} caixa.hidden = true; fn(v) }
    ts.render(alvo, { sitekey: TS_SITE, appearance: 'interaction-only', theme: 'dark', language: 'pt-br', callback: (t) => fim(ok, t), 'error-callback': () => fim(falha, new Error('ts')), 'timeout-callback': () => fim(falha, new Error('ts')) })
  })
}
const cabDisp = () => { const d = ler(CHAVE_DISP); return d ? { 'x-disp': d } : {} }
async function ranking() {
  let itens = []
  let semana = null
  try {
    const r = await fetch(`${API}/ranking`, { headers: cabDisp() })
    if (!r.ok) return false
    const j = await r.json()
    if (j.disp) gravar(CHAVE_DISP, j.disp)
    itens = j.itens || []
    semana = j.semana
  } catch { return false }
  if (!itens.length) return false
  const lista = el('ol', { class: 'nv-lista' })
  const resumo = el('div', { class: 'nv-vt-resumo' })
  const sem = semana?.ini ? semana : semanaAtual()
  const dm = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' })
  const faltam = Math.max(0, Math.ceil((sem.fim - Date.now()) / 864e5))
  const cabSemana = el('div', { class: 'nv-vt-semana' }, [
    el('span', { class: 'nv-vt-semana-ic', html: IC.data }),
    el('div', {}, [
      el('b', { text: `Semana de ${dm(sem.ini)} a ${dm(sem.fim - 1)}` }),
      el('small', { text: `Quarta a terça · ${faltam <= 1 ? 'encerra hoje' : `encerra em ${faltam} dias`}` })
    ])
  ])
  const desenhar = () => {
    const total = itens.reduce((t, s) => t + s.votos, 0)
    const maior = Math.max(1, ...itens.map((s) => s.votos))
    resumo.replaceChildren(
      el('span', { html: IC.votacao }, [el('b', { text: `${itens.length} ${itens.length === 1 ? 'ideia' : 'ideias'}` }), ` · ${fmtN.format(total)} ${total === 1 ? 'voto' : 'votos'}`]),
      el('span', { class: 'nv-vt-dica', text: 'A mais votada entra primeiro' })
    )
    lista.replaceChildren(...itens.map((s, i) => {
      const bt = el('button', { type: 'button', class: `nv-voto${s.meuVoto ? ' meu' : ''}`, 'aria-pressed': String(!!s.meuVoto), 'aria-label': `${s.meuVoto ? 'Tirar voto' : 'Votar'}: ${s.titulo}, ${s.votos} ${s.votos === 1 ? 'voto' : 'votos'}` }, [
        el('span', { class: 'nv-voto-ic', 'aria-hidden': 'true' }),
        el('b', { text: fmtN.format(s.votos) }),
        el('small', { text: s.meuVoto ? 'votado' : 'votar' })
      ])
      bt.addEventListener('click', () => votar(s, bt))
      const txt = s.texto ? el('p', { text: s.texto, title: s.texto }) : null
      txt?.addEventListener('click', () => txt.classList.toggle('aberto'))
      const data = s.em ? new Date(s.em).toLocaleDateString('pt-BR') : ''
      const cab = el('div', { class: 'nv-cab' }, [
        el('span', { class: `nv-quem${s.autor ? '' : ' anon'}`, html: IC.pessoa }, [s.autor ? el('b', { text: s.autor }) : 'Anônima']),
        s.em ? el('span', { class: 'nv-cab-info', title: `Sugerida em ${data}`, html: IC.data }, [quandoFoi(s.em)]) : null,
        NOMES_PAG[s.pagina] ? el('span', { class: 'nv-cab-info', title: `Sugerida na página ${NOMES_PAG[s.pagina]}`, html: IC.ferramenta }, [NOMES_PAG[s.pagina]]) : null
      ])
      return el('li', { class: `nv-item${i < 3 && s.votos > 0 ? ` nv-top${i + 1}` : ''}${s.meuVoto ? ' meu' : ''}` }, [
        el('span', { class: 'nv-pos', text: String(i + 1) }),
        el('div', { class: 'nv-item-txt' }, [
          cab,
          el('b', { class: 'nv-item-tit', text: s.titulo }),
          txt
        ]),
        bt,
        el('span', { class: 'nv-barra', 'aria-hidden': 'true' }, [el('i', { style: `width:${Math.round((s.votos / maior) * 100)}%` })])
      ])
    }))
  }
  const aviso = el('p', { class: 'nv-nota nv-voto-aviso', role: 'status', 'aria-live': 'polite' })
  const caixaTs = el('div', { class: 'nv-ts' })
  caixaTs.hidden = true
  const votar = async (s, bt, comTs = false) => {
    bt.disabled = true
    aviso.textContent = ''
    try {
      if (!ler(CHAVE_DISP)) { aviso.textContent = 'Não deu para liberar o voto nesta conexão hoje'; bt.disabled = false; return }
      const corpo = { id: s.id, voto: !s.meuVoto }
      if (corpo.voto && (comTs || !ler(CHAVE_DISP_OK))) {
        aviso.textContent = 'Conferindo que você não é um robô'
        try { corpo.ts = await tokenTs(caixaTs) } catch { aviso.textContent = 'Não deu para conferir agora, tente de novo'; bt.disabled = false; return }
        aviso.textContent = ''
      }
      const r = await fetch(`${API}/votar`, { method: 'POST', headers: { 'content-type': 'application/json', ...cabDisp() }, body: JSON.stringify(corpo) })
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.ok) {
        if (corpo.voto) gravar(CHAVE_DISP_OK, '1')
        s.votos = j.votos
        s.meuVoto = j.meuVoto
        desenhar()
        return
      }
      if (j.erro === 'robo' && !comTs) { try { localStorage.removeItem(CHAVE_DISP_OK) } catch {} return votar(s, bt, true) }
      if (j.erro === 'novo') {
        const seg = Math.max(1, Number(j.espera) || 30)
        aviso.textContent = `Seu voto entra em ${seg} s, pode deixar aberto`
        setTimeout(() => votar(s, bt, comTs), seg * 1000 + 300)
        return
      }
      if (j.erro === 'robo') aviso.textContent = 'Não deu para confirmar o voto, tente de novo'
      else if (j.erro === 'disp') { try { localStorage.removeItem(CHAVE_DISP); localStorage.removeItem(CHAVE_DISP_OK) } catch {} aviso.textContent = 'Feche e abra as Novidades para votar' }
      else if (j.erro === 'rede') aviso.textContent = 'Esta conexão já usou todos os votos nesta sugestão'
      else if (j.erro === 'nao_encontrado') aviso.textContent = 'A votação desta semana já encerrou'
      else if (j.erro === 'limite') aviso.textContent = `Muitas trocas de voto. Tente de novo ${espera(Number(j.espera) || 60)}`
      else aviso.textContent = 'Não deu para votar agora'
    } catch { aviso.textContent = 'Não deu para votar agora' }
    bt.disabled = false
  }
  desenhar()
  const outra = el('button', { type: 'button', class: 'nv-vt-outra', html: IC.sugerir }, [el('span', {}, [el('b', { text: 'Tem outra ideia?' }), ` A melhor da semana ganha ${PREMIO.replace(' ', '\u00a0')}`])])
  outra.addEventListener('click', () => mostrar('sugerir'))
  paineis.votacao.append(cabSemana, resumo, lista, caixaTs, aviso, outra)
  abas.votacao.hidden = false
  return true
}

let cv = null
const EPIC = { url: 'https://epicsaga.io/pre-registro', abre: Date.parse('2026-12-11T16:00:00-03:00') }
const epicQuando = () => (Date.now() < EPIC.abre ? 'Beta abre sexta, 11/12, às 16h' : 'Beta aberto')
const IC_EPIC = {
  heroi: svg('<path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  brilho: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m12 8 1.4 2.6L16 12l-2.6 1.4L12 16l-1.4-2.6L8 12l2.6-1.4z"/>'),
  data: IC.data
}

let cenaPronta = null
/** Carrega folhas, módulo e imagens da cena antes de abrir, para o anúncio não piscar sem estilo nem arte. */
export function prepararConvite() {
  return cenaPronta ||= Promise.all([
    cssNovidades,
    folha(`${BASE}epicsaga/cena.css?v=2`, 'data-epic-cena'),
    import(`${BASE}epicsaga/cena.js?v=2`).then(async (m) => { await m.prepara(); return m }),
    new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `${BASE}epicsaga/logo.png` })
  ]).then((r) => r[2])
}

export async function convite() {
  const m = await prepararConvite().catch(() => null)
  if (!cv) {
    cv = el('dialog', { class: 'nv-cv nv-epic-cv', 'aria-labelledby': 'nv-cv-tit' })
    const fechar = el('button', { type: 'button', class: 'apoie-fechar nv-fechar', 'aria-label': 'Fechar', html: IC.fechar })
    const ir = el('a', { class: 'botao nv-cv-ir', href: EPIC.url, target: '_blank', rel: 'noopener' }, [el('span', { text: 'Fazer meu pré-registro' }), el('span', { class: 'nv-epic-seta', html: svg('<path d="M7 17 17 7M9 7h8v8"/>') })])
    const depois = el('button', { type: 'button', class: 'nv-cv-depois', text: 'Agora não' })
    const palco = el('div', { class: 'nv-epic-palco' }, [el('img', { class: 'nv-epic-logo-cena', src: `${BASE}epicsaga/logo.png`, alt: 'EpicSaga', width: '160', height: '100' })])
    const cenaEl = el('div', { class: 'nv-epic-cena' })
    palco.prepend(cenaEl)
    let para = null
    cv.addEventListener('close', () => { para?.(); para = null })
    cv._cena = (m) => { if (!para && cv.open) para = m.cena(cenaEl) }
    const item = (ic, txt) => el('li', {}, [el('span', { class: 'nv-epic-ic', html: ic }), el('span', {}, txt)])
    cv.append(
      fechar,
      palco,
      el('div', { class: 'nv-cv-corpo' }, [
        el('span', { class: 'nv-cv-rot', text: 'Novo jogo · pré-registro aberto' }),
        el('h2', { id: 'nv-cv-tit', text: 'Conheça o EpicSaga' }),
        el('p', { text: 'Um jogo idle muito parecido com o que você já joga, na Grécia antiga, com os heróis do Epic Ballad.' }),
        el('ul', { class: 'nv-epic-itens' }, [
          item(IC_EPIC.heroi, ['Recrute heróis e capture ', el('b', { text: 'ecos' }), ' nas caçadas']),
          item(IC_EPIC.brilho, ['Formas brilhantes: a ', el('b', { class: 'nv-epic-prima', text: 'Prima' }), ', 1 em 24.000']),
          item(IC_EPIC.data, [el('b', { text: epicQuando() }), ' · grátis, no navegador'])
        ]),
        el('div', { class: 'nv-cv-acoes' }, [ir, depois])
      ])
    )
    fechar.addEventListener('click', () => cv.close())
    depois.addEventListener('click', () => cv.close())
    ir.addEventListener('click', () => cv.close())
    cv.addEventListener('click', (e) => { if (e.target === cv) cv.close() })
    document.body.append(cv)
  }
  if (!cv.open) { cv.showModal(); if (m) cv._cena(m) }
}
