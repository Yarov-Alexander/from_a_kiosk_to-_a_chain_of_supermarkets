import { useSyncExternalStore } from 'react';
import { freshState, visit } from './logic';
import type { GameState, Person } from './types';

const KEY = 'larek-v1';
function load(): GameState {
  try { const s = JSON.parse(localStorage.getItem(KEY)!); if (s?.ops) return s; } catch { /* новая игра */ }
  return freshState();
}

export const game = {
  S: load(), sel: 0, run: false, fast: 1, people: [] as Person[],
  msg: 'Закупите товар справа, затем откройте торговлю.',
};
let version = 0;
const listeners = new Set<() => void>();
export const say = (m: string) => { game.msg = m; };

/** Единственный способ менять игру: изменить, сохранить, перерисовать. */
export function update(fn: () => void) {
  fn();
  try { localStorage.setItem(KEY, JSON.stringify(game.S)); }
  catch { say('Прогресс не сохраняется: хранилище браузера недоступно или заполнено'); }
  version++;
  listeners.forEach(l => l());
}
export function useGame() {
  useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => version);
  return game;
}
export function serve(show: boolean) {
  const v = visit(game.S, say);
  if (show && v.s === game.sel) game.people.push({ x: -20, y: Math.random() * 40, g: v.g, r: v.r });
}
export function passDays(n: number) {
  for (let i = 0; i < n; i++) { const d = game.S.day; while (game.S.day === d) serve(false); }
}
export function reset() { game.S = freshState(); game.sel = 0; game.people = []; }
