// Desenha o logo da Consusoft em contornos (sem traços e sem fonte) e grava os SVGs em marca/.
// Uso: node marca/fonte/gera.mjs
import { writeFileSync } from 'node:fs';

const saida = new URL('../', import.meta.url);
const n = (v) => +v.toFixed(2);
const W = 13.5; // metade da espessura

export const cores = {
  tinta: '#1c1712', papel: '#faf9f6', ambar: '#f0b93a', ambarEscuro: '#e3a21a', preto: '#000000', branco: '#ffffff',
};

// Setor de anel, de a0 a a1 graus (0 = direita, sentido horário).
function setor(cx, cy, R, r, a0, a1) {
  const p = (raio, a) => `${n(cx + raio * Math.cos((a * Math.PI) / 180))} ${n(cy + raio * Math.sin((a * Math.PI) / 180))}`;
  const g = a1 - a0 > 180 ? 1 : 0;
  return `M${p(R, a0)}A${R} ${R} 0 ${g} 1 ${p(R, a1)}L${p(r, a1)}A${r} ${r} 0 ${g} 0 ${p(r, a0)}Z`;
}
const anel = (cx, cy, R, r) =>
  `M${n(cx - R)} ${cy}A${R} ${R} 0 1 1 ${n(cx + R)} ${cy}A${R} ${R} 0 1 1 ${n(cx - R)} ${cy}Z` +
  `M${n(cx - r)} ${cy}A${r} ${r} 0 1 0 ${n(cx + r)} ${cy}A${r} ${r} 0 1 0 ${n(cx - r)} ${cy}Z`;

// n e u são a mesma peça: o u é o n girado 180°.
function arco(x, girado) {
  const X = (v) => n(x + (girado ? 76 - v : v));
  const Y = (v) => n(girado ? 220 - v : v);
  const encontro = 98 - Math.sqrt(51.5 ** 2 - 24.5 ** 2);
  return `M${X(-W)} ${Y(46.5)}H${X(W)}V${Y(encontro)}A51.5 51.5 0 0 1 ${X(89.5)} ${Y(98)}V${Y(173.5)}H${X(62.5)}V${Y(98)}` +
    `A24.5 24.5 0 0 0 ${X(W)} ${Y(98)}V${Y(173.5)}H${X(-W)}Z`;
}

// s: dois círculos iguais, ligados por uma reta tangente.
function letraS(x) {
  const raio = 24, folga = 1.5, corte = 24;
  const A = [x + raio + W, 60 + raio], B = [A[0] + folga * 2, 160 - raio];
  const dist = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const tan = (Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.acos((2 * raio) / dist)) * (180 / Math.PI);
  const p = (c, r, a) => `${n(c[0] + r * Math.cos((a * Math.PI) / 180))} ${n(c[1] + r * Math.sin((a * Math.PI) / 180))}`;
  const R = raio + W, r = raio - W, fimS = 180 - corte;
  return `M${p(A, R, -corte)}A${R} ${R} 0 1 0 ${p(A, R, tan)}L${p(B, r, tan + 180)}A${r} ${r} 0 1 1 ${p(B, r, fimS)}` +
    `L${p(B, R, fimS)}A${R} ${R} 0 1 0 ${p(B, R, tan + 180)}L${p(A, r, tan)}A${r} ${r} 0 1 1 ${p(A, r, -corte)}Z`;
}

// f e t dividem a mesma barra.
function ft(F) {
  const T = F + 80, fim = T + 43;
  return `M${F - W} 173.5V73.5H${F - 26}V46.5H${F - W}V42A45.5 45.5 0 0 1 ${F + 32} -3.5H${F + 50}V23.5H${F + 32}A18.5 18.5 0 0 0 ${F + W} 42V46.5` +
    `H${T - W}V18H${T + W}V46.5H${fim}V73.5H${T + W}V128A18.5 18.5 0 0 0 ${T + 32} 146.5H${fim}V173.5H${T + 32}A45.5 45.5 0 0 1 ${T - W} 128V73.5H${F + W}V173.5Z`;
}

export const letras = [
  setor(63.5, 110, 63.5, 36.5, 38, 322), setor(189.5, 110, 63.5, 36.5, 38, 322), arco(284.5), letraS(388),
  arco(493.5, true), letraS(597), anel(749.5, 110, 63.5, 36.5), ft(849.5),
].join('');
export const peca = setor(189.5, 110, 63.5, 36.5, -30, 30);
export const caixa = '0 -3.5 972.5 177';

const logo = (corLetras, corPeca) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa}" role="img"><title>Consusoft</title><path fill="${corLetras}" d="${letras}"/><path fill="${corPeca}" d="${peca}"/></svg>\n`;
const icone = (raio, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img"><title>Consusoft</title><rect width="120" height="120"${raio ? ` rx="${raio}"` : ''} fill="${cores.tinta}"/>` +
  `<path fill="${cores.papel}" d="${setor(56, 60, 43.5, 22.5, 38, 322)}"/><path fill="${cores.ambar}" d="${setor(64, 60, 43.5, 22.5, -30, 30)}"/>${extra}</svg>\n`;

const { tinta, papel, ambar, ambarEscuro, preto, branco } = cores;
const arquivos = {
  'logo.svg': logo(tinta, ambarEscuro),
  'logo-fundo-escuro.svg': logo(papel, ambar),
  'logo-fundo-ambar.svg': logo(tinta, papel),
  'logo-preto.svg': logo(preto, preto),
  'logo-branco.svg': logo(branco, branco),
  'icone.svg': icone(26),
  'icone-quadrado.svg': icone(0),
  // Versão para 16 a 48 px: letra maior e folgas mais largas.
  'favicon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><title>Consusoft</title><rect width="120" height="120" rx="22" fill="${tinta}"/>` +
    `<path fill="${papel}" d="${setor(56, 60, 48, 22, 48, 312)}"/><path fill="${ambar}" d="${setor(64, 60, 48, 22, -31, 31)}"/></svg>\n`,
};
for (const [nome, svg] of Object.entries(arquivos)) writeFileSync(new URL(nome, saida), svg);
console.log(Object.keys(arquivos).join(' '));
