























export const DANO_DESMORALIZADO = 0.9;


export const PCT_DESMORALIZADO = Math.round((1 - DANO_DESMORALIZADO) * 100);





export const ehDesmoralizado = (pk) => pk?.desmoralizado === true;

















export function danoComDesmoralizado(pk, dano, aleatorio = Math.random) {
  const d = Number(dano);
  if (!Number.isFinite(d) || d <= 0) return Number.isFinite(d) ? Math.max(0, d) : 0;
  if (!ehDesmoralizado(pk)) return d;
  const x = d * DANO_DESMORALIZADO;


  if (d < 1) return x;
  const base = Math.floor(x);
  return Math.max(1, base + (aleatorio() < x - base ? 1 : 0));
}
