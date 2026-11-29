const JOGO = new URL('../calculadora/jogo/', import.meta.url)
const DADOS = new URL('dados/', import.meta.url)

const MODULOS = {
  cooldown: 'cooldown-golpes.mjs', recompensa: 'recompensa-hunt.mjs', sazonal: 'dia-sazonal.mjs', tipos: 'tipo-efetividade.mjs',
  guild: 'guild-boost.mjs', prey: 'prey.mjs', bestiario: 'bestiario.mjs', ovo: 'ovo-shiny.mjs', degrau: 'captura-degrau.mjs',
  atrasados: 'boost-atrasados.mjs', bike: 'bicicletas.mjs', pedras: 'loot-pedras.mjs', obediencia: 'pokemon-nivel-treinador.mjs',
  tm: 'tm-elemental.mjs', gi: 'ginasios.mjs', guildPremios: 'guild-premios.mjs'
}

export const REGRAS = {
  stab: 1.5, gapJogadorMs: 900, gapSelvagemS: 1.4, investidaPower: 30, investidaCdMs: 2000, pisoCdMs: 400, msPorIvSpd: 10,
  hpCombateMult: 12, hpCombateMin: 24, ivSelvagemMedio: 16, poderMinimo: 15, amostrasHp: 32, maxAtaquesPorAbate: 4000,
  respawnS: 3, maxArremessosH: 3000, distMorteTiles: 20.6, heroiSPorTile: 0.51, ruidoMapa: 0.07, folgaIntervaloS: 0.27, vipMult: 1.5,
  multHpSelvagem: 5, multDanoSelvagem: 1.8, ampliacaoHunt: 1.5, capturaNoCorpo: 1.4, minSegmentosMapa: 30
}
const FORMA_PADRAO = { caminhada: 0.83, piso: 1.41, tau: 2.8 }
const STATS = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'speed']
const BASE_DE = { hp: 'baseHp', atk: 'baseAtk', def: 'baseDef', spAtk: 'baseSpAtk', spDef: 'baseSpDef', speed: 'baseSpeed' }
export const BIKES = [
  { id: 'nenhuma', rotulo: 'Sem bike', vel: 0 },
  { id: 'comum', rotulo: 'Comum', vel: 1 },
  { id: 'incomum', rotulo: 'Incomum', vel: 1.2 },
  { id: 'rara', rotulo: 'Rara', vel: 1.6 },
  { id: 'mitica', rotulo: 'Mítica', vel: 2 },
  { id: 'lendaria', rotulo: 'Lendária', vel: 2.5 }
]

const fmtH = (h) => (Number.isFinite(h) ? `${Math.round(h)} h` : 'horas')
const tiposDe = (esp) => [esp?.type1, esp?.type2].filter(Boolean).map((t) => String(t).toUpperCase())
const ivSpd = (iv) => Math.min(32, Math.max(1, Math.round(Number(iv) || 1)))
const cdPeloIv = (ms, iv) => Math.max(REGRAS.pisoCdMs, ms - ivSpd(iv) * REGRAS.msPorIvSpd)
const dano = (nivel, power, atk, def, stab, efet, rand) => ((((2 * nivel) / 5 + 2) * power * Math.max(1, atk)) / Math.max(1, def) / 50 + 2) * (stab ? REGRAS.stab : 1) * efet * rand
const amplificar = (v, f) => (v === 0 || v === 1 ? v : v > 1 ? 1 + (v - 1) * f : v / f)
const mediana = (xs) => {
  const v = xs.filter(Number.isFinite).sort((a, b) => a - b)
  if (!v.length) return null
  const m = v.length >> 1
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2
}

async function json(nome, opcional = false) {
  try {
    const r = await fetch(new URL(nome, DADOS), { cache: 'no-cache' })
    if (!r.ok) throw new Error(`${nome}: HTTP ${r.status}`)
    return await r.json()
  } catch (err) {
    if (opcional) return null
    throw err
  }
}

