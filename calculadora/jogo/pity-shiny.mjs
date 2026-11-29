

























export const PITY_SHINY_BOLAS = 50;


export const PITY_SHINY_HORA_MS = 3_600_000;


const MAX_TRECHOS = 100;
const MAX_SHINYS = 500;

const H = PITY_SHINY_HORA_MS;
const inteiro = (n) => (Number.isFinite(Number(n)) ? Math.max(0, Math.floor(Number(n))) : 0);





export function pityShinyDe(automation, { criar = false } = {}) {
  if (!automation || typeof automation !== 'object') return null;
  let st = automation.pityShiny;
  if (!st || typeof st !== 'object') {
    if (!criar) return null;
    st = automation.pityShiny = { seg: [], shiny: [], horas: 0, bolas: 0 };
  }


  st.seg = Array.isArray(st.seg)
    ? st.seg.filter((s) => Array.isArray(s) && Number.isFinite(s[0]) && Number.isFinite(s[1]) && s[1] - s[0] >= H)
    : [];
  st.shiny = Array.isArray(st.shiny) ? st.shiny.filter((x) => Number.isFinite(x)) : [];
  st.horas = inteiro(st.horas);
  st.bolas = inteiro(st.bolas);
  return st;
}






export function registrarHorasCompradas(st, ini, ms) {
  const horas = Math.floor(ms / H);
  if (!st || !(horas > 0) || !Number.isFinite(ini)) return false;
  const fim = ini + horas * H;
  for (const s of st.seg) if (s[1] > ini) s[1] = Math.max(s[0], ini);
  st.seg = st.seg.filter((s) => s[1] - s[0] >= H);
  const ultimo = st.seg[st.seg.length - 1];
  if (ultimo && ultimo[1] === ini) ultimo[1] = fim;
  else st.seg.push([ini, fim]);


  while (st.seg.length > MAX_TRECHOS) st.seg.splice(0, 2, [st.seg[0][0], st.seg[1][1]]);
  return true;
}


export function registrarShinyCapturado(st, t) {
  if (!st || !st.seg.some(([a, b]) => t >= a && t < b)) return false;
  st.shiny.push(t);
  if (st.shiny.length > MAX_SHINYS) st.shiny.splice(0, st.shiny.length - MAX_SHINYS);
  return true;
}






export function cortarGarantiaNoFim(st, fimBoost) {
  if (!st?.seg?.length || !Number.isFinite(fimBoost)) return;
  for (const s of st.seg) if (s[1] > fimBoost) s[1] = Math.max(s[0], fimBoost);
  st.seg = st.seg.filter((s) => s[1] - s[0] >= H);
}







export function julgarHorasDoLure(st, t, fimBoost) {
  const r = { horas: 0, bolas: 0, comShiny: 0, de: null, ate: null };
  if (!st?.seg?.length) return r;
  cortarGarantiaNoFim(st, fimBoost);
  while (st.seg.length && st.seg[0][0] + H <= t) {
    const s = st.seg[0];
    const a = s[0];
    const b = a + H;
    if (st.shiny.some((x) => x >= a && x < b)) r.comShiny += 1;
    else r.horas += 1;
    r.de ??= a;
    r.ate = b;
    s[0] = b;
    if (s[1] - s[0] < H) st.seg.shift();
  }

  const corte = st.seg[0]?.[0] ?? Infinity;
  st.shiny = st.shiny.filter((x) => x >= corte);
  r.bolas = r.horas * PITY_SHINY_BOLAS;
  st.horas += r.horas;
  st.bolas += r.bolas;
  return r;
}









export function resumoPityShiny(st, t) {
  if (!st) return null;
  const seg = Array.isArray(st.seg) ? st.seg : [];
  const pendentes = seg.reduce((n, s) => n + Math.floor((s[1] - s[0]) / H), 0);
  const primeiro = seg[0];
  const correndo = primeiro && primeiro[0] <= t ? primeiro[0] : null;
  const shiny = Array.isArray(st.shiny) ? st.shiny : [];
  return {
    pendentes,
    horaIni: correndo,
    horaFim: correndo != null ? correndo + H : null,
    shinyNaHora: correndo != null && shiny.some((x) => x >= correndo && x < correndo + H),
    proxIni: primeiro && correndo == null ? primeiro[0] : null,
    horas: inteiro(st.horas),
    bolas: inteiro(st.bolas),
  };
}
