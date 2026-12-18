import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { IconCheck, IconPlayerPlay } from '@tabler/icons-react';
import { useNow, useStore } from '../store/state';
import { Card, Dialog, Header, PeekButton, Primary, S, TagPill } from '../components/ui';
import { BlindTrack } from '../components/BlindTrack';
import { formatDateTime, formatDuration } from '../lib/format';
import { now as clockNow } from '../lib/time';
import { PEEK_SHOW_MS } from '../game/rules';

export default function DeadlineDetail() {
  const { id = '' } = useParams();
  const { state, dispatch } = useStore();
  const t = useNow();
  const nav = useNavigate();
  const d = state.deadlines[id];
  const [askPeek, setAskPeek] = useState(false);
  const [showReal, setShowReal] = useState(false);

  useEffect(() => {
    if (!showReal) return;
    const i = window.setTimeout(() => setShowReal(false), PEEK_SHOW_MS);
    return () => window.clearTimeout(i);
  }, [showReal]);

  if (!d) return <div className="p-5"><Header back="/" /><p className="mt-8 text-gray">마감을 찾을 수 없어요.</p></div>;
  if ((d.status === 'revealed' || d.status === 'lateDone') && !d.revealSeen) return <Navigate to={`/reveal/${d.id}`} replace />;

  const tag = state.tags.find((x) => x.id === d.tagId);
  const missed = d.status === 'active' && t > d.fakeDue;
  const active = d.status === 'active';
  const doneCount = d.steps.filter((s) => s.done).length;

  const toggle = (stepId: string) => {
    if (!active) return;
    const step = d.steps.find((s) => s.id === stepId)!;
    const willComplete = !step.done && d.steps.every((s) => s.id === stepId || s.done);
    dispatch({ type: 'toggleStep', id: d.id, stepId, t: clockNow() });
    if (willComplete) window.setTimeout(() => nav(`/reveal/${d.id}`), 650);
  };

  const onPeek = () => {
    if (d.peeked) { setShowReal(true); return; }
    setAskPeek(true);
  };

  let headline: React.ReactNode;
  if (d.status === 'archived') headline = <>이 마감은 조용히 보관했어요</>;
  else if (!active) headline = <>끝낸 마감이에요</>;
  else if (missed) headline = <>진짜 마감까지 <span className="num">{formatDuration(d.realDue - t)}</span></>;
  else headline = <>가짜 마감까지 <span className="num">{formatDuration(d.fakeDue - t)}</span></>;

  return (
    <div className="pb-8">
      <Header back="/" />
      <div className="px-5 mt-5">
        <div className="flex items-center gap-2"><TagPill tag={tag} small />{d.peeked && <span className="text-[12px] font-bold text-gray">몰래 봄</span>}</div>
        <h1 className="text-[26px] font-bold leading-tight tracking-tight mt-2">{d.title}</h1>
        <p className="text-[15px] text-gray mt-1">{headline}</p>
      </div>

      <Card className="mx-5 mt-5 px-4 pt-6 pb-5">
        <BlindTrack d={d} now={t} showReal={showReal} />
        {showReal && (
          <p className="text-center text-[13px] text-gray mt-3 fade-in" aria-live="polite">진짜 마감은 {formatDateTime(d.realDue)}예요</p>
        )}
      </Card>

      {missed && !d.missedSeen && (
        <Card tint="sky" className="mx-5 mt-4 p-5 fade-in">
          <p className="font-bold">가짜 마감이 지났어요</p>
          <p className="text-[14px] mt-1">물음표를 걷어 볼게요. 혼내지 않아요, 아직 시간이 있어요.</p>
          <Primary className="w-full mt-4" onClick={() => dispatch({ type: 'missedSeen', id: d.id })}>진짜 마감 확인하기</Primary>
        </Card>
      )}
      {missed && d.missedSeen && (
        <Card tint="sky" className="mx-5 mt-4 p-4 fade-in">
          <p className="text-[15px]">괜찮아요, 진짜 마감은 {formatDateTime(d.realDue)}예요.</p>
          <p className="text-[13px] text-gray mt-1">진짜 마감 안에 끝내면 얇은 고리의 일식을 볼 수 있어요.</p>
        </Card>
      )}

      <section className="px-5 mt-6">
        <div className="flex items-baseline justify-between mb-2">
          <h2 className="text-[18px] font-bold">할 일 단계</h2>
          <span className="text-[13px] text-gray">{doneCount}/{d.steps.length} 끝</span>
        </div>
        <ul className="border-t border-ink">
          {d.steps.map((s, i) => (
            <li key={s.id} className="border-b border-line min-h-[64px] flex items-center gap-3 py-2">
              <button role="checkbox" aria-checked={s.done} aria-label={`${s.title} ${s.done ? '끝냄' : '아직'}`} disabled={!active} onClick={() => toggle(s.id)}
                className={`w-11 h-11 shrink-0 grid place-items-center`}>
                <span className={`w-7 h-7 rounded-full border grid place-items-center transition-colors duration-200 ${s.done ? 'bg-butter border-ink' : 'border-ink bg-white'}`}>
                  {s.done ? <IconCheck size={16} stroke={2} /> : <span className="num text-[13px]">{i + 1}</span>}
                </span>
              </button>
              <div className="flex-1">
                <div className={`${s.done ? 'text-gray line-through' : ''}`}>{s.title}</div>
                <div className="text-[12px] text-gray">뽀모도로 {Math.min(s.donePomos, s.pomos)}/{s.pomos}</div>
              </div>
              {active && !s.done && (
                <button onClick={() => nav(`/timer/${d.id}/${s.id}`)} className="shrink-0 h-10 px-3.5 rounded-full border border-ink text-[13px] font-bold inline-flex items-center gap-1 min-h-[44px]">
                  <IconPlayerPlay size={15} stroke={S} />5분 스타트
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {active && !missed && (
        <div className="mt-10"><PeekButton onClick={onPeek} peeked={d.peeked} /></div>
      )}

      <Dialog open={askPeek} title="몰래 볼까요?"
        body="몰래 보면 이번 공개 이벤트의 금빛 고리를 잃어요. 그래도 볼까요?"
        cancel="참을래요" confirm="몰래 보기"
        onCancel={() => setAskPeek(false)}
        onConfirm={() => { setAskPeek(false); dispatch({ type: 'peek', id: d.id }); setShowReal(true); }} />
    </div>
  );
}
