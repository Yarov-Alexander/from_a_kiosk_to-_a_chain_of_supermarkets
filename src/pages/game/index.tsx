import { Scene } from '@/widgets/scene/Scene';
import { Controls, Feed, Goal, Goods, Kpi, StoreTabs } from '@/widgets/panels';
import { SettingsBar } from '@/features/settings';
import { Card } from '@/shared/ui';

export function GamePage() {
  return <main>
    <Kpi />
    <div className="my-2.5 grid gap-2.5 min-[801px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card><StoreTabs /><Scene /><Controls /><Goal /></Card>
      <Goods />
    </div>
    <SettingsBar />
    <Feed />
  </main>;
}
