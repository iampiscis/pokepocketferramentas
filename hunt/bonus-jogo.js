const BONUS = [
  { id: 'xpBoostPokemon', nome: 'XP Boost Pokémon', re: /xp\s*boost\s*poke?mon/ },
  { id: 'xpBoost', nome: 'XP Boost', re: /xp\s*boost(?!\s*poke?mon)/ },
  { id: 'vip', nome: 'VIP', re: /(^|[^a-z])vip([^a-z]|$)/ },
  { id: 'boostGuild', nome: 'Boost da Guild', re: /boost\s*(da\s*)?guild/ },
  { id: 'twitch', nome: 'Twitch', re: /b\w{0,2}nus\s*(da\s*|na\s*|no\s*)?t?w[il1]t?ch/ },
  { id: 'kick', nome: 'Kick', re: /b\w{0,2}nus\s*(da\s*|na\s*|no\s*)?k[il1]c?k/ },
  { id: 'sacrificioShiny', nome: 'Sacrifício Shiny', re: /boost\s*do\s*sacrif\w*\s*shiny/ },
  { id: 'sacrificio', nome: 'Sacrifício', re: /(boost\s*do\s*sacrif\w*|(^|\s)sacrif\w*\b)(?!\s*shiny)/ },
  { id: 'guildRanking', nome: 'Guild no ranking', re: /guild\s*no\s*ranking|boss\s*(da\s*)?guild/ },
  { id: 'shinyLure', nome: 'Shiny Lure', re: /shiny\s*secret\s*lure|secret\s*lure/ },
  { id: 'captureBoost', nome: 'Capture Boost', re: /capture\s*boost/ },
  { id: 'lootBoost', nome: 'Loot Boost', re: /loot\s*boost/ },
  { id: 'evento', nome: 'Evento', re: /^\W*evento\b/ },
  { id: 'atrasados', nome: 'Atrasados', re: /atrasados/ }
]

export const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[|]/g, 'l').replace(/\s+/g, ' ').trim()

const numero = (s) => Number(String(s).replace(/\./g, '').replace(',', '.'))

export function pareceBonus(texto) {
  const t = normalizar(texto)
  let n = 0
  for (const b of BONUS) if (b.re.test(t)) n++
  return n >= 2 || /bonus de xp|cada abate paga/.test(t)
}

function totalDoTexto(t) {
  const pct = /paga\s*\+?\s*([\d.]+,\d+|\d+)\s*%/.exec(t) || /=\s*[x×]\s*[\d.,]+\s*\+\s*([\d.]+,\d+|\d+)\s*%/.exec(t)
  if (pct) return 1 + numero(pct[1]) / 100
  const mult = /=\s*[x×]\s*(\d+,\d+)/.exec(t)
  return mult ? numero(mult[1]) : null
}

