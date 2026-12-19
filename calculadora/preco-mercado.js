;(function (fabrica) {
  const api = fabrica()
  if (typeof module === 'object' && module.exports) module.exports = api
  else globalThis.PrecoMercadoPublico = api
})(function () {
  const LN = Math.log
  const STATS = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'speed']
  const PADRAO_Q = { q10: -0.6, q20: -0.35, q50: 0, q80: 0.35, q90: 0.6 }
  const ORDEM_Q = ['q10', 'q20', 'q50', 'q80', 'q90']

  const faixaNeff = (neff) => (neff < 1 ? 0 : neff < 4 ? 1 : neff < 12 ? 2 : 3)
  const faixaNivel = (lv) => Math.max(0, Math.min(12, Math.floor(Math.log2(Math.max(1, lv)))))
  const somaProduto = (a, b) => {
    let s = 0
    for (let i = 0; i < a.length; i++) s += a[i] * b[i]
    return s
  }
  const coefDe = (x) => (x ? { n: x[0], coef: x.slice(1, 5) } : null)

  function avaliar(no, x) {
    while (Array.isArray(no)) no = x[no[0]] <= no[1] ? no[2] : no[3]
    return no
  }

  const FICHA_NO_PRECO = false

  function linha(pub, pk, moeda) {
    const sp0 = Number(pk?.speciesId)
    const sp = pub.alias?.[sp0] ?? sp0
    const esp = Number.isFinite(sp) ? pub.esp[sp] : null
    if (!esp) return null
    const sh = pk.shiny ? 1 : 0
    const orb = moeda === 'orb' ? 1 : 0
    const g = `${sp}|${sh}`
    const ivs = pk.ivs && STATS.every((k) => Number.isFinite(Number(pk.ivs[k]))) ? STATS.map((k) => Number(pk.ivs[k])) : null
    const nota = pk.nota != null && pk.nota !== '' && Number.isFinite(Number(pk.nota)) ? Number(pk.nota) : null
    return {
      sp,
      g,
      fam: `${esp[0]}|${sh}`,
      sh,
      orb,
      taxa: orb ? pub.cambio : 1,
      lv: Number(pk.level) || 1,
      nota,
      pot: Number(pk.potencia) || 1,
      f: FICHA_NO_PRECO && ivs ? { iv: ivs, q: Number(pk.quality ?? pk.qualidade) || null, pve: Number(pk.pve) > 0 ? Number(pk.pve) : null, z: pk.tmElemental || null, a: pk.tmAoe ? 1 : 0, efr: Number.isFinite(Number(pk.efr)) && pk.efr != null ? Number(pk.efr) : null } : null,
      vel: LN(1 + (pub.vel[g] || 0)),
      attr: { raro: esp[1], caca: esp[2], mega: esp[3] }
    }
  }

  function atributos(x, opcoes, ttsTipico) {
    const tts = opcoes?.tts !== false
    const L = LN(Math.max(1, x.lv)) - 5
    const temNota = x.nota != null
    const a = x.attr
    const f = x.f
    const temFicha = f && Array.isArray(f.iv) ? 1 : 0
    const N0 = temNota ? x.nota - 3.5 : 0
    const N = temFicha ? N0 * (opcoes?.alfaNota ?? 1) : N0
    const ivs = temFicha ? f.iv.reduce((s, n) => s + n, 0) : 99
    const efr = temFicha && Number.isFinite(f.efr) ? Math.max(-2, Math.min(0.5, f.efr)) : null
    return [
      1, x.orb, x.sh, L, L * L, N, N * N, temNota ? 0 : 1,
      x.pot === 2 ? 1 : 0, x.pot === 3 ? 1 : 0, x.pot === 4 ? 1 : 0, x.pot === 5 ? 1 : 0,
      a.mega || 0, a.raro === 2 ? 1 : 0, a.raro === 1 ? 1 : 0, a.caca != null ? a.caca - 5 : 0,
      tts ? LN(ttsTipico || 60) - LN(60) : 0, 0,
      x.vel - 2, 0, x.orb * x.sh,
      temFicha, temFicha ? (ivs - 99) / 50 : 0, temFicha && f.q ? f.q - 1.3 : 0,
      temFicha && f.pve > 0 ? LN(f.pve) - 10 : 0, 0,
      temFicha && f.z ? 1 : 0, temFicha && f.a ? 1 : 0,
      x.sh * L, x.sh * L * L, (a.mega || 0) * L, x.sh * N, x.sh * N * N,
      efr ?? 0, temFicha ? ((f.iv[0] + f.iv[2] + f.iv[4]) / 3 - 16) / 16 : 0,
      efr != null ? Math.max(0, N0 - 0.5) * Math.max(0, -efr - 0.1) : 0,
      x.pot === 4 ? L : 0, x.pot === 5 ? L : 0
    ]
  }

  const GEMAS_ALTO_CAL = 50
  const MIN_SINAL = 5
  const pesoSinal = (n) => (n >= MIN_SINAL ? n / (n + 3) : 0)
  const ajusteSinais = (s) => (s ? pesoSinal(s[0]) * Math.min(0, s[1]) + pesoSinal(s[2]) * Math.max(0, s[3]) : 0)

  function liquidez(pub, x) {
    const L = pub.liq
    if (!L) return null
    const g = L.g[`${x.g}|${x.orb}`]
    const est = g != null ? g : L.global
    const classe = est <= L.cortes[0] ? 'rapido' : est >= L.cortes[1] ? 'devagar' : 'normal'
    return { classe, horas: Math.round((Math.exp(est) / 60) * 10) / 10 }
  }

  function fraco(pub, x) {
    if (!pub.loc || pub.opcoes?.kLocal == null) return false
    return !!(x.sh || x.attr.mega || x.attr.raro === 2 || (x.orb && (pub.grupos[x.g]?.[0] ?? 0) < 20))
  }

  const LOCAL_FAIXA = { folga: 0.25, meia: 0 }
  function notaLocal(nota, faixa) {
    if (nota == null || !Array.isArray(faixa) || !Number.isFinite(faixa[0]) || !Number.isFinite(faixa[1])) return nota
    const c = Math.min(faixa[1] + LOCAL_FAIXA.folga, Math.max(faixa[0] - LOCAL_FAIXA.folga, nota))
    return c + LOCAL_FAIXA.meia * (nota - c)
  }

  function local(pub, x) {
    const c = pub.loc[`${x.g}|${x.orb}|${x.pot}`] || pub.loc[`${x.g}|${x.orb}|0`]
    if (!c) return { corr: 0, neff: 0 }
    const nota = x.sh ? notaLocal(x.nota, pub.vlf?.[x.g]) : x.nota
    const v = c[0] + c[1] * (LN(Math.max(1, x.lv)) - 7) + c[2] * (nota != null ? nota - 4 : 0)
    const lim = Math.max(-LN(5), Math.min(LN(5), v))
    return { corr: lim * (c[3] / (c[3] + pub.opcoes.kLocal)), neff: c[3] }
  }

  function grade(pub, x) {
    if (x.nota == null) return null
    const t = pub.vzg?.[`${x.g}|${x.orb}|${x.pot}`] ?? pub.vzg?.[`${x.g}|${x.orb}|0`]
    if (!t) return { corr: 0, neff: 0 }
    const fl = LN(Math.max(1, x.lv)) / 0.2
    const fn = x.nota / 0.15
    const l0 = Math.floor(fl)
    const n0 = Math.floor(fn)
    const u = fl - l0
    const w = fn - n0
    let corr = 0
    let neff = 0
    for (const [dl, dn, p] of [[0, 0, (1 - u) * (1 - w)], [1, 0, u * (1 - w)], [0, 1, (1 - u) * w], [1, 1, u * w]]) {
      const r = t[l0 + dl]
      const i = r ? 1 + 2 * (n0 + dn - r[0]) : -1
      if (i >= 1 && i + 1 < r.length) { corr += p * r[i]; neff += p * r[i + 1] }
    }
    return { corr, neff }
  }

  function gradeFinal(pub, x) {
    const t = x.orb ? pub.vzf?.[`${x.g}|${x.pot}`] ?? pub.vzf?.[`${x.g}|0`] : null
    if (!t) return 0
    const r = t[Math.round(LN(Math.max(1, x.lv)) / 0.2)]
    const i = r ? 1 + Math.round((x.nota ?? 0) / 0.15) - r[0] : -1
    return i >= 1 && i < r.length ? r[i] : 0
  }

  function faixaFinal(pub, x, p) {
    if (x.sh || x.attr?.mega || !pub.vzh || !(p > 0)) return 0
    const b = `${x.orb}|${Math.round(LN(p) / 0.25)}`
    return (x.pot === 5 ? pub.vzh[`${b}|5`] : undefined) ?? pub.vzh[b] ?? 0
  }

  function gradePerfil(pub, x, final) {
    const t = x.orb && x.nota != null && final > 0 ? pub.vzp?.[((x.sh ? 1 : 0) + (x.attr?.mega ? 2 : 0)) * 10 + (x.pot || 1)] : null
    if (!t) return 0
    const fl = LN(Math.max(1, x.lv)) / 0.2
    const fnb = x.nota / 0.15
    const fp = LN(final) / 0.35
    const lb = Math.round(fl)
    const nb = Math.round(fnb)
    const pb = Math.round(fp)
    const exata = t[`${lb}|${nb}|${pb}`]
    if (exata != null) return exata
    let melhor = null
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        for (let q = -1; q <= 1; q++) {
          const v = t[`${lb + i}|${nb + j}|${pb + q}`]
          if (v == null) continue
          const d = (lb + i - fl) ** 2 + (nb + j - fnb) ** 2 + (pb + q - fp) ** 2
          if (!melhor || d < melhor.d) melhor = { d, v }
        }
      }
    }
    return melhor ? melhor.v : 0
  }

  function curvaEm(tab, v) {
    const f = Math.max(0, Math.min(tab.length - 1, v / 0.05))
    const i = Math.min(tab.length - 2, Math.floor(f))
    return tab[i] + (tab[i + 1] - tab[i]) * (f - i)
  }

  function biasReferencia(b, t, sh, faixa) {
    if (t.m === 1) return b.bias.length > 2 ? b.bias[2] : b.bias[sh ? 1 : 0]
    return b.bias[sh ? 1 : 0] + (!sh && faixa != null ? b.ajusteBias?.[faixa] ?? 0 : 0)
  }

  const REF_ALCANCE = { raio: 4, perto: 1 }
  const pesoDistancia = (d) => (d <= REF_ALCANCE.perto ? 1 : Math.max(0, 1 - (d - REF_ALCANCE.perto) / (REF_ALCANCE.raio - REF_ALCANCE.perto)))

  function justoReferencia(b, x, pve = null, faixa = null) {
    const r = celulaReferencia(b, x, pve, faixa)
    return r ? r.justo : null
  }

  function celulaReferencia(b, x, pve = null, faixa = null) {
    const t = b?.cel?.[x.g]
    if (!t || x.nota == null) return null
    const lL = LN(Math.max(1, x.lv))
    const fl = lL / b.passoL
    const fnb = x.nota / b.passoN
    const lb = Math.round(fl)
    const nb = Math.round(fnb)
    let melhor = null
    for (let i = -REF_ALCANCE.raio; i <= REF_ALCANCE.raio; i++) {
      for (let j = -1; j <= 1; j++) {
        const v = t[`${lb + i}|${nb + j}`]
        if (v == null) continue
        const d = (lb + i - fl) ** 2 + (nb + j - fnb) ** 2
        if (!melhor || d < melhor.d) melhor = { d, v: Array.isArray(v) ? v[0] : v, c: Array.isArray(v) ? v : null, l: (lb + i) * b.passoL, n: (nb + j) * b.passoN }
      }
    }
    const peso = melhor ? pesoDistancia(Math.sqrt(melhor.d)) : 0
    if (!(peso > 0)) return null
    const c = b.curvas[x.sh ? 1 : 0]
    let ajuste = c.kp * (lL - melhor.l) + curvaEm(c.fl, lL) - curvaEm(c.fl, melhor.l) + curvaEm(c.fn, x.nota) - curvaEm(c.fn, melhor.n)
    if (melhor.c && pve > 0 && t.k != null && t.m !== 1) {
      const lim = b.limitePve ?? 0.3
      const dp = Math.max(-lim, Math.min(lim, LN(pve) + t.k - (melhor.c[2] + lL)))
      ajuste += melhor.c[1] * dp
    }
    return { justo: Math.exp(melhor.v + ajuste - biasReferencia(b, t, x.sh, faixa)) + (t.m ? b.pedra[x.sh ? 1 : 0] : 0), peso }
  }

  function termoReferencia(b, x, p50, tm = {}) {
    if (!b || !x?.orb || !(p50 > 0)) return { f: 1, justo: null }
    const faixa = p50 < b.cortes[0] ? 0 : p50 < b.cortes[1] ? 1 : 2
    const cel = celulaReferencia(b, x, tm.pve, faixa)
    const justo = cel ? cel.justo : null
    const t = b.cel?.[x.g]
    const mega = t?.m === 1
    const comPve = !mega && x.sh && tm.pve > 0 && t?.k != null && b.pesosPve
    const w = comPve ? b.pesosPve[faixa] : b.pesos[mega ? (x.sh && b.pesos.length > 3 ? 3 : 2) : x.sh ? 1 : 0][faixa]
    if (!(justo > 0) || !(w > 0)) return { f: 1, justo }
    const r = LN(p50 / justo)
    const c = Math.abs(r) > b.teto ? Math.sign(r) * b.teto - r : 0
    const d = cel.peso * Math.max(-b.max, Math.min(b.max, c + w * (-r - c)))
    return { f: Math.exp(d), justo }
  }

  function itensConsumidos(b, x, tm = {}, cambio = 1) {
    const ff = b?.tmFator
    if (!ff || !b.tm || !x || !Number.isFinite(ff.k)) return { tm: 0, part: null }
    const nativo = x.orb ? 1 : cambio > 0 ? cambio : 0
    const custos = [0, ff.k * b.tm.z, ff.k * b.tm.a, ff.k * (b.tm.z + b.tm.a)]
    return {
      tm: nativo * custos[(tm.z ? 1 : 0) + (tm.a ? 2 : 0)],
      part: x.orb && x.sh && x.attr?.mega && Array.isArray(ff.ms) ? { p: ff.ms, custos } : null
    }
  }

  function semTm(y, part) {
    if (!part || !(y > 0) || !(part.p[1] + part.p[2] + part.p[3] > 0)) return y
    const alvo = LN(y)
    let lo = 0
    let hi = y
    for (let i = 0; i < 60; i++) {
      const m = (lo + hi) / 2
      let s = 0
      for (let k = 0; k < 4; k++) if (part.p[k] > 0) s += part.p[k] * LN(m + part.custos[k])
      if (s > alvo) hi = m
      else lo = m
    }
    return (lo + hi) / 2
  }

  function iguaisDasCelulas(cel, L, nota, passo) {
    if (!cel || nota == null) return null
    const lb = Math.round(L / passo.nivel)
    const nb = Math.round(nota / passo.nota)
    const pares = []
    let n = 0
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const c = cel[`${lb + i}|${nb + j}`]
        if (!c) continue
        pares.push(c)
        n += c[0]
      }
    }
    if (n < passo.minimo) return null
    pares.sort((a, b) => a[1] - b[1])
    let acc = 0
    for (let k = 0; k < pares.length; k++) {
      acc += pares[k][0]
      if (acc * 2 > n) return { mediana: pares[k][1], n }
      if (acc * 2 === n) return { mediana: Math.sqrt(pares[k][1] * pares[k + 1][1]), n }
    }
    return null
  }

  function vizinhanca(pub, x) {
    const v = pub.viz[`${x.g}|${x.orb}|${faixaNivel(x.lv)}`] || pub.viz[`${x.g}|${x.orb}|*`]
    return v ? { corr: v[1], neff: v[2] } : { corr: 0, neff: 0 }
  }

  function preverLinha(pub, x) {
    const z = [1, LN(Math.max(1, x.lv)) - 5, x.nota != null ? x.nota - 3.5 : 0, x.orb]
    const g = coefDe(pub.grupos[x.g])
    const fa = coefDe(pub.familias[x.fam])
    const base = atributos(x, pub.opcoes, pub.ttsTipico)
    const h = somaProduto(pub.beta, base) + (fa ? somaProduto(fa.coef, z) : 0) + (g ? somaProduto(g.coef, z) : 0)
    const viz = fraco(pub, x) ? local(pub, x) : grade(pub, x) || vizinhanca(pub, x)
    let ajuste = 0
    if (pub.arv) {
      const atrib = [...base, LN(1 + viz.neff), viz.corr, h - 17, LN(1 + (g?.n || 0)), LN(1 + (fa?.n || 0)), g ? g.coef[1] : 0, g ? g.coef[2] : 0]
      ajuste = pub.arv.base
      for (const a of pub.arv.nos) ajuste += avaliar(a, atrib)
    }
    const centro = h + viz.corr + ajuste + ajusteSinais(pub.sin?.[x.g])
    const liq = liquidez(pub, x)
    const l = liq ? liq.classe[0] : ''
    const fn = faixaNeff(viz.neff)
    const c0 = pub.cal[`${x.orb}|${fn}${l}`] || pub.cal[`${x.orb}|${fn}`] || pub.cal[`${x.orb}|*`] || null
    const alto = x.orb && Math.exp(centro) / x.taxa >= GEMAS_ALTO_CAL ? pub.cal[`1|A${l}`] || pub.cal['1|A'] : null
    const c = c0 && alto ? alto.map((v, i) => (i === 2 ? c0[2] : c0[2] + v - alto[2])) : c0
    const semFicha = !(x.f && Array.isArray(x.f.iv))
    const desloca = (q) => (c ? c[ORDEM_Q.indexOf(q)] : PADRAO_Q[q])
    const nativo = (v) => Math.exp(v) / x.taxa
    const larg = desloca('q80') - desloca('q20')
    return {
      p10: nativo(centro + desloca('q10')),
      p20: nativo(centro + desloca('q20')),
      p50: nativo(centro + desloca('q50')),
      p80: nativo(centro + desloca('q80')),
      p90: nativo(centro + desloca('q90')),
      neff: viz.neff,
      grupo: g?.n || 0,
      confianca: Math.round(100 * Math.max(0.05, Math.min(0.95, Math.exp(-larg) * ((viz.neff / (viz.neff + 2)) * 0.6 + 0.4) * (semFicha ? 0.85 : 1))))
    }
  }

  function visto(pub, x) {
    const f = pub.vis?.[`${x.sh}|${x.attr?.mega ? 1 : 0}`]
    if (!f) return x
    const lim = (v, a, b) => (a == null || b == null ? v : Math.min(b, Math.max(a, v)))
    const lv = Math.exp(lim(LN(Math.max(1, x.lv)) - 5, f[0], f[1]) + 5)
    const nota = x.nota == null ? x.nota : lim(x.nota - 3.5, f[2], f[3]) + 3.5
    return lv === x.lv && nota === x.nota ? x : { ...x, lv, nota }
  }

  const TETO_NOTA = { k: 0.5, max: 2, smax: 3 }
  function acimaDoTeto(f, nota) {
    if (!Array.isArray(f) || nota == null || f[3] == null || !(f[4] > 0)) return 1
    const d = nota - 3.5 - f[3]
    if (!(d > 0)) return 1
    return Math.min(TETO_NOTA.max, Math.exp(Math.min(TETO_NOTA.smax, f[4]) * TETO_NOTA.k * LN(1 + d / TETO_NOTA.k)))
  }

  function nivelPiso(lmin, lv) {
    return Number.isFinite(lmin) && LN(Math.max(1, lv)) < lmin ? Math.exp(lmin) : null
  }

  const NIVEL_MEGA = { escopo: 'sh', passo: 0.2 }
  function niveisAcima(x, lmax) {
    const e = NIVEL_MEGA.escopo
    if (!e || !x.attr?.mega || (e === 'sh' && !x.sh)) return []
    const L0 = LN(Math.max(1, x.lv))
    const fim = Number.isFinite(lmax) ? lmax : 9
    const out = []
    for (let k = Math.floor(L0 / NIVEL_MEGA.passo) + 1; k * NIVEL_MEGA.passo < fim; k++) out.push(Math.exp(k * NIVEL_MEGA.passo))
    if (fim > L0) out.push(Math.exp(fim))
    return out
  }

  function bandaRotulo(p50, orb, sh) {
    if (orb) return sh ? 'sh' : p50 < 20 ? 'a' : p50 < 150 ? 'b' : 'c'
    return p50 < 1e8 ? 'a' : 'c'
  }

  function rotular(pub, r, x) {
    const q = pub.rot && (pub.rot[`${x.orb}|${bandaRotulo(r.p50, x.orb, x.sh)}`] || pub.rot[`${x.orb}|*`])
    if (!q) return r
    const p20 = r.p50 * Math.exp(q[0])
    const p50 = r.p50 * Math.exp(q[1])
    const p80 = r.p50 * Math.exp(q[2])
    return { ...r, p10: Math.min(r.p10 * Math.exp(q[1]), p20), p20, p50, p80, p90: Math.max(r.p90 * Math.exp(q[1]), p80) }
  }

  const FORMAS = { eps: 0.23, peso: 0.25, pesoFora: 1 }
  const foraDaFaixa = (nota, faixa) => !Array.isArray(faixa) || !Number.isFinite(faixa[1]) || (nota != null && nota > faixa[1] + LOCAL_FAIXA.folga)
  const antesDe = (q, s) => q !== s && q.depois.includes(s.sp)

  function regraFormas(nos, s, fora = false, eps = FORMAS.eps) {
    if (!s.sh || !(s.m > 0)) return s.m
    let alvo = 0
    for (const q of nos) if (q.m > 0 && antesDe(q, s)) alvo = Math.max(alvo, q.m * (q.pw > 0 && s.pw > q.pw ? (s.pw / q.pw) ** eps : 1))
    return alvo > s.m ? s.m * (alvo / s.m) ** (fora ? FORMAS.pesoFora : FORMAS.peso) : s.m
  }

  function nosDaFamilia(lista, sp, origem, canonica, familia) {
    const fam = familia(sp)
    const nos = new Map()
    for (const f of lista) {
      const c = canonica(Number(f?.speciesId))
      if (c == null || familia(c) !== fam || f.nota == null || !Number.isFinite(Number(f.nota))) continue
      const pref = Number(f.speciesId) === Number(origem) ? 2 : Number(f.speciesId) === c ? 1 : 0
      if (nos.has(c) && nos.get(c).pref >= pref) continue
      nos.set(c, { sp: c, pref, nota: Number(f.nota), pw: Number(f.poder) > 0 ? Number(f.poder) : 0, depois: (Array.isArray(f.depois) ? f.depois : []).map((d) => canonica(Number(d))).filter((d) => d != null) })
    }
    return nos.has(sp) ? [...nos.values()] : null
  }

  function fatorFormas(pub, pk, moeda, x, r) {
    if (!x.sh || !Array.isArray(pk.formas) || !(r.p50 > 0)) return 1
    const nos = nosDaFamilia(pk.formas, x.sp, pk.origem, (id) => (pub.esp[pub.alias?.[id] ?? id] ? pub.alias?.[id] ?? id : null), (id) => pub.esp[id]?.[0])
    if (!nos || nos.length < 2) return 1
    const s = nos.find((n) => n.sp === x.sp)
    s.m = r.p50
    s.sh = x.sh
    for (const n of nos) if (antesDe(n, s)) n.m = preverBruto(pub, { ...pk, speciesId: n.sp, nota: n.nota, formas: null }, moeda)?.p50 ?? 0
    return regraFormas(nos, s, foraDaFaixa(x.nota, pub.vlf?.[x.g])) / r.p50
  }

  function prever(pub, pk, moeda, semArred = false) {
    if (!pub || pub.formato !== 1 || !pk) return null
    const x = linha(pub, pk, moeda)
    if (!x) return null
    const r = preverBruto(pub, pk, moeda, x)
    const k = fatorFormas(pub, pk, moeda, x, r)
    const arred = (v) => semArred ? v : (moeda === 'orb' ? Math.max(1, Math.round(v)) : Math.max(1, Math.round(v / 1000) * 1000))
    const mb = fatorBriao(x, pk.briao, r.p50 * k + r.tm)
    const fim = (v) => arred((v * k + r.tm) * mb)
    return { p10: fim(r.p10), p20: fim(r.p20), p50: fim(r.p50), p80: fim(r.p80), p90: fim(r.p90), confianca: r.confianca, vizinhos: Math.round(r.neff * 10) / 10, grupo: r.grupo, briao: mb !== 1 }
  }

  const MISTURA_BRIAO = { peso: 0.5, max: 3 }
  function fatorBriao(x, briao, p50) {
    const b = Number(briao)
    if (!x.orb || !x.sh || !(b > 0) || !(p50 > 0)) return 1
    const r = Math.max(-LN(MISTURA_BRIAO.max), Math.min(LN(MISTURA_BRIAO.max), LN(b / p50)))
    return Math.exp(MISTURA_BRIAO.peso * r)
  }

  function preverBruto(pub, pk, moeda, x0 = null) {
    const x = x0 || linha(pub, pk, moeda)
    if (!x) return null
    let rl = preverLinha(pub, visto(pub, x))
    const piso = nivelPiso(pub.vnf?.[x.g], x.lv)
    if (piso != null) {
      const rp = preverLinha(pub, visto(pub, { ...x, lv: piso }))
      if (rp.p50 < rl.p50) rl = rp
    }
    const fv = pub.vis?.[`${x.sh}|1`]
    for (const lv of niveisAcima(x, fv && fv[1] != null ? fv[1] + 5 : null)) {
      const ra = preverLinha(pub, visto(pub, { ...x, lv }))
      if (ra.p50 < rl.p50) rl = ra
    }
    const r0 = rotular(pub, rl, x)
    const ig = pub.igp ? iguaisDasCelulas(pub.igu?.[`${x.g}|${x.orb}|${x.pot}`], LN(Math.max(1, x.lv)), x.nota, pub.igp) : null
    const kIg = ig && rl.p50 > 0 ? (ig.mediana / rl.p50) ** pub.igp.peso : 1
    const f0 = kIg * Math.exp(gradeFinal(pub, x))
    const fh = Math.exp(faixaFinal(pub, x, r0.p50 * f0))
    const tb = termoReferencia(pub.vzb, x, r0.p50 * f0 * fh, { pve: Number(pk.pve) > 0 ? Number(pk.pve) : null })
    const it = itensConsumidos(pub.vzb, x, { z: !!pk.tmElemental, a: pk.tmAoe === true || pk.tmAoe === 1 }, pub.cambio)
    const y = r0.p50 * f0 * fh * tb.f
    const m0 = semTm(y, it.part)
    const f = y > 0 ? (m0 / r0.p50) : f0 * fh * tb.f
    const k = f * Math.exp(gradePerfil(pub, x, m0)) * acimaDoTeto(pub.vis?.[`${x.sh}|${x.attr?.mega ? 1 : 0}`], x.nota)
    return { ...r0, p10: r0.p10 * k, p20: r0.p20 * k, p50: r0.p50 * k, p80: r0.p80 * k, p90: r0.p90 * k, tm: it.tm }
  }

  return { FICHA_NO_PRECO, MISTURA_BRIAO, fatorBriao, prever, visto, acimaDoTeto, TETO_NOTA, nivelPiso, NIVEL_MEGA, niveisAcima, notaLocal, LOCAL_FAIXA, FORMAS, foraDaFaixa, regraFormas, nosDaFamilia, itensConsumidos, semTm, preverLinha, gradeFinal, faixaFinal, gradePerfil, iguaisDasCelulas, justoReferencia, termoReferencia, linha, atributos, faixaNivel, faixaNeff, bandaRotulo, rotular, FORMATO: 1 }
})
