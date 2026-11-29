










































import { RARIDADES_CASA, numeroDaCasa, CUSTO_CRAFT_CASA, CRAFT_CASA } from './casas.mjs';





export const numeroDaBicicleta = (id) => numeroDaCasa(id);






const VELOCIDADE = { comum: 1, incomum: 1.2, rara: 1.6, mitica: 2, lendaria: 2.5 };


const VELOCIDADE_PRACA = { comum: 0.15, incomum: 0.25, rara: 0.5, mitica: 0.75, lendaria: 1 };


export const RARIDADES_BICICLETA = RARIDADES_CASA.map((r) => ({
  id: r.id,
  rotulo: r.rotulo,
  en: r.en,
  velocidade: VELOCIDADE[r.id],
  velocidadePraca: VELOCIDADE_PRACA[r.id],
  peso: r.peso,
}));









export const CUSTO_CRAFT_BICICLETA = CUSTO_CRAFT_CASA;
export const CRAFT_BICICLETA = CRAFT_CASA;


export const raridadeDoCraftBicicleta = (de) => (Object.hasOwn(CRAFT_BICICLETA, de) ? CRAFT_BICICLETA[de] : null);







export function raridadeBicicletaValida(v) {
  if (typeof v !== 'string') return null;
  return RARIDADES_BICICLETA.some((r) => r.id === v) ? v : null;
}


export const velocidadeDaRaridade = (id) =>
  RARIDADES_BICICLETA.find((r) => r.id === id)?.velocidade ?? 0;





export const fatorPassoNaHunt = (id) => 1 + velocidadeDaRaridade(id);


export const fatorPassoNaPraca = (id) => 1 + (RARIDADES_BICICLETA.find((r) => r.id === id)?.velocidadePraca ?? 0);









export function passoComBicicleta(passoMs, fator = 1) {
  const f = Number(fator);
  if (!Number.isFinite(f) || f <= 1) return passoMs;
  return Math.max(1, Math.round(passoMs / f));
}







export function sortearRaridadeBicicleta(aleatorio = Math.random) {
  const total = RARIDADES_BICICLETA.reduce((s, r) => s + r.peso, 0);
  let n = aleatorio() * total;
  for (const r of RARIDADES_BICICLETA) {
    if (n < r.peso) return r.id;
    n -= r.peso;
  }
  return RARIDADES_BICICLETA[0].id;
}
