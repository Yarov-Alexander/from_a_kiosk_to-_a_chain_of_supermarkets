import { GOODS, STAGES } from './config';
import type { GameState, OpType, Say } from './types';
import { money } from '@/shared/lib/format';

export const newStore = (n: string) => ({ n, q: [0,0,0,0,0,0] });

export function addOp(S: GameState, t: OpType, s: number, g: number, dq: number, sum: number, note = '') {
  const q = g < 0 ? 0 : S.stores[s].q[g];
  if (g >= 0) S.stores[s].q[g] += dq;
  S.cash += sum;
  if (t === 'draw') S.taken -= sum;
  S.ops.push({ i: S.ops.length + 1, d: S.day, t, s, g, dq, sum, q, c: S.cash, note });
}

export function freshState(): GameState {
  const S: GameState = { stage:0, day:1, visit:0, cash:0, taken:0, lost:0, stores:[newStore('Точка 1')],
    price: GOODS.map(g => g[2]), ops: [], rule: { on:false, min:3, qty:10 }, k: [1,1,1,1,1,1], adapt: false };
  addOp(S, 'start', 0, -1, 0, 3000);
  return S;
}

export function buy(S: GameState, say: Say, s: number, g: number, n: number, auto = false) {
  const cost = GOODS[g][1] * n;
  if (!(n > 0 && Number.isInteger(n))) return say('Укажите целое число больше нуля');
  if (cost > S.cash) {
    const m = `${auto ? 'Автозаказ' : 'Заказ'} не выполнен: нужно ${money(cost)}, в кассе ${money(S.cash)}. Товар и деньги не изменились.`;
    const l = S.ops[S.ops.length - 1];
    if (!(l.t === 'fail' && l.g === g && l.s === s)) addOp(S, 'fail', s, g, 0, 0, m);
    return say(m);
  }
  addOp(S, 'buy', s, g, n, -cost, auto ? `авто: остаток ниже ${S.rule.min}` : 'вручную');
  if (auto) say(`Сработал автозаказ: ${S.stores[s].n}, ${GOODS[g][0]} +${n} шт., касса −${money(cost)}`);
}

function autoCheck(S: GameState, say: Say, s: number) {
  if (!S.rule.on || !S.stage) return;
  for (let g = 0; g < STAGES[S.stage].goods; g++)
    if (S.stores[s].q[g] < S.rule.min) buy(S, say, s, g, S.rule.qty, true);
}

function pickGood(S: GameState) {
  const w = S.k.slice(0, STAGES[S.stage].goods);
  let x = Math.random() * w.reduce((a, b) => a + b);
  return w.findIndex(v => (x -= v) <= 0);
}

function adapt(S: GameState) {
  const n = STAGES[S.stage].goods;
  const c: number[] = Array(n).fill(0);
  for (const o of S.ops) if (o.t === 'sale' && o.d > S.day - 3) c[o.g] -= o.dq;
  const avg = c.reduce((a, b) => a + b) / n;
  if (avg) c.forEach((v, g) => { S.k[g] = +Math.min(1.6, Math.max(.6, S.k[g] * .7 + .3 * v / avg)).toFixed(2); });
}

function endDay(S: GameState) {
  const { rent } = STAGES[S.stage];
  S.stores.forEach((_, s) => {
    const r = Math.min(S.cash, rent);
    if (r) addOp(S, 'rent', s, -1, 0, -r, r < rent ? 'списано сколько было' : '');
  });
  if (S.adapt) adapt(S);
  S.day++; S.visit = 0;
}

/** Один покупатель. Возвращает, что показать на сцене. */
export function visit(S: GameState, say: Say) {
  const s = S.visit % S.stores.length;
  autoCheck(S, say, s);
  const g = pickGood(S), st = S.stores[s];
  let r = 'дорого';
  if (Math.random() < 2 - S.price[g] / GOODS[g][2]) {
    if (st.q[g]) {
      const n = Math.min(st.q[g], Math.random() < .25 ? 2 : 1);
      addOp(S, 'sale', s, g, -n, n * S.price[g]);
      r = '+' + n * S.price[g];
    } else { S.lost++; r = 'нет товара'; }
  }
  autoCheck(S, say, s);
  if (++S.visit >= STAGES[S.stage].visitors * S.stores.length) endDay(S);
  return { s, g, r };
}

export function totals(S: GameState) {
  const t: Record<OpType, number> = { sale:0, buy:0, rent:0, draw:0, expand:0, start:0, fail:0 };
  for (const o of S.ops) t[o.t] += o.sum;
  return t;
}
export function earned(S: GameState) {
  const t = totals(S);
  return Math.max(0, Math.min(S.cash, t.sale + t.buy + t.rent + t.expand + t.draw));
}