let carregando = null
export function carregarHunt(ctxCalc) {
  carregando ??= (async () => {
    const nomes = Object.keys(MODULOS)
    const [mods, hunts, ritmo, consts, medido] = await Promise.all([
      Promise.all(nomes.map((k) => import(new URL(MODULOS[k], JOGO).href))),
      json('hunts.json'), json('ritmo.json'), json('constantes.json'), json('ritmo-medido.json', true)
    ])
    if (medido?.mapas) ritmo.medido = { ...(ritmo.medido ?? {}), ...medido }
    const mod = Object.fromEntries(nomes.map((k, i) => [k, mods[i]]))
    const especies = ctxCalc.jogo
    try { mod.pedras.aplicarLootDePedras([...especies.values()]) } catch {}
    const chaves = mod.degrau.chavesEmHunt(hunts.hunts)
    return { mod, especies, hunts: hunts.hunts, versaoHunts: hunts.versao ?? null, ritmo, consts, chaves, gi: ctxCalc.gi }
  })().catch((err) => {
    carregando = null
    throw err
  })
  return carregando
}

function criarEfetividade(c) {
  const tabela = c.consts.tabelaTipos ?? {}
  const f = c.consts.ampliacaoHunt ?? REGRAS.ampliacaoHunt
  const cache = new Map()
  return (atq, d1, d2) => {
    const k = `${atq}|${d1}|${d2}`
    let v = cache.get(k)
    if (v === undefined) cache.set(k, (v = amplificar(c.mod.tipos.efetividade(atq, d1, d2 ?? null, tabela), f)))
    return v
  }
}

function fatorDaBike(vel, cBike) {
  return 1 - cBike + (cBike * 2) / (1 + Math.max(0, vel))
}

function tempoMorto(s, F, forma) {
  const encurta = Math.max(0, forma.caminhada * s - forma.piso)
  return s - encurta * (1 - Math.exp(-F / forma.tau))
}

export function bonusDoJogador(op, c) {
  const itens = []
  const add = (nome, mult, lados) => { if (mult > 1.00001) itens.push({ nome, mult, ...lados }) }
  const boostDe = (chave, padrao) => Number(c.consts.tiposBoost?.find((b) => b.chave === chave)?.mult) || padrao
  if (op.vip) add('VIP', REGRAS.vipMult, { pokemon: true, treinador: true })
  if (op.xpBoost) add('XP Boost', boostDe('xp', 1.5), { treinador: true })
  if (op.xpBoostPokemon) add('XP Boost Pokémon', boostDe('pokexp', 1.5), { pokemon: true })
  const posGuild = Math.floor(Number(op.guildPos) || 0)
  const tabelaGuild = c.mod.guildPremios?.BONUS_RANKING_GP ?? { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6, 6: 5, 7: 4, 8: 3, 9: 2, resto: 1 }
  const guildPct = posGuild > 0 ? (tabelaGuild[posGuild] ?? tabelaGuild.resto ?? 1) : 0
  if (guildPct) add(`Ranking da guild (${posGuild >= 10 ? '10º+' : `${posGuild}º`})`, 1 + guildPct / 100, { pokemon: true, treinador: true })
  if (op.boostGuild) add('Boost da Guild', c.mod.guild.BOOST_GUILD_MULT ?? 1.1, { pokemon: true, treinador: true })
  if (op.twitch) add('Twitch', 1 + (c.consts.lives?.pctTwitch ?? 15) / 100, { pokemon: true, treinador: true })
  if (op.kick) add('Kick', 1 + (c.consts.lives?.pctKick ?? 15) / 100, { pokemon: true, treinador: true })
  const ev = op.evento ?? null
  if (ev?.xpPokemonPct > 0) add('Evento do servidor', 1 + ev.xpPokemonPct / 100, { pokemon: true })
  if (ev?.xpTreinadorPct > 0) add('Evento do servidor ', 1 + ev.xpTreinadorPct / 100, { treinador: true })
  const alvo = Number(op.atrasadosAlvo) || 0
  if (op.atrasados && alvo > (Number(op.treinador) || 0)) add('Atrasados', c.mod.atrasados.ATRASADOS.mult ?? 10, { pokemon: true, treinador: true })
  const total = (lado) => itens.filter((i) => i[lado]).reduce((t, i) => t * i.mult, 1)
  if (op.sacrificio) add('Sacrifício', 1.2, { pokemon: true, treinador: true })
  const multLootBoost = op.lootBoost ? boostDe('loot', c.consts.lootBoostMult ?? 1.4) : 1
  const lootBoost = (multLootBoost - 1) * 100
  const lootPct = lootBoost + guildPct + Math.max(0, Number(ev?.farmPct) || 0)
  return { pokemon: total('pokemon'), treinador: total('treinador'), itens, lootPct, multLootBoost }
}

