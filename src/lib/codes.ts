// Short codes for share links: a brand's permanent number (see src/data/brand-ids.json) in base 62.
// Letters and digits only, because chat apps can cut or restyle links that contain other characters.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const N = ABC.length;
// Two characters for the first 3,782 brands. Later ones take four: "9" and three more.
const LONG = '9';
const SHORT_MAX = (N - 1) * N;

const digits = (n: number, length: number): string => (length ? digits(Math.floor(n / N), length - 1) + ABC[n % N] : '');
const number = (s: string) => [...s].reduce((n, c) => n * N + ABC.indexOf(c), 0);

export const encodeId = (id: number) => (id < SHORT_MAX ? digits(id, 2) : LONG + digits(id - SHORT_MAX, 3));

/** Numbers from a run of codes without separators. Stops at a cut-off code. */
export function decodeIds(run: string): number[] {
  const out: number[] = [];
  for (const [code] of run.replace(/[^A-Za-z0-9]/g, '').matchAll(/9.{3}|[^9]./g)) out.push(code[0] === LONG ? SHORT_MAX + number(code.slice(1)) : number(code));
  return out;
}
