

































import { TIPOS_SAZONAIS } from './dia-sazonal.mjs';
import { especiesDoOvo } from './chocadeira.mjs';
import { chavePokedex } from './pokedex.mjs';


export const BESTIARIO_DEGRAUS = Object.freeze([
  Object.freeze({ abates: 25_000, bp: 5 }),
  Object.freeze({ abates: 50_000, bp: 15 }),
  Object.freeze({ abates: 100_000, bp: 50 }),
]);


export const TIPOS_BESTIARIO = TIPOS_SAZONAIS;


export function degrauDoBestiario(k) {
  const n = Number(k) || 0;
  let d = 0;
  for (const g of BESTIARIO_DEGRAUS) if (n >= g.abates) d++;
  return d;
}


export const bpDaEspecie = (k) => BESTIARIO_DEGRAUS[degrauDoBestiario(k) - 1]?.bp ?? 0;


export const proximoDegrauDoBestiario = (k) => BESTIARIO_DEGRAUS.find((g) => (Number(k) || 0) < g.abates) ?? null;





export const ehAbateDeDegrau = (k) => BESTIARIO_DEGRAUS.some((g) => g.abates === k);


export const pctDoBp = (bp) => (Number(bp) || 0) / 100;






export function especiesDoBestiario(huntsJogaveis, especiePorId) {
  const nivelDe = new Map();
  for (const h of huntsJogaveis ?? []) {
    for (const e of h?.especies ?? []) {
      const id = Number(e?.pokeId);
      const nv = Number(h?.nivel) || 0;
      if (!nivelDe.has(id) || nv < nivelDe.get(id)) nivelDe.set(id, nv);
    }
  }
  const vistas = new Set();
  const out = [];
  for (const pokeId of especiesDoOvo(huntsJogaveis)) {
    const chave = chavePokedex(pokeId);
    if (chave == null || vistas.has(chave)) continue;
    const esp = especiePorId?.(pokeId);
    if (!esp) continue;
    const tipos = [...new Set([esp.type1, esp.type2].map((t) => String(t ?? '').toUpperCase()))]
      .filter((t) => TIPOS_BESTIARIO.includes(t));
    if (!tipos.length) continue;
    vistas.add(chave);
    out.push({ chave, pokeId, tipos, nivel: nivelDe.get(pokeId) ?? 0 });
  }
  return out;
}





export function bonusPorTipo(lista, abatesDe) {
  const out = Object.fromEntries(TIPOS_BESTIARIO.map((t) => [t, 0]));
  for (const e of lista ?? []) {
    const bp = bpDaEspecie(abatesDe?.(e.chave));
    if (!bp) continue;
    for (const t of e.tipos) if (t in out) out[t] += bp;
  }
  return out;
}


export function multBestiario(bpPorTipo, tipos) {
  if (!bpPorTipo || !Array.isArray(tipos)) return 1;
  let bp = 0;
  for (let i = 0; i < tipos.length; i++) {
    const t = tipos[i];

    if (tipos.indexOf(t) === i) bp += Number(bpPorTipo[t]) || 0;
  }
  return bp > 0 ? 1 + bp / 10_000 : 1;
}
