
















export const PEDRA_POR_TIPO = {
  NORMAL: 'Sun Stone',
  FIRE: 'Fire Stone',
  WATER: 'Water Stone',
  GRASS: 'Leaf Stone',
  ELECTRIC: 'Thunder Stone',
  ICE: 'Ice Stone',
  FIGHTING: 'Punch Stone',
  POISON: 'Venom Stone',
  GROUND: 'Earth Stone',
  FLYING: 'Feather Stone',
  PSYCHIC: 'Enigma Stone',
  BUG: 'Cocoon Stone',
  ROCK: 'Rock Stone',
  GHOST: 'Darkness Stone',
  DRAGON: 'Ancient Stone',
  DARK: 'Darkness Stone',
  STEEL: 'Metal Stone',
  FAIRY: 'Heart Stone',
};







export const PEDRAS = new Set(Object.values(PEDRA_POR_TIPO));


export function TIPOS_DA_PEDRA(nome) {
  if (nome === 'Darkness Stone') return ['DARK', 'GHOST'];
  const achado = Object.entries(PEDRA_POR_TIPO).find(([, n]) => n === nome);
  return achado ? [achado[0]] : [];
}
