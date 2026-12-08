import { GOODS, OP_NAMES } from '../model/config';
import type { Op, Store } from '../model/types';
import { money } from '@/shared/lib/format';

export function OpsTable({ ops, stores }: { ops: Op[]; stores: Store[] }) {
  if (!ops.length) return <p>Нет операций по этим условиям.</p>;
  return (
    <div className="max-h-[55vh] overflow-auto">
      <table className="w-full whitespace-nowrap text-left [&_td]:border-b [&_td]:border-line [&_td]:px-2 [&_td]:py-1.5 [&_th]:sticky [&_th]:top-0 [&_th]:bg-card [&_th]:px-2 [&_th]:py-1.5">
        <thead><tr>{['№','День','Тип','Точка','Товар','Остаток','Сумма','Касса','Пояснение'].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{ops.map(o => (
          <tr key={o.i}>
            <td>{o.i}</td><td>{o.d}</td><td>{OP_NAMES[o.t]}</td><td>{stores[o.s].n}</td>
            <td>{o.g < 0 ? '—' : GOODS[o.g][0]}</td><td>{o.g < 0 ? '—' : `${o.q} → ${o.q + o.dq}`}</td>
            <td>{o.sum > 0 ? '+' : ''}{money(o.sum)}</td><td>{money(o.c - o.sum)} → {money(o.c)}</td><td>{o.note}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
