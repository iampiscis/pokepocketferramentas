;(() => {
  if (window.__ppRelato) return
  window.__ppRelato = true
  const RAIZ = (() => { try { return new URL('../', document.currentScript.src).href } catch { return new URL('/pokepocketferramentas/', location.href).href } })()
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
  const API = (() => {
    const o = LOCAL && new URLSearchParams(location.search).get('relatoApi')
    return o && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(o) ? o.replace(/\/$/, '') : 'https://pokepocket-sugestoes.piscis.workers.dev'
  })()
  const SPR = { mega: `${RAIZ}calculadora/jogo/sprites-png/80248.png`, meio: `${RAIZ}calculadora/jogo/sprites-png/60248.png`, mini: `${RAIZ}calculadora/jogo/sprites-png/60246.png` }
  const GG = { mega: `${RAIZ}assets/itens/gengar-mega.png`, meio: `${RAIZ}assets/itens/gengar-mega.png`, mini: `${RAIZ}assets/itens/gengar-tchau.png` }
  const K_FECHADO = 'pp-relato-fechado'
  const K_NICK = 'pp-relato-nick'
  const PAUSA_FECHADO = 7 * 864e5
  const MAX_PRINTS = 3
  const MAX_LADO = 1600
  const MAX_BYTES = 400 * 1024
  const ler = (k) => { try { return localStorage.getItem(k) } catch { return null } }
  const gravar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }
  const reduz = matchMedia('(prefers-reduced-motion: reduce)')
  const estreito = () => innerWidth < 700
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  const ENVIAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/></svg>'
  const IMG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/></svg>'
  const ELO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>'
  const pk = (q) => `<span class="rl-pk rl-${q}"></span>`

  const raiz = document.createElement('aside')
  raiz.className = 'rl'
  raiz.setAttribute('aria-label', 'Preço inesperado')
  raiz.innerHTML = `<div class="rl-cartao" role="group" aria-labelledby="rl-tit">
      <div class="rl-palco" aria-hidden="true"><span class="rl-chao"></span><span class="rl-etiqueta"><i></i>999 mil</span>${pk('mega')}${pk('meio')}<span class="rl-pk rl-mini"><i class="rl-olho"></i><i class="rl-olho rl-dir"></i><i class="rl-lagrima"></i><i class="rl-lagrima rl-dir"></i></span><span class="rl-flash"></span><span class="rl-gota"></span><span class="rl-pontos"><i></i><i></i><i></i></span></div>
      <p class="rl-tit" id="rl-tit">Preço não foi o esperado?</p>
      <div class="rl-txt">
        <ul class="rl-lista">
          <li>Vem de <b>vendas reais</b> do Mercado</li>
          <li>Poucas vendas, <b>menos precisão</b></li>
          <li><b>Bug no cálculo?</b> Mande o caso</li>
        </ul>
        <button type="button" class="rl-mandar">${ENVIAR}Mandar meu caso</button>
      </div>
      <button type="button" class="rl-fechar" aria-label="Recolher" title="Recolher">${X}</button>
    </div>
    <button type="button" class="rl-bola" aria-label="O preço não foi o esperado? Mandar meu caso" title="O preço não foi o esperado?" aria-expanded="false">${pk('mini')}<span class="rl-q" aria-hidden="true">?</span></button>`
  const cartao = raiz.querySelector('.rl-cartao')
  const bola = raiz.querySelector('.rl-bola')
  const palco = raiz.querySelector('.rl-palco')
  let modo = 'gg'
  const aplicarSprites = (el) => {
    const s = modo === 'tt' ? SPR : GG
    el.classList.toggle('rl-gg', modo === 'gg')
    el.style.setProperty('--rl-mega', `url("${s.mega}")`)
    el.style.setProperty('--rl-meio', `url("${s.meio}")`)
    el.style.setProperty('--rl-mini', `url("${s.mini}")`)
  }
  const carregar = (u) => new Promise((ok, nao) => { const i = new Image(); i.onload = () => (i.naturalWidth ? ok() : nao()); i.onerror = nao; i.src = u })
  const sprites = Promise.all(Object.values(SPR).map(carregar)).then(() => { modo = 'tt' }, () => Promise.all([GG.mega, GG.mini].map(carregar)).catch(() => {}))

  let aberto = false
  let doUsuario = false
  let jaAnimou = false
  let timerAnima = 0

  const animar = () => {
    clearTimeout(timerAnima)
    palco.classList.remove('rl-anima', 'rl-fim')
    if (reduz.matches) { palco.classList.add('rl-fim'); return }
    void palco.offsetWidth
    palco.classList.add('rl-anima')
  }
  const abrir = (usuario) => {
    aberto = true
    doUsuario = usuario
    raiz.classList.add('rl-aberto')
    raiz.classList.remove('rl-esconde')
    bola.setAttribute('aria-expanded', 'true')
    if (usuario || !jaAnimou) { jaAnimou = true; animar() }
    if (usuario) cartao.querySelector('.rl-mandar').focus({ preventScroll: true })
    agendar()
  }
  const recolher = (usuario) => {
    if (!aberto) return
    const tinhaFoco = raiz.contains(document.activeElement)
    aberto = false
    doUsuario = false
    raiz.classList.remove('rl-aberto')
    bola.setAttribute('aria-expanded', 'false')
    bola.classList.remove('rl-chega')
    void bola.offsetWidth
    bola.classList.add('rl-chega')
    if (usuario) gravar(K_FECHADO, String(Date.now()))
    if (tinhaFoco) bola.focus({ preventScroll: true })
    agendar()
  }

  const LIVRE = new Set(['HTML', 'BODY', 'MAIN', 'DIV', 'SECTION', 'DETAILS', 'ARTICLE', 'HEADER', 'FOOTER', 'UL', 'OL', 'FORM', 'NAV', 'ASIDE'])
  const temTexto = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
  const INTERATIVO = 'a, button, input, select, textarea, summary, label, [role="tab"], [tabindex], [contenteditable="true"]'
  const conteudo = (el) => !!el.closest(INTERATIVO) || (!!el.closest('#calc, .abre, #carga, .toast') && (!LIVRE.has(el.tagName) || temTexto(el)))
  const cobre = (w, h, dir, baixo) => {
    const x0 = innerWidth - dir - w
    const y0 = innerHeight - baixo - h
    for (const fx of [0.02, 0.26, 0.5, 0.74, 0.98]) for (const fy of [0.04, 0.35, 0.65, 0.96]) {
      const el = document.elementsFromPoint(x0 + w * fx, y0 + h * fy).find((e) => !raiz.contains(e))
      if (el && conteudo(el)) return true
    }
    return false
  }
  let quadro = 0
  let timerMostra = 0
  const checar = () => {
    quadro = 0
    if (!raiz.isConnected || document.querySelector('dialog[open]')) return
    const cs = getComputedStyle(raiz)
    const dir = parseFloat(cs.right) || 0
    const baixo = parseFloat(cs.bottom) || 0
    if (aberto) {
      if (!doUsuario && cobre(cartao.offsetWidth, cartao.offsetHeight, dir, baixo)) recolher(false)
      return
    }
    if (cobre(bola.offsetWidth, bola.offsetHeight, dir, baixo)) {
      clearTimeout(timerMostra)
      timerMostra = 0
      raiz.classList.add('rl-esconde')
    } else if (raiz.classList.contains('rl-esconde') && !timerMostra) {
      timerMostra = setTimeout(() => { timerMostra = 0; raiz.classList.remove('rl-esconde'); agendar() }, 260)
    }
  }
  const agendar = () => { if (!quadro) quadro = requestAnimationFrame(checar) }
  const posicionar = () => {
    if (estreito()) { raiz.style.removeProperty('--rl-dir'); return }
    const conteudoL = Math.min(1180, innerWidth - 32)
    const vao = (innerWidth - conteudoL) / 2
    const bolaW = 54
    raiz.style.setProperty('--rl-dir', `${Math.max(8, Math.min(24, vao >= bolaW + 8 ? (vao - bolaW) / 2 : 8))}px`)
  }

  bola.addEventListener('click', () => { raiz.classList.remove('rl-suave'); abrir(true) })
  raiz.querySelector('.rl-fechar').addEventListener('click', () => recolher(true))
  raiz.querySelector('.rl-mandar').addEventListener('click', () => abrirDialogo())
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberto && !document.querySelector('dialog[open]')) recolher(doUsuario) })
  document.addEventListener('pointerdown', (e) => {
    if (!aberto || !doUsuario || raiz.contains(e.target) || (dlg && dlg.contains(e.target))) return
    recolher(false)
  }, true)
  addEventListener('scroll', agendar, { passive: true })
  addEventListener('resize', () => { posicionar(); agendar() })
  new MutationObserver(agendar).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'class'] })

  const semOutroDialogo = () => new Promise((ok) => {
    const ver = () => (document.querySelector('dialog[open]') ? setTimeout(ver, 700) : ok())
    ver()
  })
  const esperarPokemon = () => new Promise((ok) => {
    if (window.ppCalc?.temPokemon?.()) return ok()
    addEventListener('pp-calc-pokemon', () => ok(), { once: true })
  })
  const iniciar = async () => {
    await sprites
    if (document.documentElement.dataset.isolado && ler('pp-convite-sugestao') !== new Date().toLocaleDateString('sv')) await new Promise((ok) => setTimeout(ok, 2400))
    await esperarPokemon()
    await new Promise((ok) => setTimeout(ok, 2000))
    await semOutroDialogo()
    raiz.classList.add('rl-suave')
    aplicarSprites(raiz)
    posicionar()
    document.body.append(raiz)
    const fechado = Number(ler(K_FECHADO)) || 0
    if (estreito() || Date.now() - fechado < PAUSA_FECHADO) {
      agendar()
      return
    }
    abrir(false)
  }
  const pronto = () => iniciar()
  if (document.readyState === 'complete') pronto()
  else addEventListener('load', pronto, { once: true })

  let dlg = null
  let prints = []
  let enviando = false

  const esperaTxt = (s) => {
    const m = Math.ceil(Math.max(1, Number(s) || 60) / 60)
    if (m < 2) return 'em 1 minuto'
    if (m < 60) return `em ${m} minutos`
    const h = Math.ceil(m / 60)
    return h === 1 ? 'em 1 hora' : `em ${h} horas`
  }
  const kb = (n) => `${Math.max(1, Math.round(n / 1024))} KB`

  const paraBlob = (canvas, q) => new Promise((ok) => canvas.toBlob((b) => ok(b), 'image/jpeg', q))
  const lerDataUrl = (blob) => new Promise((ok, nao) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = nao; r.readAsDataURL(blob) })
  const abrirImagem = async (file) => {
    if (typeof createImageBitmap === 'function') {
      try { return await createImageBitmap(file) } catch {}
    }
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return img
    } finally { setTimeout(() => URL.revokeObjectURL(url), 1000) }
  }
  const comprimir = async (file) => {
    const img = await abrirImagem(file)
    const w0 = img.width || img.naturalWidth
    const h0 = img.height || img.naturalHeight
    if (!w0 || !h0) throw new Error('imagem')
    let esc = Math.min(1, MAX_LADO / Math.max(w0, h0))
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    let blob = null
    for (let volta = 0; volta < 6; volta++) {
      canvas.width = Math.max(1, Math.round(w0 * esc))
      canvas.height = Math.max(1, Math.round(h0 * esc))
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      for (const q of [0.86, 0.76, 0.66, 0.56]) {
        blob = await paraBlob(canvas, q)
        if (blob && blob.size <= MAX_BYTES) break
      }
      if (blob && blob.size <= MAX_BYTES) break
      esc *= 0.78
    }
    img.close?.()
    if (!blob || blob.size > MAX_BYTES) throw new Error('grande')
    return { dados: await lerDataUrl(blob), bytes: blob.size, w: canvas.width, h: canvas.height }
  }

  const el = (tag, attrs = {}, html = '') => {
    const e = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v)
    if (html) e.innerHTML = html
    return e
  }

  const montarDialogo = () => {
    dlg = el('dialog', { class: 'rl-dlg', 'aria-labelledby': 'rl-dlg-tit' })
    dlg.innerHTML = `<form novalidate>
        <div class="rl-dlg-cab"><span class="rl-dlg-ic" aria-hidden="true">${pk('mini')}</span><h2 id="rl-dlg-tit">Mandar meu caso</h2><button type="button" class="rl-fechar" data-fechar aria-label="Fechar" title="Fechar">${X}</button></div>
        <p class="rl-aviso">Serve para <b>achar erro no cálculo</b>, não para revisar um pokémon. Sem resposta caso a caso: a correção vale para todos.</p>
        <label class="rl-campo"><span class="rl-rot">Nick no jogo <em>obrigatório</em></span><input type="text" name="nick" maxlength="24" autocomplete="nickname" spellcheck="false" placeholder="Seu nick no PokeIdle" required /></label>
        <label class="rl-campo"><span class="rl-rot">O que parece errado <em>obrigatório</em><span class="rl-conta" aria-hidden="true">0/1000</span></span><textarea name="texto" maxlength="1000" rows="4" placeholder="Ex.: Mesmo pokémon com nível maior ficou mais barato. Vendas parecidas no Mercado saíram por volta de X." required></textarea></label>
        <div class="rl-campo"><span class="rl-rot" id="rl-rot-prints">Prints <em>até 3, opcional</em></span>
          <div class="rl-zona" aria-labelledby="rl-rot-prints"><button type="button" class="rl-escolher">${IMG}Escolher imagem</button><span class="rl-zona-txt">ou cole com Ctrl+V, ou arraste aqui</span><input type="file" accept="image/*" multiple hidden /></div>
          <div class="rl-minis" role="list"></div>
        </div>
        <div class="rl-campo"><span class="rl-rot">Links da simulação <em>até 3, opcional</em></span>
          <div class="rl-links">
            <input type="url" name="link0" maxlength="600" inputmode="url" spellcheck="false" placeholder="https://..." aria-label="Link 1" />
            <input type="url" name="link1" maxlength="600" inputmode="url" spellcheck="false" placeholder="https://..." aria-label="Link 2" hidden />
            <input type="url" name="link2" maxlength="600" inputmode="url" spellcheck="false" placeholder="https://..." aria-label="Link 3" hidden />
            <button type="button" class="rl-usar">${ELO}Usar o link desta simulação</button>
          </div>
        </div>
        <input type="text" name="site" class="rl-isca" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <p class="rl-status" role="status" aria-live="polite"></p>
        <div class="rl-pe"><button type="button" class="rl-cancelar" data-fechar>Cancelar</button><button type="submit" class="rl-enviar">${ENVIAR}<span>Enviar</span></button></div>
      </form>
      <div class="rl-ok" hidden>
        <div class="rl-ok-palco" aria-hidden="true">${pk('mini')}<span class="rl-notas"><i>♪</i><i>♫</i><i>♪</i></span></div>
        <h2 tabindex="-1">Valeu, caso recebido</h2>
        <p>Ele vai para a fila de conferência do cálculo. Se for bug, a correção entra no modelo e vale para todos os pokémon parecidos.</p>
        <button type="button" class="rl-cancelar" data-fechar>Fechar</button>
      </div>`
    aplicarSprites(dlg)
    document.body.append(dlg)
    const f = dlg.querySelector('form')
    const nick = f.elements.nick
    const texto = f.elements.texto
    const conta = dlg.querySelector('.rl-conta')
    const arquivo = dlg.querySelector('input[type=file]')
    const zona = dlg.querySelector('.rl-zona')
    const usar = dlg.querySelector('.rl-usar')
    const links = [f.elements.link0, f.elements.link1, f.elements.link2]

    for (const b of dlg.querySelectorAll('[data-fechar]')) b.addEventListener('click', () => dlg.close())
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
    dlg.addEventListener('close', () => {
      if (!dlg.querySelector('.rl-ok').hidden) limpar()
      const alvo = aberto ? cartao.querySelector('.rl-mandar') : bola
      alvo.focus({ preventScroll: true })
      agendar()
    })
    texto.addEventListener('input', () => { conta.textContent = `${texto.value.length}/1000` })
    for (const c of [nick, texto, ...links]) c.addEventListener('input', () => { c.removeAttribute('aria-invalid'); if (dlg._erro === c) aviso('') })
    dlg.querySelector('.rl-escolher').addEventListener('click', () => arquivo.click())
    arquivo.addEventListener('change', () => { adicionar([...arquivo.files]); arquivo.value = '' })
    usar.addEventListener('click', () => {
      let link = ''
      try { link = window.ppCalc?.link?.() || '' } catch {}
      try { if (link) { const u = new URL(link); u.searchParams.delete('relatoApi'); link = u.href } } catch {}
      if (!link) { aviso('Calcule um pokémon primeiro para gerar o link.', 'info'); return }
      if (links.some((c) => c.value.trim() === link)) { aviso('Esse link já está na lista.', 'info'); return }
      const vazio = links.find((c) => !c.value.trim())
      if (!vazio) { aviso('Os 3 campos de link já estão preenchidos.', 'info'); return }
      vazio.value = link
      vazio.removeAttribute('aria-invalid')
      mostrarLinks()
      aviso('')
    })
    const mostrarLinks = () => links.forEach((c, i) => { c.hidden = i > 0 && !c.value.trim() && !links[i - 1].value.trim() })
    for (const c of links) c.addEventListener('input', mostrarLinks)
    dlg.mostrarLinks = mostrarLinks
    f.addEventListener('submit', (e) => { e.preventDefault(); enviar() })
    dlg.zona = zona
  }

  const aviso = (txt, tipo = 'erro', campo = null) => {
    const s = dlg.querySelector('.rl-status')
    s.textContent = txt
    s.className = `rl-status${txt ? ` ${tipo}` : ''}`
    dlg._erro = campo
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus() }
    else if (txt) s.scrollIntoView({ block: 'nearest' })
  }

  const pintarMinis = () => {
    const box = dlg.querySelector('.rl-minis')
    box.replaceChildren(...prints.map((p, i) => {
      const fig = el('figure', { class: `rl-mini-print${p.dados ? '' : ' rl-lendo'}`, role: 'listitem' })
      if (p.dados) fig.append(el('img', { src: p.dados, alt: `Print ${i + 1}` }))
      else fig.append(el('img', { alt: '' }))
      fig.append(el('figcaption', {}, p.dados ? kb(p.bytes) : 'Lendo…'))
      const t = el('button', { type: 'button', class: 'rl-tirar', 'aria-label': `Remover print ${i + 1}`, title: 'Remover' }, X)
      t.addEventListener('click', () => { prints = prints.filter((x) => x !== p); pintarMinis(); dlg.querySelector('.rl-escolher').focus() })
      fig.append(t)
      return fig
    }))
    dlg.querySelector('.rl-escolher').disabled = prints.length >= MAX_PRINTS
  }

  const adicionar = async (files) => {
    const imgs = files.filter((x) => x && /^image\//.test(x.type))
    if (!imgs.length) { if (files.length) aviso('Use uma imagem (PNG ou JPG).'); return }
    const vagas = MAX_PRINTS - prints.length
    if (vagas <= 0) { aviso('Até 3 prints. Remova um para trocar.', 'info'); return }
    if (imgs.length > vagas) aviso('Até 3 prints: fiquei com os primeiros.', 'info')
    else aviso('')
    await Promise.all(imgs.slice(0, vagas).map(async (file) => {
      const p = { dados: '', bytes: 0 }
      prints.push(p)
      pintarMinis()
      try {
        Object.assign(p, await comprimir(file))
      } catch {
        prints = prints.filter((x) => x !== p)
        aviso('Não consegui ler uma das imagens. Tente outra.')
      }
      pintarMinis()
    }))
  }

  const limpar = () => {
    const f = dlg.querySelector('form')
    f.reset()
    f.elements.nick.value = ler(K_NICK) || ''
    dlg.querySelector('.rl-conta').textContent = '0/1000'
    prints = []
    pintarMinis()
    aviso('')
    for (const c of f.querySelectorAll('[aria-invalid]')) c.removeAttribute('aria-invalid')
    f.hidden = false
    dlg.mostrarLinks()
    dlg.querySelector('.rl-ok').hidden = true
  }

  const linkValido = (t) => { try { const u = new URL(t); return (u.protocol === 'https:' || u.protocol === 'http:') && t.length <= 600 } catch { return false } }

  const contexto = async () => {
    let c = null
    try { c = await window.ppCalc?.contexto?.() } catch {}
    if (!c || typeof c !== 'object') return null
    const tam = (o) => new TextEncoder().encode(JSON.stringify(o)).length
    if (tam(c) > 4000) delete c.preco
    if (tam(c) > 4000) return null
    return c
  }

  const enviar = async () => {
    if (enviando) return
    const f = dlg.querySelector('form')
    const nick = f.elements.nick
    const texto = f.elements.texto
    const links = [f.elements.link0, f.elements.link1, f.elements.link2]
    const n = nick.value.trim()
    const t = texto.value.trim()
    if (n.length < 2 || n.length > 24) return aviso('Informe seu nick no jogo (2 a 24 caracteres).', 'erro', nick)
    if (t.length < 10) return aviso('Conte em pelo menos 10 caracteres o que parece errado.', 'erro', texto)
    if (t.length > 1000) return aviso('O texto passou de 1000 caracteres. Resuma um pouco.', 'erro', texto)
    const ruim = links.find((c) => c.value.trim() && !linkValido(c.value.trim()))
    if (ruim) return aviso('Esse link não parece válido. Use o endereço completo, começando com https://.', 'erro', ruim)
    if (prints.some((p) => !p.dados)) return aviso('Espere os prints terminarem de carregar.', 'info')
    enviando = true
    const bt = f.querySelector('.rl-enviar')
    bt.disabled = true
    bt.querySelector('span').textContent = 'Enviando…'
    aviso('')
    gravar(K_NICK, n)
    const corpo = { nick: n, texto: t, links: links.map((c) => c.value.trim()).filter(Boolean), prints: prints.map((p) => p.dados), contexto: await contexto(), pagina: 'calculadora', site: f.elements.site.value }
    const mandar = () => fetch(`${API}/relato`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
    try {
      let r = await mandar()
      let j = await r.json().catch(() => ({}))
      if (r.status === 400 && j.erro === 'contexto' && corpo.contexto) {
        corpo.contexto = null
        r = await mandar()
        j = await r.json().catch(() => ({}))
      }
      if (r.ok && j.ok) {
        f.hidden = true
        const ok = dlg.querySelector('.rl-ok')
        ok.hidden = false
        ok.querySelector('h2').focus()
        return
      }
      if (r.status === 429 || j.erro === 'limite') aviso(`Você já mandou casos demais por agora. Tente de novo ${esperaTxt(j.espera)}.`, 'info')
      else if (r.status === 413 || j.erro === 'grande') aviso('Os prints ficaram pesados demais. Remova um e tente de novo.')
      else if (j.erro === 'nick') aviso('Confira o nick: de 2 a 24 caracteres.', 'erro', nick)
      else if (j.erro === 'texto') aviso('O texto precisa ter de 10 a 1000 caracteres.', 'erro', texto)
      else if (j.erro === 'links') aviso('Algum link não foi aceito. Use o endereço completo, começando com https://.', 'erro', links.find((c) => c.value.trim()) || null)
      else if (j.erro === 'prints') aviso('Um dos prints não foi aceito. Remova e tente outra imagem.')
      else if (j.erro === 'contexto') aviso('Não deu para anexar os dados da calculadora. Tente de novo.')
      else aviso('Não consegui enviar agora. Tente de novo em instantes.')
    } catch {
      aviso('Não consegui enviar agora. Verifique a conexão e tente de novo.')
    } finally {
      enviando = false
      bt.disabled = false
      bt.querySelector('span').textContent = 'Enviar'
    }
  }

  function abrirDialogo() {
    if (!dlg) montarDialogo()
    if (!dlg.open) {
      if (dlg.querySelector('form').hidden) limpar()
      const nick = dlg.querySelector('form').elements.nick
      if (!nick.value) nick.value = ler(K_NICK) || ler('pp-sugestoes-nick') || ''
      dlg.showModal()
      ;(nick.value ? dlg.querySelector('textarea') : nick).focus()
    }
  }

  const imagensDe = (dt) => [...(dt?.files || [])].filter((x) => /^image\//.test(x.type))
  document.addEventListener('paste', (e) => {
    if (!dlg?.open) return
    const imgs = [...(e.clipboardData?.items || [])].filter((i) => i.kind === 'file' && /^image\//.test(i.type)).map((i) => i.getAsFile()).filter(Boolean)
    const alvo = e.target instanceof Element && e.target.closest('input, textarea')
    if (imgs.length) { e.preventDefault(); e.stopImmediatePropagation(); adicionar(imgs); return }
    if (!alvo) { e.preventDefault(); e.stopImmediatePropagation() }
  }, true)
  const arrasta = (e) => {
    if (!dlg?.open) return
    e.stopImmediatePropagation()
    const temArq = [...(e.dataTransfer?.types || [])].includes('Files')
    if (!temArq) return
    e.preventDefault()
    const dentro = e.target instanceof Element && dlg.zona.contains(e.target)
    if (e.type === 'dragover') { e.dataTransfer.dropEffect = 'copy'; dlg.zona.classList.add('rl-sobre') }
    if (e.type === 'dragleave' && !dentro) dlg.zona.classList.remove('rl-sobre')
    if (e.type === 'drop') { dlg.zona.classList.remove('rl-sobre'); adicionar(imagensDe(e.dataTransfer)) }
  }
  for (const t of ['dragenter', 'dragover', 'dragleave', 'drop']) addEventListener(t, arrasta, true)
})()
