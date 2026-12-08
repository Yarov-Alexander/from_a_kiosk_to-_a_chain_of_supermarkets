import { useState } from 'react';
import { GOODS, OpsTable, addOp, earned, reset, say, update, useGame } from '@/entities/game';
import { Button, Modal, NumberInput, Row } from '@/shared/ui';
import { money } from '@/shared/lib/format';

const TITLES = { auto: 'Автозаказ', adapt: 'Спрос', draw: 'Забрать деньги', reset: 'Начать заново' };
type Kind = keyof typeof TITLES;

function Auto() {
  const { S } = useGame();
  const [r, setR] = useState(S.rule);
  if (!S.stage) return <p>Откроется на этапе «Магазин».</p>;
  const save = () => update(() => {
    S.rule = { on: r.on, min: Math.max(1, r.min | 0), qty: Math.max(1, r.qty | 0) };
    setR(S.rule); say('Правило сохранено');
  });
  return <>
    <p>Если остаток ниже порога, заказать партию. Проверяется до и после каждого покупателя во всех точках. Каждое срабатывание записано в операциях.</p>
    <Row>
      <label><input type="checkbox" checked={r.on} onChange={e => setR({ ...r, on: e.target.checked })} /> включено</label>
      <label>порог <NumberInput value={r.min} onChange={e => setR({ ...r, min: +e.target.value })} /></label>
      <label>партия <NumberInput value={r.qty} onChange={e => setR({ ...r, qty: +e.target.value })} /></label>
      <Button primary onClick={save}>Сохранить правило</Button>
    </Row>
    <OpsTable ops={S.ops.filter(o => /^авто/i.test(o.note)).slice(-30).reverse()} stores={S.stores} />
  </>;
}

function Adapt() {
  const { S } = useGame();
  if (S.stage < 2) return <p>Откроется на этапе «Сеть».</p>;
  return <>
    <p>В конце дня спрос смещается к товарам, которые продавались за последние 3 дня: 70% старого коэффициента и 30% доли продаж, в пределах 0,6–1,6. Прошлые операции не меняются.</p>
    <div className="my-3">{GOODS.map(([n], i) => <div key={n}>{n}: <b>×{S.k[i]}</b></div>)}</div>
    <Row>
      <Button primary onClick={() => update(() => { S.adapt = !S.adapt; })}>{S.adapt ? 'Выключить' : 'Включить'}</Button>
      <Button onClick={() => update(() => { S.k = [1,1,1,1,1,1]; S.adapt = false; })}>Сбросить коэффициенты</Button>
    </Row>
  </>;
}

function Draw({ close }: { close: () => void }) {
  const { S } = useGame();
  const [value, setValue] = useState('');
  const take = () => {
    const v = +value;
    if (!Number.isInteger(v) || v < 1 || v > earned(S)) return setValue('');
    update(() => { addOp(S, 'draw', 0, -1, 0, -v); say('Забрано себе: ' + money(v)); });
    close();
  };
  return <>
    <p>Можно забрать только заработанное сверх капитала: <b>{money(earned(S))}</b>. Это уменьшит кассу, но не результат торговли.</p>
    <Row><NumberInput min={1} value={value} onChange={e => setValue(e.target.value)} /><Button primary onClick={take}>Забрать себе</Button></Row>
  </>;
}

export function SettingsBar() {
  const game = useGame();
  const [kind, setKind] = useState<Kind | null>(null);
  const close = () => setKind(null);
  return <>
    <Row>{(Object.keys(TITLES) as Kind[]).map(k =>
      <Button key={k} onClick={() => { update(() => { game.run = false; }); setKind(k); }}>{TITLES[k]}</Button>)}</Row>
    {kind && <Modal title={TITLES[kind]} onClose={close}>
      {kind === 'auto' && <Auto />}
      {kind === 'adapt' && <Adapt />}
      {kind === 'draw' && <Draw close={close} />}
      {kind === 'reset' && <>
        <p>Весь прогресс и история будут удалены.</p>
        <Button primary onClick={() => { update(reset); close(); }}>Удалить и начать заново</Button>
      </>}
    </Modal>}
  </>;
}
