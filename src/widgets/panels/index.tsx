import { GOODS, STAGES, OpsTable, addOp, buy, newStore, passDays, say, totals, update, useGame } from '@/entities/game';
import { Button, Card, NumberInput, Row } from '@/shared/ui';
import { money } from '@/shared/lib/format';

export function Kpi() {
  const { S } = useGame(), t = totals(S);
  const items = [['Касса бизнеса', money(S.cash)], ['Выручка', money(t.sale)], ['Закупки и аренда', money(-t.buy - t.rent)],
    ['Результат торговли', money(t.sale + t.buy + t.rent)], ['Забрано себе', money(S.taken)], [`День ${S.day}`, STAGES[S.stage].name]];
  return <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2">{items.map(([label, value]) =>
    <Card key={label}><small className="text-dim">{label}</small><b className="block text-[21px]">{value}</b></Card>)}</div>;
}

export function Controls() {
  const g = useGame(), { S } = g;
  const bulk = () => update(() => { const a = S.ops.length; passDays(30); say(`Прошло 30 дней, новых операций: ${S.ops.length - a}`); });
  return <>
    <Row>
      <Button primary onClick={() => update(() => { g.run = !g.run; })}>{g.run ? 'Пауза' : 'Открыть торговлю'}</Button>
      <Button onClick={() => update(() => { g.fast = g.fast === 4 ? 1 : g.fast * 2; })}>Скорость ×{g.fast}</Button>
      <Button onClick={() => update(() => passDays(1))}>Прожить 1 день</Button>
      <Button onClick={bulk}>Прожить 30 дней</Button>
    </Row>
    <div role="status" className="min-h-5 font-medium">{g.msg}</div>
  </>;
}

export function StoreTabs() {
  const g = useGame(), { S } = g;
  const open = () => update(() => {
    if (S.cash < 8000) return say('Не хватает денег на новую точку');
    S.stores.push(newStore('Точка 3')); addOp(S, 'expand', 2, -1, 0, -8000);
  });
  return <Row>
    {S.stores.map((s, i) => <Button key={s.n} primary={i === g.sel} onClick={() => update(() => { g.sel = i; g.people = []; })}>{s.n}</Button>)}
    {S.stage === 2 && S.stores.length < 3 && <Button onClick={open}>Открыть точку за {money(8000)}</Button>}
  </Row>;
}

const Progress = ({ label, value, max }: { label: string; value: number; max: number }) =>
  <div>{label} {money(value)} из {money(max)}<progress className="block w-full accent-acc" value={value} max={max} /></div>;

export function Goal() {
  const { S } = useGame(), next = STAGES[S.stage + 1], sale = totals(S).sale;
  if (!next?.need) return <div><b>Сеть открыта.</b> Следите за остатками по точкам и настраивайте цены.</div>;
  const [revenue, cash, price] = next.need;
  const up = () => update(() => {
    addOp(S, 'expand', 0, -1, 0, -price);
    if (++S.stage === 2) S.stores.push(newStore('Точка 2'));
    say('Открыт этап: ' + STAGES[S.stage].name);
  });
  return <div>
    <b>Следующий этап: {next.name}</b><br />
    <small className="text-dim">Откроется: {next.gift}. Аренда станет {money(next.rent)} в день за точку.</small>
    <Progress label="Выручка" value={sale} max={revenue} />
    <Progress label="Касса" value={S.cash} max={cash} />
    <Button primary disabled={sale < revenue || S.cash < cash} onClick={up}>Расширить за {money(price)}</Button>
  </div>;
}

export function Goods() {
  const g = useGame(), { S } = g;
  const setPrice = (i: number, v: string) => update(() => { S.price[i] = Math.max(1, Math.round(+v) || GOODS[i][2]); });
  return <Card>
    <b>Товары: {S.stores[g.sel].n}</b><br />
    <small className="text-dim">Цена выше базовой снижает шанс покупки. Упущено из-за пустых полок: {S.lost}</small>
    {GOODS.slice(0, STAGES[S.stage].goods).map(([name, cost], i) =>
      <div key={name} className="border-t border-line pt-px"><Row>
        <b className="w-[76px]">{name}</b>
        <span className="rounded bg-tag px-1.5 text-[#17243a]">{S.stores[g.sel].q[i]} шт.</span>
        <label>цена <NumberInput key={S.price[i]} min={1} defaultValue={S.price[i]} onBlur={e => setPrice(i, e.target.value)}
          onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} /></label>
        <Button onClick={() => update(() => buy(S, say, g.sel, i, 10))}>+10 за {money(cost * 10)}</Button>
      </Row></div>)}
  </Card>;
}

export function Feed() {
  const { S } = useGame();
  return <Card><b>Последние операции</b><OpsTable ops={S.ops.slice(-8).reverse()} stores={S.stores} /></Card>;
}
