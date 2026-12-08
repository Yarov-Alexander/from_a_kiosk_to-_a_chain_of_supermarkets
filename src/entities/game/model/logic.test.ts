import { afterEach, describe, expect, it, vi } from 'vitest';
import { addOp, buy, earned, freshState, totals, visit } from './logic';
import type { Say } from './types';

const makeSay = () => {
  const messages: string[] = [];
  const say: Say = message => {
    messages.push(message);
  };
  return { messages, say };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('game business logic', () => {
  it('starts with the initial business capital recorded as an operation', () => {
    const state = freshState();

    expect(state.cash).toBe(3000);
    expect(state.ops).toHaveLength(1);
    expect(state.ops[0]).toMatchObject({
      t: 'start',
      sum: 3000,
      c: 3000,
    });
  });

  it('records a purchase and updates stock and cash atomically', () => {
    const state = freshState();
    const { say } = makeSay();

    buy(state, say, 0, 0, 10);

    expect(state.stores[0].q[0]).toBe(10);
    expect(state.cash).toBe(2800);
    expect(state.ops.at(-1)).toMatchObject({
      t: 'buy',
      s: 0,
      g: 0,
      dq: 10,
      sum: -200,
      q: 0,
      c: 2800,
    });
  });

  it('reconciles stock and cash across a purchase followed by a sale', () => {
    const state = freshState();
    const { say } = makeSay();
    buy(state, say, 0, 0, 10);
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.5);

    visit(state, () => undefined);

    const waterOperations = state.ops.filter(operation => operation.g === 0);
    expect(state.stores[0].q[0]).toBe(9);
    expect(state.cash).toBe(2840);
    expect(waterOperations.reduce((quantity, operation) => quantity + operation.dq, 0)).toBe(9);
    expect(waterOperations.reduce((balance, operation) => balance + operation.sum, 0)).toBe(-160);
    expect(state.ops.reduce((balance, operation) => balance + operation.sum, 0)).toBe(2840);
    expect(state.ops.at(-1)).toMatchObject({
      t: 'sale',
      dq: -1,
      sum: 40,
      q: 10,
      c: 2840,
    });
  });

  it('rejects an unaffordable purchase without changing stock or cash', () => {
    const state = freshState();
    const { messages, say } = makeSay();
    const operationCount = state.ops.length;

    buy(state, say, 0, 5, 21);

    expect(state.stores[0].q[5]).toBe(0);
    expect(state.cash).toBe(3000);
    expect(state.ops).toHaveLength(operationCount + 1);
    expect(state.ops.at(-1)).toMatchObject({
      t: 'fail',
      dq: 0,
      sum: 0,
      c: 3000,
    });
    expect(messages[0]).toContain('Товар и деньги не изменились');
  });

  it('does not record a sale when the selected product is out of stock', () => {
    const state = freshState();
    vi.spyOn(Math, 'random').mockReturnValue(0);

    visit(state, () => undefined);

    expect(state.stores[0].q[0]).toBe(0);
    expect(state.ops.some(operation => operation.t === 'sale')).toBe(false);
    expect(state.lost).toBe(1);
  });

  it('limits a sale to available stock and records the balance change', () => {
    const state = freshState();
    state.stores[0].q[0] = 1;
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.1);

    visit(state, () => undefined);

    expect(state.stores[0].q[0]).toBe(0);
    expect(state.cash).toBe(3040);
    expect(state.ops.at(-1)).toMatchObject({
      t: 'sale',
      dq: -1,
      sum: 40,
      q: 1,
      c: 3040,
    });
  });

  it('runs the configured reorder rule and logs each automatic purchase', () => {
    const state = freshState();
    state.stage = 1;
    state.rule = { on: true, min: 3, qty: 4 };
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.9)
      .mockReturnValueOnce(0.5);

    visit(state, () => undefined);

    const automaticPurchases = state.ops.filter(
      operation => operation.t === 'buy' && operation.note.startsWith('авто:'),
    );
    expect(automaticPurchases).toHaveLength(6);
    expect(state.stores[0].q).toEqual([3, 4, 4, 4, 4, 4]);
    expect(state.cash).toBe(1420);
  });

  it('charges only available cash for rent at the end of a day', () => {
    const state = freshState();
    state.cash = 20;
    vi.spyOn(Math, 'random').mockReturnValue(0);

    for (let customer = 0; customer < 12; customer++) {
      visit(state, () => undefined);
    }

    expect(state.day).toBe(2);
    expect(state.cash).toBe(0);
    expect(state.ops.at(-1)).toMatchObject({
      t: 'rent',
      sum: -20,
      c: 0,
      note: 'списано сколько было',
    });
  });

  it('keeps owner withdrawals separate from business earnings', () => {
    const state = freshState();
    const { say } = makeSay();
    buy(state, say, 0, 0, 10);
    addOp(state, 'sale', 0, 0, -10, 400);
    addOp(state, 'draw', 0, -1, 0, -100);

    expect(totals(state)).toMatchObject({
      sale: 400,
      buy: -200,
      draw: -100,
      start: 3000,
    });
    expect(state.taken).toBe(100);
    expect(state.cash).toBe(3100);
    expect(earned(state)).toBe(100);
  });

  it('adapts future demand weights without changing recorded operations', () => {
    const state = freshState();
    state.stage = 2;
    state.adapt = true;
    state.stores[0].q[0] = 24;
    const previousOperations = structuredClone(state.ops);
    const randomValues = Array.from({ length: 24 }, () => [0, 0.5, 0.5]).flat();
    vi.spyOn(Math, 'random').mockImplementation(() => randomValues.shift() ?? 0.5);

    for (let customer = 0; customer < 24; customer++) {
      visit(state, () => undefined);
    }

    expect(state.k).toEqual([1.6, 0.7, 0.7, 0.7, 0.7, 0.7]);
    expect(state.ops.slice(0, previousOperations.length)).toEqual(previousOperations);
  });
});
