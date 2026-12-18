import { useState } from 'react';
import { useStore } from '../store/state';
import { Logo, Primary, Segment } from '../components/ui';
import { LEVEL_LABEL } from '../game/rules';
import { now } from '../lib/time';
import type { SchoolLevel } from '../store/types';

export default function Onboarding() {
  const { dispatch } = useStore();
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const [level, setLevel] = useState<SchoolLevel>('university');
  const [sample, setSample] = useState(true);

  return (
    <div className="flex-1 flex flex-col screen-bg overflow-y-auto no-scrollbar">
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-ink text-[13px] text-gray">
          <span>DUEt</span><Logo size={18} />
        </div>
      </div>
      <div key={page} className="flex-1 flex flex-col px-5 pt-8 screen-in">
        {page === 0 && (
          <>
            <div className="relative h-[260px] my-4">
              <span className="absolute left-[12%] top-[70px] w-[120px] h-[120px] rounded-full bg-butter" />
              <span className="absolute right-[10%] top-[40px] w-[170px] h-[170px] rounded-full bg-hidden border-[1.5px] border-dashed border-hidden-line grid place-items-center">
                <span className="text-[48px] text-gray font-bold">?</span>
              </span>
              <span className="absolute left-[46%] top-[20px] bottom-[10px] border-l-[1.5px] border-dashed border-ink" />
            </div>
            <p className="text-[13px] font-bold text-sky-deep">시작이 두려운 당신에게</p>
            <h1 className="text-[34px] font-bold leading-[1.15] tracking-tight mt-1">DUEt</h1>
            <p className="text-gray mt-3">진짜 마감은 가려 두고, 가짜 마감만 보여 드려요. 덜 불안하게, 조금 일찍 시작해요.</p>
          </>
        )}
        {page === 1 && (
          <>
            <h1 className="text-[26px] font-bold tracking-tight">이렇게 작동해요</h1>
            <ol className="mt-6 space-y-5">
              {[
                ['진짜 마감을 적어요', '할 일과 단계, 진짜 마감 날짜를 직접 정해요.', <span className="w-9 h-9 rounded-full bg-butter block" />],
                ['물음표 속으로 숨겨요', '진짜 마감은 가려지고, 점선으로 된 가짜 마감만 보여요.', <span className="w-9 h-9 rounded-full bg-hidden border-[1.5px] border-dashed border-hidden-line grid place-items-center text-gray font-bold">?</span>],
                ['가짜 마감 안에 끝내면', '진짜 마감이 공개되고, 그 사이 시간을 선물받아요.', <span className="w-9 h-9 rounded-full bg-sky block" style={{ opacity: .75 }} />],
              ].map(([t, d, icon], i) => (
                <li key={i} className="flex gap-4 items-start">
                  <span className="shrink-0 mt-0.5">{icon}</span>
                  <div><div className="font-bold text-[18px]">{t}</div><div className="text-gray">{d}</div></div>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-2xl bg-sky-tint p-4 text-[14px]">
              궁금하면 언제든 몰래 볼 수 있어요. 대신 그 마감의 금빛 고리는 회색이 돼요.
            </div>
          </>
        )}
        {page === 2 && (
          <>
            <h1 className="text-[26px] font-bold tracking-tight">반가워요</h1>
            <label className="block mt-6 text-[13px] font-bold" htmlFor="ob-name">이름</label>
            <input id="ob-name" className="field mt-2" placeholder="예: 김미룸" value={name} onChange={(e) => setName(e.target.value)} maxLength={12} />
            <div className="mt-6 text-[13px] font-bold mb-2">학교급</div>
            <Segment label="학교급" value={level} onChange={setLevel}
              options={(['elementary', 'secondary', 'university', 'adult'] as SchoolLevel[]).map((v) => ({ value: v, label: LEVEL_LABEL[v] }))} />
            <label className="flex items-center gap-3 mt-6 min-h-[44px]">
              <input id="ob-sample" type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} className="w-5 h-5 accent-[#111]" />
              <span>샘플 마감 3개로 둘러보기</span>
            </label>
          </>
        )}
      </div>
      <div className="px-5 pb-8 pt-6">
        <div className="flex justify-center gap-2 mb-5" aria-hidden>
          {[0, 1, 2].map((i) => <span key={i} className={`h-2 rounded-full transition-all duration-200 ${i === page ? 'w-6 bg-ink' : 'w-2 bg-line'}`} />)}
        </div>
        <Primary className="w-full" onClick={() => (page < 2 ? setPage(page + 1) : dispatch({ type: 'onboard', name: name.trim() || '미룸', level, sample, t: now() }))}>
          {page < 2 ? '다음' : '시작하기'}
        </Primary>
      </div>
    </div>
  );
}
