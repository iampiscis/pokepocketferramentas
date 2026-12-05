self.window = self
const ORIGEM = 'https://briaoale.github.io/tools/'
const ARQUIVOS = ['catalogo/especies.js', 'catalogo/pve-power.js', 'motor/market-bonuses.js', 'motor/pve-pricing.js', 'js/nota.js', 'js/central.js']
const VALIDADE = 30 * 60000
const STATS = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'speed']
let central = null
let dados = null

async function lerPrecos() {
  if (dados && Date.now() - dados.em < VALIDADE) return dados
  const r = await fetch(ORIGEM + 'precos.json', { cache: 'no-cache' })
  if (!r.ok) throw new Error('precos')
  const precos = await r.json()
  dados = { em: Date.now(), precos, linhas: self.PokeIdleCentral.linhas(precos) }
  return dados
}

function preco(pk) {
  const e = central.species.get(Number(pk.speciesId))
  if (!e || !pk.ivs) return null
  const { precos, linhas } = dados
  const refino = pk.refino && typeof pk.refino === 'object' ? Object.fromEntries(STATS.filter((k) => Number(pk.refino[k]) > 0).map((k) => [k, Number(pk.refino[k])])) : {}
  const ficha = { nome: e.n, level: Number(pk.level), potencia: Number(pk.potencia) || 1, quality: Number(pk.quality) || 1, nota: Number.isFinite(pk.nota) ? pk.nota : null, shiny: !!pk.shiny, ivs: pk.ivs, refinoActual: refino, tmElemental: pk.tmElemental || null, tmAoe: pk.tmAoe === true }
  const r = self.PokeIdlePvePricing.priceSheet(central, ficha, {
    rows: linhas,
    itemPrices: precos.itens,
    currentItems: {},
    now: Date.parse(precos.geradoEm),
    ...(Number.isFinite(precos.correcao?.bias) ? { bias: precos.correcao.bias } : {}),
    ...(precos.correcao ? { correcao: precos.correcao } : {})
  })
  return r?.available && r.median > 0 ? r.median : null
}

self.onmessage = async (ev) => {
  const { id, pk } = ev.data || {}
  let justo = null
  try {
    if (!central) {
      importScripts(...ARQUIVOS.map((a) => ORIGEM + a))
      central = self.PokeIdleCentral.create(self)
    }
    await lerPrecos()
    justo = preco(pk)
  } catch {}
  self.postMessage({ id, justo })
}
