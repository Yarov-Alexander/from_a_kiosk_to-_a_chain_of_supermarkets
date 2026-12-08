import type { OpType, Stage } from './types';
/** [название, закупка, базовая цена] */
export const GOODS: [string, number, number][] = [['Вода',20,40],['Хлеб',25,45],['Чипсы',40,70],['Шоколад',50,90],['Кофе',120,210],['Сыр',150,260]];
export const STAGES: Stage[] = [
  { name: 'Ларёк', goods: 4, visitors: 12, rent: 40 },
  { name: 'Магазин', goods: 6, visitors: 24, rent: 150, need: [3000,3000,2000], gift: 'сыр и кофе, вдвое больше покупателей, автозаказ' },
  { name: 'Сеть', goods: 6, visitors: 24, rent: 150, need: [20000,10000,8000], gift: 'вторая точка, возможность открыть третью, адаптация спроса' },
];
export const OP_NAMES: Record<OpType, string> = { start:'Капитал', buy:'Закупка', sale:'Продажа', rent:'Аренда', draw:'Забрано', expand:'Расширение', fail:'Отказ заказа' };
