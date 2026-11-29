















































import { PEDRA_POR_TIPO } from './pedras-evolucao.mjs';
import { isOutlandPokeId } from './outland.mjs';
import { montarEstagiosEvolutivos } from './teto-captura.mjs';
import { NOMES_OMITIDOS } from './spawns-filtro.mjs';


export const CHANCE_PEDRA_POR_ESTAGIO = [0.2, 0.35, 0.5];








export function estagioDaPedra(pokeId, estagios) {
  if (isOutlandPokeId(pokeId)) return 2;
  const info = estagios?.get?.(pokeId);
  if (!info || (info.elos ?? 1) <= 1) return 2;
  return Math.min(Math.max(Number(info.estagio) || 0, 0), 2);
}


export function pedrasDosTipos(especie) {
  const nomes = [especie?.type1, especie?.type2]
    .filter(Boolean)
    .map((t) => PEDRA_POR_TIPO[String(t).toUpperCase()])
    .filter(Boolean);
  return [...new Set(nomes)];
}


export function estagiosDoJogo(especies) {
  const noJogo = [...(especies ?? [])].filter((e) => e?.pokeId && !NOMES_OMITIDOS.has(e.name));
  const porId = new Map(noJogo.map((e) => [e.pokeId, e]));
  return montarEstagiosEvolutivos(noJogo, (id) => porId.get(id));
}






export function aplicarLootDePedras(especies) {
  const lista = [...(especies ?? [])];
  const estagios = estagiosDoJogo(lista);
  let comPedra = 0;
  for (const e of lista) {
    if (!e?.pokeId) continue;
    const pct = CHANCE_PEDRA_POR_ESTAGIO[estagioDaPedra(e.pokeId, estagios)];
    e.loot = pedrasDosTipos(e).map((name) => ({ name, chance: Math.round(pct * 1000), minCount: 1, maxCount: 1 }));
    if (e.loot.length) comPedra++;
  }
  return comPedra;
}
