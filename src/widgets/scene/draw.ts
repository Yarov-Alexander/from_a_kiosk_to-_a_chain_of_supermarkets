import { GOODS, STAGES, type GameState, type Person } from '@/entities/game';

export function draw(c: CanvasRenderingContext2D, S: GameState, sel: number, people: Person[]) {
  const R = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const top = S.stage > 0;
  R(0, 0, 600, 330, top ? '#d9c7a5' : '#9fd0ee');
  c.font = '14px Rubik,sans-serif'; c.textAlign = 'center';
  if (!top) {
    R(0,250,600,80,'#69707d'); R(180,80,260,170,'#2f5d8a');
    for (let i = 0; i < 10; i++) R(170 + i * 28, 65, 28, 35, i % 2 ? '#fff' : '#d63d4a');
    R(200,115,220,90,'#17243a');
  } else { R(0,0,600,20,'#7b6650'); R(470,190,90,50,'#2f5d8a'); }
  GOODS.slice(0, STAGES[S.stage].goods).forEach((g, i) => {
    const x = top ? 40 + (i % 3) * 145 : 207 + i * 53, y = top ? 45 + Math.floor(i / 3) * 95 : 130;
    const w = top ? 115 : 48, cols = top ? 10 : 4, q = S.stores[sel].q[i];
    R(x, y, w, 55, '#8a5a3b');
    for (let j = 0; j < Math.min(q, top ? 20 : 8); j++)
      R(x + 4 + (j % cols) * 11, y + 6 + Math.floor(j / cols) * 16, 8, 12, ['#4ab3ff','#e0a458','#ffd54a','#7a3f28','#fff','#ffb300'][i]);
    c.fillStyle = '#fff'; c.fillText(q ? g[0] : 'пусто', x + w / 2, y + 50);
  });
  for (const p of people) {
    const y = 270 + p.y;
    c.fillStyle = ['#d63d4a','#17243a','#2e8b57','#7b4fb3','#c77700','#006d77'][p.g];
    c.beginPath(); c.arc(p.x, y, 13, 0, 7); c.fill();
    if (p.x > 250) { R(p.x - 42, y - 42, 84, 22, '#fff'); c.fillStyle = '#17243a'; c.fillText(p.r, p.x, y - 26); }
  }
}
