

















































import { chaveDoDiaSazonal } from './dia-sazonal.mjs';


export const PREY_CARTELAS = 2;


export const PREY_CARTELA2_DIAMANTES = 100;


export const PREY_OPCOES = 9;










export const PREY_REGIOES = Object.freeze(['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'paldea']);


export const PREY_REGIOES_MIN = 2;






export function regioesDoPedido(v) {
  if (!Array.isArray(v) || v.length > PREY_REGIOES.length) return null;
  if (!v.every((r) => typeof r === 'string' && PREY_REGIOES.includes(r))) return null;
  if (new Set(v).size !== v.length || v.length < PREY_REGIOES_MIN) return null;
  return PREY_REGIOES.filter((r) => v.includes(r));
}





export function regioesGravadas(v) {
  const r = regioesDoPedido(v);
  return r && r.length < PREY_REGIOES.length ? r : null;
}


export function regioesDasCartelas(automation) {
  const bruto = Array.isArray(automation?.preyRegioes) ? automation.preyRegioes : [];
  return Array.from({ length: PREY_CARTELAS }, (_, i) => regioesGravadas(bruto[i]));
}


export const poolDasRegioes = (pool, regioes) => (regioes ? (pool ?? []).filter((e) => regioes.includes(e.regiao)) : (pool ?? []));


export const PREY_BONUS = Object.freeze(['dano', 'defesa', 'captura', 'spawn']);





export const PREY_CATEGORIAS = Object.freeze(['pokemon', 'bonus', 'estrelas']);





export const PREY_ROLETADA_INTEIRA = 'tudo';


export const PREY_ESTRELAS_MAX = 5;


export const PREY_CHANCE_ESTRELAS_MIL = Object.freeze([550, 300, 100, 45, 5]);


export const PREY_CHANCE_BONUS_MIL = 250;





export const PREY_VALOR = Object.freeze({
  dano: Object.freeze([10, 20, 30, 40, 50]),
  defesa: Object.freeze([10, 20, 30, 40, 50]),
  captura: Object.freeze([2, 4, 6, 8, 10]),
  spawn: Object.freeze([1, 2, 3, 4, 5]),
});


export const PREY_MAX_EXTRAS = PREY_VALOR.spawn[PREY_ESTRELAS_MAX - 1];


export const PREY_CUSTO_BASE = 1_000_000;





const EXPOENTE_MAX = 33;


const N_MAX = 1_000;





export function custoDaRoletada(n) {
  const k = Math.max(0, Math.min(EXPOENTE_MAX, Math.floor(Number(n) || 0)));
  return PREY_CUSTO_BASE * 2 ** k;
}


export const valorDoPrey = (bonus, est) => PREY_VALOR[bonus]?.[est - 1] ?? 0;







export function sortearEstrelas(aleatorioInt) {
  const r = aleatorioInt(1000);
  let acumulado = 0;
  for (let i = 0; i < PREY_CHANCE_ESTRELAS_MIL.length; i++) {
    acumulado += PREY_CHANCE_ESTRELAS_MIL[i];
    if (r < acumulado) return i + 1;
  }
  return 1;
}


export const sortearBonus = (aleatorioInt) => PREY_BONUS[aleatorioInt(PREY_BONUS.length)] ?? PREY_BONUS[0];







export function sortearLista(pool, excluir, aleatorioInt) {
  const fora = new Set((excluir ?? []).map(Number));

  const livres = [...new Set((pool ?? []).map(Number))].filter((id) => Number.isSafeInteger(id) && id > 0 && !fora.has(id));
  const out = [];


  for (let i = 0; i < livres.length && out.length < PREY_OPCOES; i++) {
    const resto = livres.length - i;
    const j = i + Math.min(resto - 1, Math.max(0, Math.floor(Number(aleatorioInt(resto))) || 0));
    [livres[i], livres[j]] = [livres[j], livres[i]];
    out.push(livres[i]);
  }
  return out;
}



const ehObjeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const CHAVE_DIA_OK = /^\d{4}-\d{2}-\d{2}$/;


function contador(v, max = N_MAX) {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
}





const idValido = (v) => {
  const n = typeof v === 'number' || typeof v === 'string' ? Number(v) : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};












export function cartelaValida(c) {
  if (!ehObjeto(c)) return null;
  let lista = null;
  if (Array.isArray(c.lista)) {
    const ids = [...new Set(c.lista.map(idValido))];
    if (ids.length && ids.length <= PREY_OPCOES && ids.every((id) => id != null)) lista = ids;
  }


  let pk = !lista || c.pk == null ? null : idValido(c.pk);
  if (pk != null && !lista.includes(pk)) pk = null;
  const est = Number(c.est);
  const temResultado = !!lista && PREY_BONUS.includes(c.bonus) && Number.isInteger(est) && est >= 1 && est <= PREY_ESTRELAS_MAX;
  const n = Array.isArray(c.n) ? c.n : [];
  const nLimpo = PREY_CATEGORIAS.map((_, i) => contador(n[i]));
  if (!lista && pk == null && !temResultado && nLimpo.every((x) => x === 0)) return null;
  return { lista, pk, bonus: temResultado ? c.bonus : null, est: temResultado ? est : null, n: nLimpo };
}


export const cartelaCompleta = (c) => !!c && c.pk != null && !!c.bonus && !!c.est;


export const listaDaCartela = (c) => (Array.isArray(c?.lista) ? c.lista : []);


export const cartela2Liberada = (automation) => Number(automation?.preyCartela2) > 0;


export const cartelasLiberadas = (automation) => (cartela2Liberada(automation) ? PREY_CARTELAS : 1);






export function normalizarPrey(bruto, dia) {
  const vazio = { dia: String(dia ?? ''), cartelas: Array.from({ length: PREY_CARTELAS }, () => null) };
  if (!ehObjeto(bruto) || !CHAVE_DIA_OK.test(String(bruto.dia ?? '')) || bruto.dia !== dia) return vazio;
  const cartelas = Array.isArray(bruto.cartelas) ? bruto.cartelas : [];
  return { dia, cartelas: vazio.cartelas.map((_, i) => cartelaValida(cartelas[i])) };
}


export const preyDoMomento = (automation, t) => normalizarPrey(automation?.prey, chaveDoDiaSazonal(t));





export function efeitosDoPrey(automation, dia) {
  const prey = normalizarPrey(automation?.prey, dia);
  const liberadas = cartelasLiberadas(automation);
  const out = [];
  prey.cartelas.forEach((c, cartela) => {
    if (!cartelaCompleta(c) || cartela >= liberadas) return;
    out.push({ cartela, pk: c.pk, bonus: c.bonus, est: c.est, valor: valorDoPrey(c.bonus, c.est) });
  });
  return out;
}


export function multDanoPrey(efeitos, speciesId) {
  let m = 1;
  for (const e of efeitos ?? []) if (e.bonus === 'dano' && e.pk === speciesId) m *= 1 + e.valor / 100;
  return m;
}


export function multDefesaPrey(efeitos, speciesId) {
  let m = 1;
  for (const e of efeitos ?? []) if (e.bonus === 'defesa' && e.pk === speciesId) m *= 1 - e.valor / 100;
  return m;
}


export function multCapturaPrey(efeitos, speciesId) {
  let m = 1;
  for (const e of efeitos ?? []) if (e.bonus === 'captura' && e.pk === speciesId) m *= 1 + e.valor / 100;
  return m;
}


export function extrasDeSpawnPrey(efeitos, speciesId) {
  let n = 0;
  for (const e of efeitos ?? []) if (e.bonus === 'spawn' && e.pk === speciesId) n += e.valor;
  return Math.min(PREY_MAX_EXTRAS, n);
}







export function danoPve(dano, mult, aleatorio = Math.random) {
  if (mult === 1 || !(dano > 0) || !Number.isFinite(mult) || mult <= 0) return dano;
  const x = dano * mult;
  const chao = Math.floor(x);
  return Math.max(1, chao + (aleatorio() < x - chao ? 1 : 0));
}




export const indiceDaCategoria = (categoria) => PREY_CATEGORIAS.indexOf(categoria);


const CARTELA_NOVA = Object.freeze({ lista: null, pk: null, bonus: null, est: null, n: [0, 0, 0] });


function cartelaDoPedido(prey, liberadas, pedido) {
  const cartela = Number(pedido?.cartela);
  if (!Number.isInteger(cartela) || cartela < 0 || cartela >= PREY_CARTELAS) return { erro: 'prey.pedidoInvalido' };
  if (cartela >= liberadas) return { erro: 'prey.cartelaBloqueada' };
  if (String(pedido?.dia ?? '') !== prey.dia) return { erro: 'prey.diaVirou' };
  return { cartela, atual: prey.cartelas[cartela] };
}













export function planoDaRoletada(prey, liberadas, pedido) {
  const base = cartelaDoPedido(prey, liberadas, pedido);
  if (base.erro) return base;
  const { atual } = base;
  if (pedido?.categoria === PREY_ROLETADA_INTEIRA) {
    if (atual?.bonus || atual?.lista) return { erro: 'prey.jaRoletada' };
    return { custo: 0, i: -1 };
  }
  const i = indiceDaCategoria(pedido?.categoria);
  if (i < 0) return { erro: 'prey.pedidoInvalido' };
  if (!atual?.bonus) return { erro: 'prey.roleteAntes' };
  const n = atual?.n[i] ?? 0;
  if (Number(pedido?.n) !== n) return { erro: 'prey.mudou' };
  return { custo: custoDaRoletada(n), i };
}











export function cartelaDepoisDaRoletada(atual, i, sorteio) {
  const c = cartelaValida(atual) ?? CARTELA_NOVA;
  if (!Number.isInteger(i) || i < -1 || i >= PREY_CATEGORIAS.length) return null;


  const estOk = Number.isInteger(sorteio?.est) && sorteio.est >= 1 && sorteio.est <= PREY_ESTRELAS_MAX;
  if (i === -1) {
    if (!PREY_BONUS.includes(sorteio?.bonus) || !estOk) return null;
    if (!Array.isArray(sorteio?.lista) || !sorteio.lista.length) return null;
    const nova = cartelaValida({ ...c, lista: sorteio.lista, pk: null, bonus: sorteio.bonus, est: sorteio.est });

    return nova?.lista && nova.bonus && nova.est ? nova : null;
  }
  const n = c.n.slice();
  n[i] = Math.min(N_MAX, n[i] + 1);
  if (i === 0) {
    if (!Array.isArray(sorteio?.lista) || !sorteio.lista.length) return null;


    const nova = cartelaValida({ ...c, lista: sorteio.lista, pk: null, n });
    return nova?.lista ? nova : null;
  }


  const nova = i === 1
    ? (PREY_BONUS.includes(sorteio?.bonus) ? cartelaValida({ ...c, bonus: sorteio.bonus, n }) : null)
    : (estOk ? cartelaValida({ ...c, est: sorteio.est, n }) : null);
  return nova?.bonus && nova.est ? nova : null;
}







export function planoDaEscolha(prey, liberadas, pedido) {
  const base = cartelaDoPedido(prey, liberadas, pedido);
  if (base.erro) return base;
  const pk = idValido(pedido?.pk);
  if (pk == null) return { erro: 'prey.pedidoInvalido' };
  if (!listaDaCartela(base.atual).length) return { erro: 'prey.roleteAntes' };
  if (base.atual?.pk != null) return { erro: 'prey.jaEscolhido' };
  if (!listaDaCartela(base.atual).includes(pk)) return { erro: 'prey.foraDaLista' };
  return { cartela: base.cartela, pk };
}


export const cartelaDepoisDaEscolha = (atual, pk) => cartelaValida({ ...(cartelaValida(atual) ?? CARTELA_NOVA), pk });








export function repartirExtras(n, k, aleatorio = Math.random) {
  const total = Math.max(0, Math.min(PREY_MAX_EXTRAS, Math.floor(Number(n) || 0)));
  const manadas = Math.max(0, Math.floor(Number(k) || 0));
  const out = new Array(manadas).fill(0);
  if (!total || !manadas) return out;
  const ordem = Array.from({ length: manadas }, (_, i) => i);
  for (let i = manadas - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  for (let i = 0; i < total; i++) out[ordem[i % manadas]]++;
  return out;
}
