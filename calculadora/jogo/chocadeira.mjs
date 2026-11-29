

























































import { DEX_LENDARIO_OU_MITICO } from './mistico.mjs';
import { isOutlandPokeId } from './outland.mjs';
import { isMegaPokeId } from './megas.mjs';
import { dexBaseDaForma } from './formas.mjs';
import { HORAS_OVO_SHINY, OVO_SHINY_ITEM_ID } from './ovo-shiny.mjs';








export const OVOS = Object.freeze([
  Object.freeze({ id: 'p2', itemId: 70091, potencia: 2, preco: 20_000_000, horas: 6, nome: 'Mystery Egg P2' }),
  Object.freeze({ id: 'p3', itemId: 70092, potencia: 3, preco: 120_000_000, horas: 12, nome: 'Mystery Egg P3' }),
  Object.freeze({ id: 'p4', itemId: 70093, potencia: 4, preco: 250_000_000, horas: 24, nome: 'Mystery Egg P4' }),
]);






export const OVO_SHINY = Object.freeze({
  id: 'shiny', itemId: OVO_SHINY_ITEM_ID, potencia: null, horas: HORAS_OVO_SHINY, nome: 'Shiny Egg', shiny: true,
});


export const TODOS_OS_OVOS = Object.freeze([...OVOS, OVO_SHINY]);

export const OVO_POR_ID = new Map(TODOS_OS_OVOS.map((o) => [o.id, o]));
export const OVO_POR_ITEM = new Map(TODOS_OS_OVOS.map((o) => [o.itemId, o]));
export const ehItemOvo = (itemId) => OVO_POR_ITEM.has(Number(itemId));


export const BULBO_FATOR = 0.75;







export const duracaoDoOvo = (ovo, comLuz = false) =>
  Math.round((ovo?.horas ?? 0) * 3600_000 * (comLuz ? BULBO_FATOR : 1));


export const CHOCADEIRAS_GRATIS = 1;


export const CHOCADEIRAS_MAX = 6;


export const PRECO_CHOCADEIRA_DIAMANTES = 50;





export const PRECO_BULBO_DIAMANTES = 3;





















export function normalizarChocadeira(bruto) {
  const b = bruto && typeof bruto === 'object' && !Array.isArray(bruto) ? bruto : {};
  const total = Math.max(
    CHOCADEIRAS_GRATIS,
    Math.min(CHOCADEIRAS_MAX, Math.floor(Number(b.total)) || CHOCADEIRAS_GRATIS),
  );
  const usados = new Set();
  const ovos = [];
  for (const o of Array.isArray(b.ovos) ? b.ovos : []) {
    const slot = Math.floor(Number(o?.slot));
    const def = OVO_POR_ID.get(String(o?.ovo ?? ''));
    const inicio = Number(o?.inicio);
    const fimGravado = Number(o?.fim);
    if (!def || !Number.isInteger(slot) || slot < 0 || slot >= total || usados.has(slot)) continue;
    if (!Number.isFinite(inicio) || !Number.isFinite(fimGravado) || !(inicio > 0) || !(fimGravado > inicio)) continue;
    usados.add(slot);
    const luz = o?.luz === true;
    const ovo = { slot, ovo: def.id, inicio, fim: Math.min(fimGravado, inicio + duracaoDoOvo(def, luz)) };
    if (luz) ovo.luz = true;
    ovos.push(ovo);
  }
  ovos.sort((a, b2) => a.slot - b2.slot);
  return { total, ovos };
}


export const ovoNoSlot = (estado, slot) => estado.ovos.find((o) => o.slot === slot) ?? null;


export const temLuz = (estado, slot) => ovoNoSlot(estado, Number(slot))?.luz === true;





export const fimDoOvo = (inicio, def, comLuz) => inicio + duracaoDoOvo(def, comLuz);


export function primeiroSlotLivre(estado) {
  for (let s = 0; s < estado.total; s++) if (!ovoNoSlot(estado, s)) return s;
  return null;
}






export function motivoRecusaColocar(estado, slot, ovoId) {
  if (!OVO_POR_ID.has(String(ovoId))) return 'chocadeira.ovoInvalido';
  const s = Number(slot);
  if (!Number.isInteger(s) || s < 0 || s >= CHOCADEIRAS_MAX) return 'chocadeira.slotInvalido';
  if (s >= estado.total) return 'chocadeira.slotTrancado';
  if (ovoNoSlot(estado, s)) return 'chocadeira.slotOcupado';
  return null;
}















export function motivoRecusaAcender(estado, slot, agora = Date.now()) {




  const cru = typeof slot === 'string' ? slot.trim() : slot;
  const s = typeof cru === 'number' || (typeof cru === 'string' && cru !== '') ? Number(cru) : NaN;
  if (!Number.isInteger(s) || s < 0 || s >= CHOCADEIRAS_MAX) return 'chocadeira.slotInvalido';
  if (s >= estado.total) return 'chocadeira.luzSemChocadeira';
  const ovo = ovoNoSlot(estado, s);
  if (!ovo) return 'chocadeira.luzSemOvo';
  if (ovo.luz === true) return 'chocadeira.jaTemLuz';
  if (ovo.fim <= agora) return 'chocadeira.luzOvoPronto';
  return null;
}


export const ovosProntos = (estado, agora) => estado.ovos.filter((o) => o.fim <= agora);


export function proximoFim(estado) {
  let menor = Infinity;
  for (const o of estado.ovos) if (o.fim < menor) menor = o.fim;
  return menor;
}






const dexBase = (id) => (id >= 13000 ? id % 1000 : dexBaseDaForma(id) ?? id);













export function podeChocarDoOvo(id) {
  const n = Number(id);
  return !isOutlandPokeId(n) && !isMegaPokeId(n) && !DEX_LENDARIO_OU_MITICO.has(dexBase(n));
}







export function especiesDoOvo(huntsJogaveis) {
  const ids = new Set();
  for (const h of huntsJogaveis ?? []) {
    if (h?.area === 'outland') continue;
    for (const e of h.especies ?? []) ids.add(Number(e.pokeId));
  }
  return [...ids]
    .filter((id) => Number.isInteger(id) && id > 0 && podeChocarDoOvo(id))
    .sort((a, b) => a - b);
}






export function especiesDoOvoShiny(huntsJogaveis, temArteShiny) {
  return especiesDoOvo(huntsJogaveis).filter((id) => !!temArteShiny?.(id));
}


export function sortearEspecieDoOvo(ids, aleatorio = Math.random) {
  if (!ids?.length) return null;
  return ids[Math.floor(aleatorio() * ids.length)] ?? ids[ids.length - 1];
}