function tempoDoMapa(h, c) {
  const r = c.ritmo
  const sim = r.simulador ?? {}
  const k = sim.paraMedido ?? 0.742
  const [kLo, kHi] = sim.faixaParaMedido ?? [k * 0.85, k * 1.08]
  const ru = sim.erro ?? 0.09
  const doSim = (m) => (m && sim.mapas?.[m] ? sim.mapas[m].s : null)
  const medidoDe = (mapa, via) => {
    const med = mapa ? r.medido?.mapas?.[mapa] : null
    if (!med || med.segmentos < REGRAS.minSegmentosMapa) return null
    const ruido = Math.min(0.25, Math.max(REGRAS.ruidoMapa, (2 * (med.ruido ?? 0)) / Math.sqrt(Math.max(1, med.blocos ?? med.segmentos / 20))))
    let s = med.s
    const sSim = doSim(mapa)
    if (med.sMinimo && sSim) s = Math.max(s, sSim * k)
    return { s, faixa: [s * (1 - ruido), s * (1 + ruido)], origem: 'medido', via, mapa, horas: med.horas ?? null, segmentos: med.segmentos, limite: !!med.sMinimo }
  }
  const proprio = medidoDe(r.medido?.hunts?.[h.slug], 'telemetria')
  if (proprio) return proprio
  const TIPO_MAPA = { normal: 'NORMAL', fogo: 'FIRE', agua: 'WATER', planta: 'GRASS', eletrico: 'ELECTRIC', gelo: 'ICE', lutador: 'FIGHTING', veneno: 'POISON', terra: 'GROUND', voador: 'FLYING', psiquico: 'PSYCHIC', inseto: 'BUG', pedra: 'ROCK', fantasma: 'GHOST', dragao: 'DRAGON', sombrio: 'DARK', aco: 'STEEL', fada: 'FAIRY' }
  const doNome = /^gerado_([a-z]+)_/.exec(r.medido?.hunts?.[h.slug] ?? '')?.[1]
  const trocado = sim.trocados?.[h.slug] ?? (doNome ? TIPO_MAPA[doNome] ?? null : null)
  const doTipo = trocado ? sim.faixasPorTipo?.[trocado] : null
  if (doTipo) return { s: doTipo.mediana * k, faixa: [doTipo.p10 * kLo * (1 - ru), doTipo.p90 * kHi * (1 + ru)], origem: 'simulador-tipo', mapa: null }
  const viaSim = medidoDe(r.medido?.huntsViaSimulador?.[h.slug], 'mapa do simulador')
  if (viaSim) return viaSim
  const mapaSim = r.medido?.hunts?.[h.slug] ?? sim.hunts?.[h.slug] ?? null
  const sSim = doSim(mapaSim)
  if (sSim) return { s: sSim * k, faixa: [sSim * kLo * (1 - ru), sSim * kHi * (1 + ru)], origem: 'simulador', mapa: mapaSim }
  const f = r.medido?.faixa ?? { p10: 2.0, mediana: 2.44, p90: 2.83 }
  return { s: f.mediana, faixa: [f.p10, f.p90 * (1 + ru)], origem: 'estimado', mapa: null }
}

