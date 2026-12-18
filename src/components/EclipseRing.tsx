import type { RingGrade } from '../game/rules';

const RING: Record<RingGrade, { color: string; width: number }> = {
  thickGold: { color: 'var(--gold)', width: 7 },
  gold: { color: 'var(--gold)', width: 3.5 },
  thinSky: { color: 'var(--sky)', width: 1.5 },
  gray: { color: 'var(--peeked)', width: 3.5 },
  none: { color: 'transparent', width: 0 },
};

/** 두 원이 겹치는 일식. animate면 버터 원이 미끄러져 들어오고 고리가 퍼진다 (1.2초) */
export function EclipseRing({ grade, size = 160, animate = false, label }: { grade: RingGrade; size?: number; animate?: boolean; label?: string }) {
  const ring = RING[grade];
  const core = size * 0.56;
  const sky = grade === 'gray' ? 'var(--peeked)' : 'var(--sky)';
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={label ?? '일식'}>
      {animate && grade !== 'none' && (
        <span className="absolute rounded-full" style={{
          inset: (size - core) / 2 - ring.width, border: `${Math.max(2, ring.width)}px solid ${ring.color}`,
          animation: 'ringOut 1100ms ease-out 900ms both',
        }} />
      )}
      <span className="absolute rounded-full" style={{
        inset: (size - core) / 2 - ring.width - 3, border: `${ring.width}px solid ${ring.color}`,
        boxShadow: grade === 'thickGold' || grade === 'gold' ? `0 0 ${size * 0.12}px rgba(229,198,90,.55)` : undefined,
        animation: animate ? 'ringIn 400ms ease-out 900ms both' : undefined,
      }} />
      <span className="absolute rounded-full" style={{ width: core, height: core, left: (size - core) / 2, top: (size - core) / 2, background: sky, opacity: 0.85 }} />
      <span className="absolute rounded-full bg-butter" style={{
        width: core * 0.88, height: core * 0.88, left: (size - core * 0.88) / 2, top: (size - core * 0.88) / 2,
        ['--from' as string]: `-${size * 0.55}px`,
        animation: animate ? 'eclipseSlide 1000ms cubic-bezier(.2,.7,.2,1) both' : undefined,
      }} />
    </div>
  );
}
