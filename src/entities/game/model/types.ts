export type OpType = 'start' | 'buy' | 'sale' | 'rent' | 'draw' | 'expand' | 'fail';
export interface Stage { name: string; goods: number; visitors: number; rent: number; need?: [number, number, number]; gift?: string }
export interface Store { n: string; q: number[] }
export interface Op { i: number; d: number; t: OpType; s: number; g: number; dq: number; sum: number; q: number; c: number; note: string }
export interface Rule { on: boolean; min: number; qty: number }
export interface GameState {
  stage: number; day: number; visit: number; cash: number; taken: number; lost: number;
  stores: Store[]; price: number[]; ops: Op[]; rule: Rule; k: number[]; adapt: boolean;
}
export interface Person { x: number; y: number; g: number; r: string }
export type Say = (message: string) => void;