function segundosPorAbate(golpes, investida, gapS, hps, mortoS, alvosPorGolpe = 1) {
  const dDe = (x, m) => (x.ds ? x.ds[m] : x.d) * (x.area ? alvosPorGolpe : 1)
  const pronto = golpes.map(() => 0)
  let proxInv = 0, t = 0, luta = 0, total = 0
  for (let m = 0; m < hps.length; m++) {
    const hp = hps[m]
    const ordem = golpes.map((_, i) => i).filter((i) => dDe(golpes[i], m) > 0).sort((a, b) => dDe(golpes[b], m) - dDe(golpes[a], m))
    const dInv = dDe(investida, m)
    let feito = 0, ini = t, ultimo = t, ataques = 0
    while (feito < hp) {
      if (++ataques > REGRAS.maxAtaquesPorAbate) return { luta: Infinity, ataques: Infinity }
      let i = -1
      for (const j of ordem) if (pronto[j] <= t) { i = j; break }
      if (i >= 0) { feito += dDe(golpes[i], m); pronto[i] = t + golpes[i].cdS; ultimo = t; t += gapS }
      else if (dInv > 0 && proxInv <= t) { feito += dInv; proxInv = t + investida.cdS; ultimo = t; t += gapS }
      else {
        let prox = dInv > 0 ? proxInv : Infinity
        for (const j of ordem) if (pronto[j] < prox) prox = pronto[j]
        if (!Number.isFinite(prox)) return { luta: Infinity, ataques: Infinity }
        t = Math.max(t, prox)
      }
    }
    luta += ultimo - ini
    total += ataques
    t = ultimo + mortoS
  }
  return { luta: luta / hps.length, ataques: total / hps.length }
}

function ameacaDoSelvagem(esp, nivel, pk, ef, c, mult, rand) {
  const st = {}
  for (const k of STATS) st[k] = (((esp[BASE_DE[k]] ?? 0) + 2 * REGRAS.ivSelvagemMedio) * nivel) / 100
  const tiposEsp = tiposDe(esp)
  const multDano = (c.consts.multDanoSelvagem ?? REGRAS.multDanoSelvagem) * mult
  const danos = (esp.attacks ?? []).filter((a) => (a.learnLevel ?? 1) <= nivel).map((a) => {
    const fisico = a.category !== 'SPECIAL'
    return dano(nivel, Math.max(REGRAS.poderMinimo, a.power), fisico ? st.atk : st.spAtk, fisico ? pk.stats.def : pk.stats.spDef, tiposEsp.includes(a.type), ef(a.type, pk.tipos[0], pk.tipos[1]), rand)
  })
  const [t1, t2] = tiposEsp
  const tInv = t2 && ef(t1, pk.tipos[0], pk.tipos[1]) === 0 ? t2 : t1
  const inv = dano(nivel, REGRAS.investidaPower, st.atk, pk.stats.def, true, ef(tInv, pk.tipos[0], pk.tipos[1]), rand)
  const media = danos.length ? (danos.reduce((s, x) => s + x, 0) / danos.length) * 0.92 + inv * 0.08 : inv
  return { dps: (media * multDano) / REGRAS.gapSelvagemS, hitMax: (Math.max(inv, ...danos) / rand) * multDano }
}

function chanceNoCorpo(esp, bola, c) {
  const k = { base: 0.0075, piso: 0.003, teto: 0.1, raridadeDiv: 17, precoSemPreco: 6.5e9, ...(c.consts.captura ?? {}) }
  if (bola.catchRate >= 255) return 1
  const fator = c.mod.degrau.fatorDeCaptura({
    tetoCaptura: esp.tetoCaptura ?? 100,
    peloDegrau: c.mod.degrau.capturaPeloDegrau(esp.pokeId, c.chaves),
    preco: esp.priceNpc > 0 ? esp.priceNpc : k.precoSemPreco,
    raridadeDiv: k.raridadeDiv,
    porDegrau: k.porDegrau ?? c.mod.degrau.FATOR_CAPTURA_DO_DEGRAU
  })
  return Math.max(k.piso, Math.min(k.teto, k.base * (bola.catchRate / fator) * REGRAS.capturaNoCorpo))
}

const temShiny = (id, looks) => !looks || id in looks || (id >= 13000 && (id % 1000) in looks)

function golpesDoPokemon(pk, esp, c) {
  const comSpeed = (cd) => c.mod.cooldown.cooldownGolpeComSpeed(cd, esp.baseSpeed, pk.ivs?.speed)
  const lista = (esp.attacks ?? []).filter((a) => (a.learnLevel ?? 1) <= (pk.level ?? 1)).map((a) => ({ ...a, cooldownMs: comSpeed(a.cooldownMs) }))
  if (pk.tmElemental) {
    const z = c.mod.tm.golpeTmElemental(pk.tmElemental, !!pk.tmFisico)
    lista.push({ ...z, cooldownMs: comSpeed(z.cooldownMs), zmove: true })
  }
  return lista
}

