import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useNow, useStore } from '../store/state';
import { Card, Header, Primary } from '../components/ui';
import { RevealEffect } from '../components/RevealEffect';
import { EclipseRing } from '../components/EclipseRing';
import { BlindTrack } from '../components/BlindTrack';
import { RING_LABEL, ringGrade } from '../game/rules';
import { effectName } from '../game/unlock';
import { formatDateTime, formatDuration } from '../lib/format';

/** 공개 이벤트: 연출(1.5초) → 진짜 마감 + 선물 띠(0.8초) → 선물 카드 → 일식(1.2초) → 회고 */
export default function Reveal() {
  const { id = '' } = useParams();
  const { state, dispatch } = useStore();
  const nav = useNavigate();
  const t = useNow();
  const d = state.deadlines[id];
  const late = d?.status === 'lateDone';
  const [phase, setPhase] = useState(late ? 1 : 0);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (phase < 1) return;
    const timers = [
      window.setTimeout(() => setPhase((p) => Math.max(p, 2)), 800),
      window.setTimeout(() => setPhase((p) => Math.max(p, 3)), 1500),
      window.setTimeout(() => setPhase((p) => Math.max(p, 4)), 2900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [phase >= 1]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!d) return <Navigate to="/" replace />;
  if (d.status !== 'revealed' && d.status !== 'lateDone') return <Navigate to={`/d/${id}`} replace />;

  const grade = ringGrade(d);
  const gift = d.giftMs ?? 0;
  const close = () => { dispatch({ type: 'revealSeen', id, note: note.trim() }); nav('/records'); };

  return (
    <div className="pb-10">
      <Header />
      <div className="px-5 mt-5">
        <div className="text-[13px] text-gray">{d.title}</div>
        <h1 className="text-[26px] font-bold tracking-tight leading-tight">{late ? '끝냈어요' : '진짜 마감 공개'}</h1>
      </div>

      <div className="relative h-[230px] mt-4 grid place-items-center">
        {phase < 3 && !late && (
          <RevealEffect id={d.revealEffect ?? 'fog'} onDone={() => setPhase((p) => Math.max(p, 1))} size={200} />
        )}
        {(phase >= 3 || late) && (
          <div className="fade-in"><EclipseRing grade={grade} size={210} animate={phase >= 3} label={`일식, ${RING_LABEL[grade]}`} /></div>
        )}
        {phase === 0 && d.revealEffect === 'scratch' && <span className="sr-only">회색 막을 긁어 주세요</span>}
      </div>

      {phase >= 1 && (
        <Card className="mx-5 px-4 pt-7 pb-4 fade-in"><BlindTrack d={d} now={t} animateBand /></Card>
      )}

      {phase >= 2 && (
        <Card tint={late ? 'sky' : 'butter'} className="mx-5 mt-3 p-5" style={{ animation: 'riseIn 400ms ease-out both' }}>
          <p className="text-[15px]">
            {late ? <>진짜 마감 {formatDateTime(d.realDue)} 안에 해냈어요.</> : <>사실 진짜 마감은 {formatDateTime(d.realDue)}였어요.</>}
          </p>
          {!late && (
            <>
              <div className="num text-[56px] leading-[1.05] mt-2 tracking-tight">{formatDuration(gift)}</div>
              <p className="font-bold text-[18px]">을 선물받았어요</p>
            </>
          )}
          {late && <p className="text-[14px] text-gray mt-1">가짜 마감은 지났지만, 끝까지 해낸 것도 충분해요.</p>}
        </Card>
      )}

      {phase >= 4 && (
        <div className="px-5 mt-5 space-y-3" style={{ animation: 'riseIn 400ms ease-out both' }}>
          <div className="text-[13px] text-gray">
            {RING_LABEL[grade]}{d.peeked ? ' · 몰래 본 마감이라 고리가 회색이에요' : grade === 'thickGold' ? ' · 48시간 넘게 선물받아 두 배로 굵어요' : ''}
          </div>
          {d.unlockedNew && (
            <Card tint="sky" className="p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-sky shrink-0" style={{ opacity: 0.75 }} />
              <div><div className="text-[12px] font-bold text-sky-deep">새 공개 연출</div><div className="font-bold">{effectName(d.unlockedNew)}을 도감에 모았어요</div></div>
            </Card>
          )}
          {d.friendName && !late && (
            <Card className="p-4 text-[14px]">{d.friendName}님에게 "네가 준 마감 덕분에 {formatDuration(gift)} 벌었대" 알림을 보냈어요 <span className="text-gray">(목업)</span></Card>
          )}
          <div>
            <label htmlFor="retro" className="text-[18px] font-bold">이번엔 무엇이 시작을 도왔나요?</label>
            <textarea id="retro" rows={2} className="field mt-2 resize-none" placeholder="한 줄로 적어 봐요 (선택)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} />
          </div>
          <Primary className="w-full" onClick={close}>일식 앨범에 담기</Primary>
        </div>
      )}
    </div>
  );
}
