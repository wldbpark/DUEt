import { useEffect, useRef, useState, type ReactNode } from 'react';

const DUR = 1500;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 공개 연출 8종. 가운데 하늘색 원(children)을 드러내고 onDone을 부른다 */
export function RevealEffect({ id, onDone, size = 180, children, runKey = 0 }: { id: string; onDone?: () => void; size?: number; children?: ReactNode; runKey?: number }) {
  const done = useRef(onDone);
  done.current = onDone;
  const isReduced = reduced();
  const interactive = id === 'scratch' && !isReduced;

  useEffect(() => {
    if (interactive) return;
    const t = window.setTimeout(() => done.current?.(), isReduced ? 500 : DUR);
    return () => window.clearTimeout(t);
  }, [id, interactive, isReduced, runKey]);

  const content = children ?? <SkyCircle />;
  const box = { width: size, height: size };

  if (isReduced) {
    return <div key={runKey} className="relative mx-auto" style={box}><div className="absolute inset-0" style={{ animation: 'softFade 500ms ease-out both' }}>{content}</div></div>;
  }

  return (
    <div key={runKey} className="relative mx-auto" style={box} aria-label="공개 연출" role="img">
      {id === 'fog' && <Fog>{content}</Fog>}
      {id === 'curtain' && <Curtain>{content}</Curtain>}
      {id === 'envelope' && <Envelope>{content}</Envelope>}
      {id === 'safe' && <Safe>{content}</Safe>}
      {id === 'moon' && <Moon>{content}</Moon>}
      {id === 'scratch' && <Scratch size={size} onDone={() => done.current?.()}>{content}</Scratch>}
      {id === 'puzzle' && <Puzzle>{content}</Puzzle>}
      {id === 'meteor' && <Meteor>{content}</Meteor>}
    </div>
  );
}

export function SkyCircle({ inset = '18%' }: { inset?: string }) {
  return <span className="absolute rounded-full bg-sky" style={{ inset, opacity: 0.75, mixBlendMode: 'multiply' }} />;
}

function Fog({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="absolute inset-0" style={{ animation: `blurOut ${DUR}ms ease-out both` }}>{children}</div>
      <div className="absolute inset-[10%] rounded-full" style={{
        background: 'linear-gradient(to top, rgba(241,243,246,.0), rgba(241,243,246,.95) 30%, rgba(241,243,246,.98))',
        animation: `fogClear ${DUR}ms ease-in-out both`, filter: 'blur(6px)',
      }} />
    </>
  );
}

function Curtain({ children }: { children: ReactNode }) {
  const half = 'absolute top-[14%] bottom-[14%] w-[36%] bg-hidden border-[1.5px] border-hidden-line';
  return (
    <>
      {children}
      <div className="absolute inset-0 overflow-hidden rounded-full" style={{ clipPath: 'circle(40% at 50% 50%)' }}>
        <div className={half + ' left-[14%] rounded-l-full'} style={{ animation: `curtainL 1100ms cubic-bezier(.6,0,.2,1) 300ms both` }} />
        <div className={half + ' right-[14%] rounded-r-full'} style={{ animation: `curtainR 1100ms cubic-bezier(.6,0,.2,1) 300ms both` }} />
      </div>
      <div className="absolute left-[10%] right-[10%] top-[12%] border-t-[1.5px] border-ink" />
    </>
  );
}