function simularHunt(h, pk, golpesPk, ef, c, op) {
  const especiesHunt = (h.especies ?? []).map((e) => ({ esp: c.especies.get(e.pokeId), pontos: Number(e.pontos) || 0 })).filter((e) => e.esp && e.pontos > 0)
  const total = especiesHunt.reduce((s, e) => s + e.pontos, 0)
  if (!total) return null
  const nivel = h.nivel ?? 1
  const mapa = tempoDoMapa(h, c)
  const forma = c.ritmo.medido?.forma ?? FORMA_PADRAO
  const cal = c.ritmo.calibracao ?? {}
  const rand = (c.mod.gi.VARIACAO_DANO_MIN + c.mod.gi.VARIACAO_DANO_MAX) / 2 || 0.925
  const sazonal = (a, d) => (op.tipoDoDia ? c.mod.sazonal.multDanoSazonal(op.tipoDoDia, a, d) : 1)
  const noSelvagem = (tipos) => (op.escudo ? [] : tipos)
  const gapMinS = cdPeloIv(REGRAS.gapJogadorMs, pk.ivs?.speed) / 1000
  const gapS = gapMinS + (cal.folgaS ?? REGRAS.folgaIntervaloS)
  const cdInvS = cdPeloIv(REGRAS.investidaCdMs, pk.ivs?.speed) / 1000
  const multHp = c.consts.multHpSelvagem ?? REGRAS.multHpSelvagem
  const aoe = !!pk.tmAoe
  const gAoe = aoe ? (cal.aoe?.ganho ?? 1.6) : 1
  const [gAoeLo, gAoeHi] = aoe ? (cal.aoe?.faixaGanho ?? [1.43, 1.85]) : [1, 1]
  const prey = op.prey ?? []
  let ttk = 0, ataquesKill = 0, dps = 0, hitMax = 0, xpKill = 0, ouroKill = 0, efMedia = 0, captura = 0, shiny = 0, extras = 0, bestPct = 0
  let melhorGolpe = null, melhorDano = -1, preyAqui = null, golpesPrevistos = null
  const pedras = new Map()
  const lutas = []
  const alvos = []
  for (const { esp, pontos } of especiesHunt) {
    const w = pontos / total
    const tiposAlvo = tiposDe(esp)
    const multBst = c.mod.bestiario.multBestiario(op.bestiario ?? null, tiposAlvo)
    bestPct = Math.max(bestPct, (multBst - 1) * 100)
    preyAqui ??= prey.find((e) => e.pk === esp.pokeId) ?? null
    extras += c.mod.prey.extrasDeSpawnPrey(prey, esp.pokeId)
    const multEu = (op.multDanoExtra ?? 1) * (pk.multPodio ?? 1) * (pk.desmoralizado ? 0.9 : 1) * sazonal(pk.tipos, noSelvagem(tiposAlvo)) * c.mod.prey.multDanoPrey(prey, esp.pokeId) * multBst
    const hps = [], defs = [], spDefs = []
    for (let k = 0; k < REGRAS.amostrasHp; k++) {
      const ivHp = 1 + Math.floor((k * 32) / REGRAS.amostrasHp + 0.5)
      hps.push(Math.max(REGRAS.hpCombateMin, Math.round(((((esp.baseHp ?? 0) + 2 * ivHp) * nivel) / 100) * REGRAS.hpCombateMult)) * multHp)
      defs.push((((esp.baseDef ?? 0) + 2 * (1 + ((k * 13 + 3) % 32))) * nivel) / 100)
      spDefs.push((((esp.baseSpDef ?? 0) + 2 * (1 + ((k * 23 + 11) % 32))) * nivel) / 100)
    }
    const media = (xs) => xs.reduce((t, x) => t + x, 0) / xs.length
    const golpes = golpesPk.map((g) => {
      const fisico = g.category !== 'SPECIAL'
      const stab = g.zmove || pk.tipos.includes(String(g.type).toUpperCase())
      const ds = (fisico ? defs : spDefs).map((def) => multEu * dano(pk.level, Math.max(REGRAS.poderMinimo, g.power), fisico ? pk.stats.atk : pk.stats.spAtk, def, stab, ef(g.type, tiposAlvo[0], tiposAlvo[1]), rand))
      return { d: media(ds), ds, cdS: g.cooldownMs / 1000, g }
    })
    for (const g of golpes) if (g.d * w > melhorDano) { melhorDano = g.d * w; melhorGolpe = g.g }
    const [p1, p2] = pk.tipos
    const tInv = p2 && ef(p1, tiposAlvo[0], tiposAlvo[1]) === 0 ? p2 : p1
    const efInv = ef(tInv, tiposAlvo[0], tiposAlvo[1])
    const dsInv = defs.map((def) => multEu * dano(pk.level, REGRAS.investidaPower, pk.stats.atk, def, true, efInv, rand))
    const investida = { d: media(dsInv), ds: dsInv, cdS: cdInvS }
    const r = segundosPorAbate(golpes, investida, gapS, hps, mapa.s)
    if (!Number.isFinite(r.luta)) { ttk = Infinity; break }
    ttk += w * r.luta
    ataquesKill += w * r.ataques
    lutas.push({ w, golpes, investida, hps })
    if (!golpesPrevistos || w > golpesPrevistos.w) golpesPrevistos = { w, especie: esp.name, golpes: Object.fromEntries([...golpes.map((g) => [g.g.name, Math.round(g.d)]), ['Investida', Math.round(investida.d)]]) }
    const am = ameacaDoSelvagem(esp, nivel, pk, ef, c, sazonal(noSelvagem(tiposAlvo), pk.tipos) * c.mod.prey.multDefesaPrey(prey, esp.pokeId), rand)
    dps += w * am.dps
    hitMax = Math.max(hitMax, am.hitMax)
    xpKill += w * c.mod.recompensa.xpPorDerrota(h, nivel, esp)
    ouroKill += w * c.mod.recompensa.ouroPorDerrotaHunt(h, nivel, esp, op.bonus.lootPct)
    if (op.bola) {
      const p = Math.min(c.consts.captura?.teto ?? 0.1, chanceNoCorpo(esp, op.bola, c) * (op.captureBoost ? (c.consts.captureBoostMult ?? 2) : 1) * (op.twitchCaptura ? 1.15 : 1) * (op.kickCaptura ? 1.15 : 1) * c.mod.prey.multCapturaPrey(prey, esp.pokeId))
      captura += w * p
      if (temShiny(esp.pokeId, c.consts.shinyLooks)) shiny += w * p
    }
    for (const l of esp.loot ?? []) {
      if (!(l.chance > 0)) continue
      pedras.set(l.name, (pedras.get(l.name) || 0) + w * (l.chance / 100000) * ((l.minCount + l.maxCount) / 2 || 1))
    }
    alvos.push({ w, tiposAlvo })
  }
  for (const { w, tiposAlvo } of alvos) efMedia += w * (melhorGolpe ? ef(melhorGolpe.type, tiposAlvo[0], tiposAlvo[1]) : 1)
  const base = {
    slug: h.slug, nome: h.nome, nivel, regiao: h.regiao ?? null, especies: especiesHunt.map((e) => ({ id: e.esp.pokeId, nome: e.esp.name, tipos: tiposDe(e.esp), w: e.pontos / total })),
    liberada: (op.treinador ?? Infinity) >= nivel, origem: mapa.origem, mapa: mapa.mapa, horasMedidas: mapa.horas ?? null,
    melhorGolpe: melhorGolpe ? { nome: melhorGolpe.name, tipo: melhorGolpe.type, zmove: !!melhorGolpe.zmove } : null, efetividade: efMedia
  }
  const semLuta = mapa.s, piso = tempoMorto(mapa.s, Infinity, forma)
  if (Number.isFinite(ttk) && ttk > 0.02 && semLuta - piso > 0.02) {
    const noPiso = lutas.reduce((t, l) => t + l.w * segundosPorAbate(l.golpes, l.investida, gapS, l.hps, piso).luta, 0)
    if (Number.isFinite(noPiso)) {
      const lutaCom = (m) => ttk + ((m - semLuta) * (noPiso - ttk)) / (piso - semLuta)
      let lo = piso, hi = semLuta
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2
        if (tempoMorto(mapa.s, lutaCom(m), forma) >= m) lo = m
        else hi = m
      }
      ttk = lutaCom((lo + hi) / 2)
    }
  }
  if (!Number.isFinite(ttk)) return { ...base, inviavel: true, motivo: 'Não mata: dano não passa a defesa', kph: 0, xpPokemonH: 0, xpTreinadorH: 0, coinsH: 0, coinsLiqH: 0 }
  const fatorBike = fatorDaBike(op.bikeVel ?? 1, cal.bikeCaminhada ?? 0.35)
  const onda = Number(h.totalSpawns) || total
  const porAbate = (s) => {
    const sAndar = s * fatorBike
    const luta = ttk
    const morto = tempoMorto(sAndar, luta, forma)
    const comum = morto + luta
    if (!(extras > 0)) return { t: comum, luta, morto }
    const extra = Math.min(forma.piso, morto) + luta
    return { t: (onda * comum + extras * extra) / (onda + extras), luta, morto }
  }
  const pa = porAbate(mapa.s)
  const classe = cal.unico?.kph
  const fK = (classe?.f ?? 1) * gAoe
  const kph = (3600 / pa.t) * fK
  const hpPk = Math.max(REGRAS.hpCombateMin, Math.round(pk.stats.hp * REGRAS.hpCombateMult))
  const atacantes = 1 + Math.min(2, (cal.bando?.extra ?? 1) * (1 - Math.exp(-pa.luta / forma.tau)))
  const danoPorAbate = dps * pa.luta * atacantes
  const umHit = hitMax >= hpPk
  const abatesPorVida = op.pocao !== false ? (umHit ? hpPk / hitMax : Infinity) : hpPk / Math.max(1e-6, danoPorAbate)
  const tempoMorte = REGRAS.respawnS + REGRAS.distMorteTiles * REGRAS.heroiSPorTile * fatorBike
  const vidaS = abatesPorVida * (3600 / kph)
  const semMorte = !Number.isFinite(abatesPorVida)
  const uptime = semMorte ? 1 : vidaS / (vidaS + tempoMorte)
  const mortesH = semMorte ? 0 : 3600 / (vidaS + tempoMorte)
  const kphEf = kph * uptime
  const kLo = (classe?.p10 ?? 1) * gAoeLo, kHi = (classe?.p90 ?? 1) * gAoeHi
  const kphFaixa = [(3600 / porAbate(mapa.faixa[1]).t) * uptime * Math.min(fK, kLo), (3600 / porAbate(mapa.faixa[0]).t) * uptime * Math.max(fK, kHi)]
  const fXp = 1
  const fCoins = 1
  const xpDe = c.mod.atrasados.xpTotalDoNivel
  const perdaMorte = (nv) => (mortesH > 0 && nv > 0 ? mortesH * (c.consts.perdaXpMortePct ?? 10) / 100 * (xpDe(nv + 1) - xpDe(nv)) : 0)
  const xpBaseH = kphEf * xpKill * fXp
  const coinsH = kphEf * ouroKill * fCoins
  const bolasH = op.bola ? Math.min(kphEf, REGRAS.maxArremessosH) : 0
  const custoBolasH = op.bola ? bolasH * (Number(op.bola.priceGold) || 0) : 0
  const shinyTaxa = (c.consts.chanceShiny ?? 1 / 24000) * (cal.shinyReal ?? 0.7) * (op.shinyLure ? (c.consts.shinyLureMult ?? 2) : 1) * (op.twitchCaptura ? 1.15 : 1) * (op.kickCaptura ? 1.15 : 1)
  const capturasH = bolasH * captura
  const shinyH = bolasH * shiny * shinyTaxa
  const multDrop = op.bonus.multLootBoost ?? 1
  const fragOvoH = kphEf * c.mod.ovo.chanceFragmentoOvoShiny({ ...h, area: h.regiao }) * multDrop
  const tier = h.regiao === 'outland' ? ((c.consts.outlandTiers ?? []).filter(([nv]) => (op.treinador ?? 0) >= nv).pop()?.[1] ?? 1) : 0
  const fragBikeH = kphEf * (c.consts.chanceFragmentoBike ?? 4e-6) * multDrop * tier
  const notas = []
  if (aoe) notas.push(`AoE calibrada em ${fmtH(cal.aoe?.horas)} medidas: ×${String(gAoe).replace('.', ',')} sobre o ritmo sem AoE`)
  if (pk.tmElemental) notas.push('Z-Move conta só o alvo (o 3×3 pode acertar mais)')
  if (mapa.limite) notas.push('Mapa medido com lutas longas: o ritmo é um piso')
  if (mapa.via === 'mapa do simulador') notas.push('Mapa da hunt pelo simulador; ritmo desse mapa medido')
  if (extras > 0) notas.push('Spawn do Prey estimado')
  if (mapa.origem !== 'medido') notas.push(mapa.origem === 'estimado' ? 'Mapa sem medida: mediana dos mapas' : 'Ritmo do simulador do jogo')
  return {
    ...base, inviavel: false, aoe, ttk: aoe ? pa.luta / (cal.aoe?.alvos ?? 2.3) : pa.luta, morto: pa.morto, porAbate: 3600 / kphEf, ataquesKill, kph: kphEf, kphFaixa,
    mortesH, umHit, hitPct: hitMax / hpPk, uptime, atacantes,
    xpPokemonH: Math.max(0, xpBaseH * op.bonus.pokemon - perdaMorte(pk.level)), xpTreinadorH: Math.max(0, xpBaseH * op.bonus.treinador - perdaMorte(op.treinador ?? 0)),
    xpFaixa: [kphFaixa[0] * xpKill * fXp * op.bonus.pokemon, kphFaixa[1] * xpKill * fXp * op.bonus.pokemon],
    coinsH, custoBolasH, bolasH, coinsLiqH: coinsH - custoBolasH, coinsFaixa: [kphFaixa[0] * ouroKill * fCoins - custoBolasH * (kphFaixa[0] / kphEf), kphFaixa[1] * ouroKill * fCoins - custoBolasH * (kphFaixa[1] / kphEf)],
    capturaChance: captura, capturasH, shinyH, horasPorShiny: shinyH > 0 ? 1 / shinyH : Infinity,
    fragOvoH, fragBikeH, pedrasH: [...pedras].map(([nome, porAbate]) => ({ nome, h: kphEf * porAbate * multDrop })).sort((a, b) => b.h - a.h),
    prey: preyAqui, spawnExtras: extras, bestiarioPct: bestPct, notas, golpesPrevistos
  }
}