function lerUmTexto(texto, tabelaGuild) {
  const linhas = String(texto || '').split(/\r?\n/).map(normalizar).filter(Boolean)
  const achados = []
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i]
    for (const b of BONUS) {
      if (!b.re.test(l)) continue
      if (b.id === 'vip' && /assinatura|loja/.test(l) && !/^\W*vip/.test(l)) continue
      if (b.id === 'evento' && achados.some((a) => a.id === 'evento')) continue
      if (b.id === 'sacrificio' && /mochila/.test(l)) continue
      const cauda = l.slice(l.search(b.re)).replace(b.re, '').split(' ').filter((t) => t && t.length <= 4 && !/^[\][|(){}:;.,'"`~_l-]+$/.test(t) && !/\d\s*[dhm%]$|\+/.test(t))
      achados.push({ id: b.id, nome: b.nome, i, icones: cauda.length })
      break
    }
  }
  if (!achados.some((a) => a.id === 'vip')) {
    const i = linhas.findIndex((l) => /\+\s*50\s*%\s*xp/.test(l) && /dia|\d\s*d\b/.test(l) && !BONUS.some((b) => b.re.test(l)))
    if (i >= 0) achados.splice(achados.findIndex((a) => a.i > i) >>> 0, 0, { id: 'vip', nome: 'VIP', i, icones: 0 })
  }
  const out = { op: {}, ativos: [], desligados: [], fora: [], total: totalDoTexto(linhas.join(' ')), achados: 0 }
  const vistos = new Set()
  achados.forEach((a, k) => {
    if (vistos.has(a.id)) return
    vistos.add(a.id)
    const fim = k + 1 < achados.length ? achados[k + 1].i : Math.min(linhas.length, a.i + 4)
    const bloco = linhas.slice(a.i, Math.max(a.i + 1, fim)).join(' ')
    const pctM = /\+\s*(\d+(?:,\d+)?)\s*%/.exec(bloco)
    const pct = pctM ? numero(pctM[1]) : null
    const ligado = !/desligad|inativ|expirad|nao ativ/.test(bloco)
    out.achados++
    if (!ligado) { out.desligados.push(a.nome); return }
    if (a.id === 'guildRanking') {
      const tab = tabelaGuild || { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6, 6: 5, 7: 4, 8: 3, 9: 2, resto: 1 }
      const pos = pct != null ? Object.entries(tab).find(([k, v]) => k !== 'resto' && Number(v) === pct)?.[0] ?? (Number(tab.resto) === pct ? '10' : null) : null
      if (pos) { out.op.guildPos = Number(pos); out.ativos.push(`${a.nome} +${pct}%`) } else out.fora.push(a.nome)
      return
    }
    if (a.id === 'evento') return
    if (a.id === 'atrasados') { out.op.atrasadosBoost = true; out.ativos.push(a.nome); return }
    if (a.id === 'sacrificioShiny') { out.fora.push(a.nome); return }
    if ((a.id === 'twitch' || a.id === 'kick') && (/catch|captur/.test(bloco) || a.icones >= 2)) out.op.liveCaptura = true
    out.op[a.id] = true
    out.ativos.push(a.nome)
  })
  if (out.achados) for (const b of ['vip', 'xpBoost', 'xpBoostPokemon', 'boostGuild', 'twitch', 'kick', 'sacrificio']) if (!(b in out.op)) out.op[b] = false
  const telaDeXp = /bonus de xp|cada abate paga|acaba em|valendo|desligad|vale nos dois|treinador e pokemon/.test(linhas.join(' '))
  if (out.achados && !telaDeXp) for (const b of ['shinyLure', 'captureBoost', 'lootBoost', 'liveCaptura']) if (!(b in out.op)) out.op[b] = false
  if (out.achados && !('guildPos' in out.op) && !achados.some((a) => a.id === 'guildRanking' && !out.desligados.includes(a.nome))) out.op.guildPos = 0
  out.telaDeXp = telaDeXp
  return out
}

export function lerBonus(texto, { tabelaGuild = null } = {}) {
  const partes = String(texto || '').split('\f').map((t) => lerUmTexto(t, tabelaGuild)).filter((r) => r.achados)
  if (!partes.length) return lerUmTexto('', tabelaGuild)
  if (partes.length === 1) return partes[0]
  const ligados = new Set(partes.flatMap((r) => r.ativos))
  const out = { op: {}, ativos: [...ligados], desligados: [...new Set(partes.flatMap((r) => r.desligados))].filter((n) => !ligados.has(n)), fora: [...new Set(partes.flatMap((r) => r.fora))], total: partes.find((r) => r.total)?.total ?? null, achados: Math.max(...partes.map((r) => r.achados)) }
  for (const r of partes) for (const [k, v] of Object.entries(r.op)) {
    if (k === 'guildPos') out.op.guildPos = Math.max(out.op.guildPos || 0, Number(v) || 0) || (out.op.guildPos ?? v)
    else out.op[k] = !!out.op[k] || v === true
  }
  const ehTelaDeXp = partes.some((r) => r.telaDeXp)
  if (ehTelaDeXp) for (const k of ['shinyLure', 'captureBoost', 'lootBoost', 'liveCaptura']) if (out.op[k] === false) delete out.op[k]
  return out
}
