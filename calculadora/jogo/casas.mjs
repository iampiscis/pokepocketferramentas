


























































export const RARIDADES_CASA = [
  { id: 'comum', rotulo: 'Comum', en: 'Common', bonecos: 1, xpShare: 0.25, peso: 74.5 },
  { id: 'incomum', rotulo: 'Incomum', en: 'Uncommon', bonecos: 1, xpShare: 0.4, peso: 20 },
  { id: 'rara', rotulo: 'Rara', en: 'Rare', bonecos: 1, xpShare: 0.75, peso: 5 },
  { id: 'mitica', rotulo: 'Mítica', en: 'Mythic', bonecos: 1, xpShare: 1, peso: 0.5 },
  { id: 'lendaria', rotulo: 'Lendária', en: 'Legendary', bonecos: 2, xpShare: 1, peso: 0.005 },
];

export const raridadeCasaPorId = new Map(RARIDADES_CASA.map((r) => [r.id, r]));


export const DIGITOS_NUMERO_CASA = 6;








export const numeroDaCasa = (id) => `#${String(Math.max(0, Math.floor(Number(id) || 0))).padStart(DIGITOS_NUMERO_CASA, '0')}`;









export const MAX_CASAS_EM_USO = 5;












export const CUSTO_CRAFT_CASA = 5;
export const CRAFT_CASA = Object.freeze({ comum: 'incomum', incomum: 'rara' });


export const raridadeDoCraftCasa = (de) => (Object.hasOwn(CRAFT_CASA, de) ? CRAFT_CASA[de] : null);


export const nivelDaRaridade = (id) => RARIDADES_CASA.findIndex((r) => r.id === id);


export const bonecosDaRaridade = (id) => raridadeCasaPorId.get(id)?.bonecos ?? 0;







export const xpShareDaRaridade = (id) => raridadeCasaPorId.get(id)?.xpShare ?? 0;








export function sortearRaridadeCasa(aleatorio = Math.random) {
  const total = RARIDADES_CASA.reduce((s, r) => s + r.peso, 0);
  let n = aleatorio() * total;
  for (const r of RARIDADES_CASA) {
    if (n < r.peso) return r.id;
    n -= r.peso;
  }

  return RARIDADES_CASA[0].id;
}







export function melhorCasa(itensPorRaridade) {
  for (let i = RARIDADES_CASA.length - 1; i >= 0; i--) {
    const r = RARIDADES_CASA[i];
    if ((itensPorRaridade?.[r.id] ?? 0) > 0) return r.id;
  }
  return null;
}