export function analisar(pkEntrada, c, op = {}) {
  const esp = c.especies.get(Number(pkEntrada.speciesId))
  if (!esp) throw new Error('espécie fora do catálogo')
  const tipos = tiposDe(esp)
  const stats = c.gi.statsNoNivel(pkEntrada, esp, pkEntrada.level)
  if (!stats) throw new Error('faltam os IVs do pokémon')
  const podio = op.podio ? Object.fromEntries(tipos.map((t) => [t, Number(op.podio)])) : null
  const b = podio ? c.mod.gi.buffGinasioDoPokemon(tipos, podio) : null
  const pk = { ...pkEntrada, level: Number(pkEntrada.level) || 1, tipos, stats, multPodio: b ? 1 + b.pct / 100 : 1 }
  const bonus = bonusDoJogador(op, c)
  const opc = { ...op, bonus, escudo: !!op.tipoDoDia && !!op.escudo }
  const ef = criarEfetividade(c)
  const golpes = golpesDoPokemon(pk, esp, c)
  const t0 = performance.now()
  const linhas = []
  for (const h of c.hunts) {
    const r = simularHunt(h, pk, golpes, ef, c, opc)
    if (r) linhas.push(r)
  }
  const obedece = !op.treinador || c.mod.obediencia.podeUsarPokemon(Number(op.treinador), pk)
  return {
    pokemon: pk, especie: esp, golpes, bonus, podio: b, obedece, nivelMaxObediencia: op.treinador ? Number(op.treinador) + c.mod.obediencia.FOLGA_NIVEL_POKEMON : null,
    linhas, ms: Math.round(performance.now() - t0)
  }
}

export const _interno = { tempoDoMapa, tempoMorto, fatorDaBike, chanceNoCorpo, segundosPorAbate, mediana }
