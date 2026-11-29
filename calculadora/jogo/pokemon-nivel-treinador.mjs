
export const FOLGA_NIVEL_POKEMON = 5;


export function nivelMinimoTreinador(nvPokemon) {
  return Math.max(1, Math.floor(Number(nvPokemon) || 1) - FOLGA_NIVEL_POKEMON);
}


export function podeUsarPokemon(nvTreinador, pk) {
  if (!pk) return false;
  if (pk.starter) return true;
  return (pk.level ?? 0) <= (nvTreinador ?? 0) + FOLGA_NIVEL_POKEMON;
}
