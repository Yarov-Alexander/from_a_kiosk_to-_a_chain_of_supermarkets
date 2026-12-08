import { useEffect, useRef } from 'react';
import { game, serve, update } from '@/entities/game';
import { draw } from './draw';

export function Scene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    let last = 0, frame = 0;
    const loop = (t: number) => {
      if (game.run && t - last > 900 / game.fast) { last = t; update(() => serve(true)); }
      if (game.run) {
        game.people.forEach(p => { p.x += 2.5 * game.fast; });
        game.people = game.people.filter(p => p.x < 620);
      }
      draw(c, game.S, game.sel, game.people);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} width={600} height={330} className="block w-full rounded-[10px]" />;
}
