import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconMinus, IconPlus, IconSend, IconX } from '@tabler/icons-react';
import { useStore } from '../store/state';
import { BottomSheet, Header, Primary, S, Secondary, TagPill } from '../components/ui';
import { StrengthSelector } from '../components/StrengthSelector';
import { computeFakeDue } from '../game/fake';
import { MAX_STEPS, levelCopy } from '../game/rules';
import { formatDateTime, fromInputs, toDateInput } from '../lib/format';
import { DAY, HOUR, now } from '../lib/time';
import { TAG_COLORS, uid } from '../store/seed';
import type { Deadline, Strength } from '../store/types';

export interface Draft {
  title: string; tagId: string; steps: { id: string; title: string; pomos: number }[]; date: string; time: string; strength: Strength;
}

export default function AddDeadline() {
  const { state, dispatch, toast } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const copy = levelCopy(state.user.level);
  const initial: Draft = (loc.state as { draft?: Draft })?.draft ?? {
    title: '', tagId: state.tags[0]?.id ?? '', steps: [{ id: uid(), title: '', pomos: 1 }],
    date: toDateInput(now() + 5 * DAY), time: '23:59', strength: state.user.defaultStrength,
  };
  const [f, setF] = useState<Draft>(initial);
  const [tagSheet, setTagSheet] = useState(false);
  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState(TAG_COLORS[4]);
  const [tried, setTried] = useState(false);
  const [anim, setAnim] = useState<string | null>(null);
  const set = (p: Partial<Draft>) => setF((o) => ({ ...o, ...p }));

  const realDue = useMemo(() => (f.date ? fromInputs(f.date, f.time) : NaN), [f.date, f.time]);
  const errors = {
    title: !f.title.trim() ? '할 일을 적어 주세요' : '',
    steps: !f.steps.some((s) => s.title.trim()) ? '단계를 하나 이상 적어 주세요' : '',
    due: !Number.isFinite(realDue) ? '진짜 마감을 골라 주세요' : realDue < now() + HOUR ? '진짜 마감은 지금부터 1시간 뒤 이후로 정해 주세요' : '',
  };
  const valid = !errors.title && !errors.steps && !errors.due;

  const build = (fakeDue: number, strength: Deadline['strength'], friendName?: string): Deadline => ({
    id: uid(), title: f.title.trim(), tagId: f.tagId,
    steps: f.steps.filter((s) => s.title.trim()).map((s) => ({ ...s, title: s.title.trim(), donePomos: 0, done: false })),
    realDue, fakeDue, strength, friendName, createdAt: now(), peeked: false, status: 'active',
  });

  const start = () => {
    setTried(true);
    if (!valid) return;
    const r = computeFakeDue(realDue, f.strength, now());
    const d = build(r.fakeDue, f.strength);
    setAnim(formatDateTime(realDue));
    window.setTimeout(() => {
      dispatch({ type: 'addDeadline', d });
      nav('/');
      toast(r.notice ?? '블라인드를 시작했어요');
    }, 1100);
  };

  const toFriend = () => {
    setTried(true);
    if (!valid) return;
    nav('/gift', { state: { draft: f, realDue } });
  };

  const addTag = () => {
    const name = tagName.trim();
    if (!name) return;
    const tag = { id: uid(), name, color: tagColor, builtIn: false };
    dispatch({ type: 'addTag', tag });
    set({ tagId: tag.id });
    setTagName(''); setTagSheet(false);
    toast(`'${name}' 종류를 만들었어요`);
  };

  const Err = ({ m }: { m: string }) => (tried && m ? <p className="text-[13px] text-gray mt-1.5">· {m}</p> : null);

  return (
    <div className="pb-10">
      <Header back title="마감 추가하기" />
      <div className="px-5 space-y-7 mt-6">
        <section>
          <label htmlFor="add-title" className="text-[18px] font-bold">무엇을 할까요?</label>
          <input id="add-title" className="field mt-3" placeholder="예: 기말 레포트 서론 쓰기" value={f.title} onChange={(e) => set({ title: e.target.value })} maxLength={30} />
          <Err m={errors.title} />
        </section>

        <section>
          <h2 className="text-[18px] font-bold">종류</h2>
          <div className="flex flex-wrap gap-x-2 mt-2">
            {state.tags.map((t) => <TagPill key={t.id} tag={t} active={f.tagId === t.id} onClick={() => set({ tagId: t.id })} />)}
            <button type="button" onClick={() => setTagSheet(true)} className="h-11 inline-flex items-center">
              <span className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-dashed border-ink text-[13px] font-bold"><IconPlus size={14} stroke={2} />직접 만들기</span>
            </button>
          </div>
        </section>

        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-[18px] font-bold">할 일 단계</h2>
            <span className="text-[12px] text-gray">단계마다 예상 뽀모도로 수</span>
          </div>
          <ol className="mt-3 space-y-2">
            {f.steps.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2">
                <span className="w-7 h-7 shrink-0 rounded-full border border-ink grid place-items-center num text-[14px]">{i + 1}</span>
                <input id={`step-${i}`} aria-label={`${i + 1}단계 이름`} className="field flex-1" placeholder={['자료 찾기', '개요 쓰기', '초안 쓰기', '다듬기', '제출하기'][i]}
                  value={s.title} onChange={(e) => set({ steps: f.steps.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)) })} maxLength={24} />
                <div className="flex items-center shrink-0 border border-line rounded-full">
                  <button type="button" aria-label="뽀모도로 줄이기" className="w-9 h-11 grid place-items-center disabled:opacity-30" disabled={s.pomos <= 1}
                    onClick={() => set({ steps: f.steps.map((x) => (x.id === s.id ? { ...x, pomos: x.pomos - 1 } : x)) })}><IconMinus size={14} stroke={S} /></button>
                  <span className="num text-[15px] w-4 text-center" aria-label={`뽀모도로 ${s.pomos}개`}>{s.pomos}</span>
                  <button type="button" aria-label="뽀모도로 늘리기" className="w-9 h-11 grid place-items-center disabled:opacity-30" disabled={s.pomos >= 4}
                    onClick={() => set({ steps: f.steps.map((x) => (x.id === s.id ? { ...x, pomos: x.pomos + 1 } : x)) })}><IconPlus size={14} stroke={S} /></button>
                </div>
                {f.steps.length > 1 && (
                  <button type="button" aria-label={`${i + 1}단계 지우기`} className="w-9 h-11 grid place-items-center text-gray shrink-0" onClick={() => set({ steps: f.steps.filter((x) => x.id !== s.id) })}>
                    <IconX size={16} stroke={S} />
                  </button>
                )}
              </li>
            ))}
          </ol>
          {f.steps.length < MAX_STEPS && (
            <button type="button" className="mt-2 text-[14px] font-bold min-h-[44px] inline-flex items-center gap-1" onClick={() => set({ steps: [...f.steps, { id: uid(), title: '', pomos: 1 }] })}>
              <IconPlus size={16} stroke={S} /> 단계 추가 ({f.steps.length}/{MAX_STEPS})
            </button>
          )}
          <Err m={errors.steps} />
        </section>

        <section>
          <h2 className="text-[18px] font-bold">진짜 마감</h2>
          <p className="text-[13px] text-gray">블라인드를 시작하면 이 날짜는 물음표 속으로 숨어요.</p>
          <div className="grid grid-cols-[1.4fr_1fr] gap-2 mt-3">
            <input id="add-date" type="date" aria-label="진짜 마감 날짜" className="field" value={f.date} onChange={(e) => set({ date: e.target.value })} />
            <input id="add-time" type="time" aria-label="진짜 마감 시각" className="field" value={f.time} onChange={(e) => set({ time: e.target.value })} />
          </div>
          <Err m={errors.due} />
        </section>

        <section>
          <h2 className="text-[18px] font-bold">가짜 마감 정하기</h2>
          <p className="text-[13px] text-gray mb-3">'보통'은 범위 안에서 랜덤이라 나도 정확히 몰라요.</p>
          <StrengthSelector value={f.strength} onChange={(strength) => set({ strength })} />
          <Secondary className="w-full mt-3" onClick={toFriend}><IconSend size={18} stroke={S} />{copy.friend}</Secondary>
        </section>

        <Primary className="w-full" onClick={start}>블라인드 시작</Primary>
      </div>

      <BottomSheet open={tagSheet} onClose={() => setTagSheet(false)} title="종류 직접 만들기">
        <label htmlFor="tag-name" className="text-[13px] font-bold">이름</label>
        <input id="tag-name" className="field mt-2" placeholder="예: 팀플" value={tagName} onChange={(e) => setTagName(e.target.value)} maxLength={8} />
        <div className="text-[13px] font-bold mt-5">색</div>
        <div className="flex gap-3 mt-2" role="radiogroup" aria-label="태그 색">
          {TAG_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={tagColor === c} aria-label={`색 ${c}`} onClick={() => setTagColor(c)}
              className={`w-11 h-11 rounded-full grid place-items-center border ${tagColor === c ? 'border-ink' : 'border-transparent'}`}>
              <span className="w-7 h-7 rounded-full" style={{ background: c }} />
            </button>
          ))}
        </div>
        <div className="mt-4"><TagPill tag={{ id: 'p', name: tagName || '미리보기', color: tagColor, builtIn: false }} /></div>
        <Primary className="w-full mt-6" onClick={addTag} disabled={!tagName.trim()}>만들기</Primary>
      </BottomSheet>

      {anim && <BlindStartOverlay label={anim} />}
    </div>
  );
}

/** 진짜 마감 숫자가 작아지며 물음표 원 속으로 빨려 들어간다 */
export function BlindStartOverlay({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-50 bg-white/95 grid place-items-center fade-in" aria-live="polite">
      <div className="relative w-full h-[420px]">
        <div className="absolute left-1/2 top-[70px] -translate-x-1/2 text-center">
          <div className="text-[13px] text-gray">진짜 마감</div>
          <div className="suck num text-[44px] whitespace-nowrap" style={{ ['--dx' as string]: '0px', ['--dy' as string]: '190px', animationDelay: '250ms' }}>{label}</div>
        </div>
        <span className="pulse absolute left-1/2 top-[250px] -translate-x-1/2 w-24 h-24 rounded-full bg-hidden border-[1.5px] border-dashed border-hidden-line grid place-items-center text-[32px] font-bold text-gray">?</span>
        <p className="absolute left-0 right-0 bottom-0 text-center font-bold text-[18px]" style={{ animation: 'riseIn 300ms ease-out 700ms both' }}>진짜 마감을 숨겼어요</p>
      </div>
    </div>
  );
}