function Envelope({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="absolute inset-0" style={{ animation: `cardUp 900ms ease-out 500ms both` }}>
        <div className="absolute inset-[22%] rounded-2xl bg-white border border-line" />
        <div className="absolute inset-0 scale-[.7]">{children}</div>
      </div>
      <div className="absolute left-[8%] right-[8%] bottom-[14%] h-[46%]" style={{ animation: `envFade ${DUR}ms ease-out both`, perspective: 400 }}>
        <div className="absolute inset-0 bg-butter-tint border border-ink rounded-md" />
        <div className="absolute inset-0" style={{ clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)', background: 'var(--butter)', opacity: 0.6 }} />
        <div className="absolute left-0 right-0 top-0 h-[60%] origin-top" style={{ animation: `flapOpen 500ms ease-in both`, transformStyle: 'preserve-3d' }}>
          <div className="absolute inset-0 bg-butter border border-ink" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
        </div>
      </div>
    </>
  );
}

function Safe({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <div className="absolute inset-[12%] rounded-3xl border border-ink" />
      <div className="absolute inset-[14%] rounded-[20px] bg-hidden border-[1.5px] border-hidden-line origin-left"
        style={{ animation: `doorOpen 600ms ease-in 900ms both` }}>
        <div className="absolute inset-[28%] rounded-full border-[1.5px] border-ink bg-white" style={{ animation: `dialSpin 900ms ease-in-out both` }}>
          <span className="absolute left-1/2 top-1 -translate-x-1/2 w-[2px] h-[30%] bg-ink rounded" />
          {[0, 90, 180, 270].map((r) => (
            <span key={r} className="absolute left-1/2 top-1/2 w-[2px] h-[6px] bg-line" style={{ transform: `rotate(${r}deg) translate(-50%, -330%)` }} />
          ))}
        </div>
      </div>
    </>
  );
}

function Cloud({ style }: { style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 70" className="absolute w-[78%]" style={style} aria-hidden>
      <g fill="#fff" stroke="var(--hidden-line)" strokeWidth="1.5">
        <ellipse cx="38" cy="44" rx="30" ry="20" /><ellipse cx="70" cy="34" rx="30" ry="26" /><ellipse cx="94" cy="48" rx="22" ry="16" />
      </g>
      <rect x="12" y="44" width="100" height="18" fill="#fff" />
    </svg>
  );
}
function Moon({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Cloud style={{ left: '-6%', top: '18%', animation: `cloudL 1200ms ease-in 250ms both` }} />
      <Cloud style={{ right: '-8%', top: '42%', animation: `cloudR 1200ms ease-in 250ms both` }} />
    </>
  );
}

function Puzzle({ children }: { children: ReactNode }) {
  const pieces = [
    { clip: 'inset(0 50% 50% 0)', px: '-60px', py: '-50px', pr: '-25deg' },
    { clip: 'inset(0 0 50% 50%)', px: '60px', py: '-40px', pr: '20deg' },
    { clip: 'inset(50% 50% 0 0)', px: '-50px', py: '60px', pr: '15deg' },
    { clip: 'inset(50% 0 0 50%)', px: '55px', py: '55px', pr: '-18deg' },
  ];
  return (
    <>
      {pieces.map((p, i) => (
        <div key={i} className="absolute inset-0" style={{ clipPath: p.clip, ['--px' as string]: p.px, ['--py' as string]: p.py, ['--pr' as string]: p.pr, animation: `pieceIn 900ms cubic-bezier(.2,.8,.2,1) ${i * 120}ms both` }}>
          {children}
        </div>
      ))}
      <div className="absolute inset-[18%] pointer-events-none" style={{ animation: `softFade 300ms ease-out 1200ms reverse both` }}>
        <span className="absolute left-1/2 top-0 bottom-0 border-l border-white" /><span className="absolute top-1/2 left-0 right-0 border-t border-white" />
      </div>
    </>
  );
}

function Meteor({ children }: { children: ReactNode }) {
  const stars = [
    { l: '70%', t: '-6%', d: 0 }, { l: '95%', t: '10%', d: 180 }, { l: '55%', t: '-12%', d: 360 },
    { l: '110%', t: '30%', d: 520 }, { l: '85%', t: '-10%', d: 700 }, { l: '100%', t: '0%', d: 260 },
  ];
  return (
    <>
      <div className="absolute inset-0" style={{ animation: `glowIn 700ms ease-out 800ms both` }}>
        <span className="absolute inset-[14%] rounded-full" style={{ boxShadow: '0 0 40px 8px rgba(229,198,90,.55)' }} />
        {children}
      </div>
      {stars.map((s, i) => (
        <span key={i} className="absolute h-[2px] w-[60px] origin-left rounded-full"
          style={{ left: s.l, top: s.t, background: 'linear-gradient(to right, var(--gold), rgba(229,198,90,0))', transform: 'rotate(135deg)', animation: `meteor 900ms ease-in ${s.d}ms both` }}>
        </span>
      ))}
    </>
  );
}

function Scratch({ children, size, onDone }: { children: ReactNode; size: number; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [cleared, setCleared] = useState(false);
  const drawing = useRef(false);
  const moves = useRef(0);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr; c.height = size * dpr;
    const g = c.getContext('2d');
    if (!g) return;
    g.scale(dpr, dpr);
    g.fillStyle = '#C9CED6';
    g.beginPath(); g.arc(size / 2, size / 2, size * 0.36, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5F6670'; g.font = `700 ${size * 0.08}px Pretendard, sans-serif`; g.textAlign = 'center';
    g.fillText('긁어 보세요', size / 2, size / 2 + size * 0.03);
  }, [size]);

  const finish = () => { if (!cleared) { setCleared(true); window.setTimeout(onDone, 350); } };
  const check = () => {
    const c = ref.current; const g = c?.getContext('2d');
    if (!c || !g) return;
    const data = g.getImageData(0, 0, c.width, c.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 16) { total++; if (data[i] === 0) clear++; }
    if (clear / total > 0.72) finish();
  };
  const scratch = (e: React.PointerEvent) => {
    if (!drawing.current || cleared) return;
    const c = ref.current; const g = c?.getContext('2d');
    if (!c || !g) return;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * size, y = ((e.clientY - r.top) / r.height) * size;
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(x, y, size * 0.09, 0, Math.PI * 2); g.fill();
    if (++moves.current % 6 === 0) check();
  };

  return (
    <>
      {children}
      <canvas ref={ref} className="absolute inset-0 touch-none transition-opacity duration-300" style={{ width: size, height: size, opacity: cleared ? 0 : 1, cursor: 'grab' }}
        onPointerDown={(e) => { drawing.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); scratch(e); }}
        onPointerMove={scratch} onPointerUp={() => { drawing.current = false; check(); }} onPointerCancel={() => (drawing.current = false)}
        aria-label="회색 막을 손가락으로 긁어 주세요" />
      {!cleared && (
        <button onClick={finish} className="absolute left-1/2 -translate-x-1/2 -bottom-12 text-[13px] text-gray min-h-[44px] px-3 whitespace-nowrap">한 번에 벗기기</button>
      )}
    </>
  );
}
