import { useState } from 'react';
import { IconRefresh } from '@tabler/icons-react';
import { useStore } from '../store/state';
import { BottomSheet, Header, S, Secondary } from '../components/ui';
import { RevealEffect } from '../components/RevealEffect';
import { EFFECTS } from '../game/unlock';

export default function Collection() {
  const { state } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const eff = EFFECTS.find((e) => e.id === open);
  const count = state.unlockedEffects.length;

  return (
    <div className="pb-10">
      <Header title="공개 연출 도감" />
      <p className="px-5 mt-1 text-gray">가짜 마감 안에 끝낼 때마다 새 장면이 하나씩 열려요. <b className="text-ink num font-normal">{count}</b>/{EFFECTS.length}</p>
      <ul className="grid grid-cols-2 gap-3 px-5 mt-5">
        {EFFECTS.map((e) => {
          const on = state.unlockedEffects.includes(e.id);
          return (
            <li key={e.id}>
              <button onClick={() => { setOpen(e.id); setRun((r) => r + 1); }} className={`w-full text-left rounded-2xl p-4 ${on ? 'bg-white border border-line' : 'bg-soft'}`}
                aria-label={`${e.name}${on ? '' : ', 아직 열리지 않음'}. 미리보기`}>
                <div className="relative h-24 grid place-items-center">
                  {on ? <EffectGlyph id={e.id} /> : <span className="w-16 h-16 rounded-full bg-line/70" />}
                </div>
                <div className={`font-bold mt-2 ${on ? '' : 'text-gray'}`}>{e.name}</div>
                <div className="text-[12px] text-gray leading-snug">{on ? e.desc : e.rare ? '희귀 · 선물 48시간 이상일 때만' : '아직 열리지 않았어요'}</div>
              </button>
            </li>
          );
        })}
      </ul>

      <BottomSheet open={!!eff} onClose={() => setOpen(null)} title={eff ? `${eff.name}${state.unlockedEffects.includes(eff.id) ? '' : ' · 미리보기'}` : ''}>
        {eff && (
          <>
            <p className="text-gray text-[14px] -mt-1">{eff.desc}</p>
            <div className="py-8 pb-14"><RevealEffect key={run} runKey={run} id={eff.id} size={200} /></div>
            <Secondary className="w-full" onClick={() => setRun((r) => r + 1)}><IconRefresh size={18} stroke={S} />다시 보기</Secondary>
          </>
        )}
      </BottomSheet>
    </div>
  );
}

/** 도감 카드의 작은 그림 */
function EffectGlyph({ id }: { id: string }) {
  const sky = <span className="absolute w-16 h-16 rounded-full bg-sky" style={{ opacity: 0.75 }} />;
  switch (id) {
    case 'fog': return <>{sky}<span className="absolute w-16 h-8 bottom-[calc(50%-32px)] rounded-b-full bg-white/70" /></>;
    case 'curtain': return <>{sky}<span className="absolute w-5 h-16 rounded-l-full bg-hidden border border-hidden-line -translate-x-8" /><span className="absolute w-5 h-16 rounded-r-full bg-hidden border border-hidden-line translate-x-8" /></>;
    case 'envelope': return <><span className="absolute w-12 h-12 rounded-full bg-sky -translate-y-3" style={{ opacity: .75 }} /><span className="absolute w-20 h-10 translate-y-4 bg-butter-tint border border-ink rounded" /></>;
    case 'safe': return <><span className="absolute w-16 h-16 rounded-2xl bg-hidden border border-ink" /><span className="absolute w-8 h-8 rounded-full border border-ink bg-white" /></>;
    case 'moon': return <>{sky}<span className="absolute w-12 h-6 rounded-full bg-white border border-hidden-line -translate-x-6 translate-y-4" /></>;
    case 'scratch': return <><span className="absolute w-16 h-16 rounded-full bg-sky" style={{ opacity: .75 }} /><span className="absolute w-16 h-16 rounded-full bg-line" style={{ clipPath: 'polygon(0 0,100% 0,100% 35%,0 75%)' }} /></>;
    case 'puzzle': return <><span className="absolute w-16 h-16 rounded-full bg-sky" style={{ opacity: .75 }} /><span className="absolute w-16 border-t-2 border-white" /><span className="absolute h-16 border-l-2 border-white" /></>;
    case 'meteor': return <>{sky}<span className="absolute h-[2px] w-12 rotate-[135deg] translate-x-8 -translate-y-8" style={{ background: 'linear-gradient(to right,var(--gold),transparent)' }} /></>;
    default: return sky;
  }
}
