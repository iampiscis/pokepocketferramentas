
























































export const ATRASADOS = {





  mult: 500,





  nivelTeto: 3000,
  multDepoisDoTeto: 10,

  precoCheio: 1000,





  precoMinimo: 50,




  posicaoAlvo: 1000,
};








export const xpTotalDoNivel = (L) => (L <= 1 ? 0 : Math.round((50 / 3) * (L ** 3 - 6 * L ** 2 + 17 * L - 12)));








export const PROMO_ATRASADOS = {

  desconto: 0.5,

  de: Date.UTC(2026, 10, 6, 3, 0, 0),

  ate: Date.UTC(2026, 10, 8, 3, 0, 0),
};


export const promoAtrasadosAtiva = (agora = Date.now()) =>
  Number(agora) >= PROMO_ATRASADOS.de && Number(agora) < PROMO_ATRASADOS.ate;








export function precoAtrasados(xpAtual, nivelAlvo, agora = Date.now()) {
  const alvo = xpTotalDoNivel(Math.floor(Number(nivelAlvo) || 0));
  const atual = Math.max(0, Number(xpAtual) || 0);
  if (!(alvo > 0) || atual >= alvo) return null;
  const normal = Math.max(ATRASADOS.precoMinimo, Math.ceil(ATRASADOS.precoCheio * ((alvo - atual) / alvo)));
  return promoAtrasadosAtiva(agora) ? Math.ceil(normal * (1 - PROMO_ATRASADOS.desconto)) : normal;
}







export const atrasadosAtivo = (boost, nivel) => {
  const alvo = Number(boost?.alvo);
  return Number.isSafeInteger(alvo) && alvo > (Math.floor(Number(nivel)) || 0);
};


export const multAtrasadosNoNivel = (nivel) =>
  ((Math.floor(Number(nivel)) || 0) < ATRASADOS.nivelTeto ? ATRASADOS.mult : ATRASADOS.multDepoisDoTeto);









export const multAtrasados = (boost, nivel) => (atrasadosAtivo(boost, nivel) ? multAtrasadosNoNivel(nivel) : 1);





export function degrausAtrasados(nivel, alvo) {
  const n = Math.floor(Number(nivel)) || 0;
  const a = Math.floor(Number(alvo)) || 0;
  if (a <= n) return [];
  const { mult, nivelTeto, multDepoisDoTeto } = ATRASADOS;
  if (n >= nivelTeto) return [{ mult: multDepoisDoTeto, ate: a }];
  if (a <= nivelTeto) return [{ mult, ate: a }];
  return [{ mult, ate: nivelTeto }, { mult: multDepoisDoTeto, ate: a }];
}












export function ganhoAteOAlvo(quantidade, multT, multP, boost, nivel, xp) {
  const mA = multAtrasados(boost, nivel);
  if (mA > 1) {

    const semT = multT / mA;
    const semP = multP / mA;
    const xpAlvo = xpTotalDoNivel(Number(boost.alvo));
    const xpTeto = xpTotalDoNivel(ATRASADOS.nivelTeto);
    const degraus = mA === ATRASADOS.mult && xpAlvo > xpTeto
      ? [[ATRASADOS.mult, xpTeto], [ATRASADOS.multDepoisDoTeto, xpAlvo]]
      : [[mA, xpAlvo]];
    let resto = quantidade;
    let atual = Number(xp) || 0;
    let treinador = 0;
    let pokemon = 0;
    for (const [m, limite] of degraus) {
      const cheio = resto * semT * m;
      const cabe = Math.max(0, limite - atual);
      if (cheio <= cabe) {
        treinador += cheio;
        pokemon += resto * semP * m;
        resto = 0;
        break;
      }

      const f = cabe / cheio;
      treinador += cabe;
      pokemon += resto * f * semP * m;
      resto *= 1 - f;
      atual = Math.max(atual, limite);
    }
    treinador += resto * semT;
    pokemon += resto * semP;
    return { treinador: Math.round(treinador), pokemon: Math.round(pokemon) };
  }
  return { treinador: Math.round(quantidade * multT), pokemon: Math.round(quantidade * multP) };
}
