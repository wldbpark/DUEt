import { formatClock } from '../lib/format';

export function TimerRing({ total, remain, caption }: { total: number; remain: number; caption?: string }) {
  const r = 110, c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, 1 - remain / total));
  return (
    <div className="relative mx-auto" style={{ width: 260, height: 260 }}>
      <svg viewBox="0 0 260 260" width="260" height="260" aria-hidden>
        <circle cx="130" cy="130" r={r} fill="none" stroke="var(--line)" strokeWidth="2" />
        <circle cx="130" cy="130" r={r} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 130 130)" style={{ transition: 'stroke-dashoffset 200ms linear' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="num text-[60px] leading-none" role="timer" aria-live="off">{formatClock(remain)}</div>
          {caption && <div className="text-[13px] text-gray mt-2">{caption}</div>}
        </div>
      </div>
    </div>
  );
}
