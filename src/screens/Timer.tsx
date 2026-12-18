import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';
import { useStore } from '../store/state';
import { Header, Primary, S, Secondary } from '../components/ui';
import { TimerRing } from '../components/TimerRing';
import { BREAK_MS, POMO_MS, START_MS } from '../game/rules';
import { now } from '../lib/time';

type Phase = 'start' | 'ask' | 'pomo' | 'break' | 'stepAsk';
const DUR: Partial<Record<Phase, number>> = { start: START_MS, pomo: POMO_MS, break: BREAK_MS };
const CAPTION: Partial<Record<Phase, string>> = { start: '딱 5분만 해 봐요', pomo: '뽀모도로 25분', break: '5분 쉬어요' };

export default function Timer() {
  const { id = '', stepId = '' } = useParams();
  const { state, dispatch, toast } = useStore();
  const nav = useNavigate();
  const d = state.deadlines[id];
  const step = d?.steps.find((s) => s.id === stepId);
  const [phase, setPhase] = useState<Phase>('start');
  const [startAt, setStartAt] = useState(now);
  const [pausedLeft, setPausedLeft] = useState<number | null>(null);
  const [, force] = useState(0);
  const started = useRef(false);
  const pomosRef = useRef(step?.donePomos ?? 0);

  useEffect(() => {
    if (started.current || !d) return;
    started.current = true;
    dispatch({ type: 'start', id, t: now() }); // 5분만 해도 오늘의 시작 기록
  }, [d, dispatch, id]);

  const total = DUR[phase] ?? 0;
  const remain = pausedLeft ?? Math.max(0, total - (now() - startAt));

  useEffect(() => {
    if (!total || pausedLeft !== null) return;
    const i = window.setInterval(() => force((x) => x + 1), 200);
    return () => window.clearInterval(i);
  }, [total, pausedLeft, phase]);

  useEffect(() => {
    if (!total || pausedLeft !== null || remain > 0) return;
    if (phase === 'start') setPhase('ask');
    else if (phase === 'pomo') {
      dispatch({ type: 'addPomo', id, stepId });
      pomosRef.current += 1;
      go(pomosRef.current >= (step?.pomos ?? 1) ? 'stepAsk' : 'break');
    } else if (phase === 'break') go('pomo');
  });

  if (!d || !step) return <div className="p-5"><Header back="/" /><p className="mt-8 text-gray">단계를 찾을 수 없어요.</p></div>;

  function go(p: Phase) { setPhase(p); setStartAt(now()); setPausedLeft(null); }
  const togglePause = () => {
    if (pausedLeft === null) setPausedLeft(remain);
    else { setStartAt(now() - (total - pausedLeft)); setPausedLeft(null); }
  };
  const stopHere = () => { toast('오늘의 시작을 기록했어요'); nav(`/d/${id}`); };
  const finishStep = () => {
    const willComplete = d.steps.every((s) => s.id === stepId || s.done);
    dispatch({ type: 'toggleStep', id, stepId, t: now() });
    if (willComplete) nav(`/reveal/${id}`);
    else { toast('버터 원이 한 칸 다가갔어요'); nav(`/d/${id}`); }
  };

  return (
    <div className="pb-10 min-h-full flex flex-col">
      <Header back={`/d/${id}`} />
      <div className="px-5 mt-5">
        <div className="text-[13px] text-gray">{d.title}</div>
        <h1 className="text-[26px] font-bold leading-tight tracking-tight">{step.title}</h1>
        <div className="text-[13px] text-gray mt-1">뽀모도로 {Math.min(pomosRef.current, step.pomos)}/{step.pomos}</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8">
        {total > 0 && (
          <>
            <TimerRing total={total} remain={remain} caption={CAPTION[phase]} />
            <div className="flex gap-2 mt-8">
              <Secondary onClick={togglePause} aria-label={pausedLeft === null ? '일시정지' : '다시 시작'} className="w-[52px] px-0">
                {pausedLeft === null ? <IconPlayerPause size={20} stroke={S} /> : <IconPlayerPlay size={20} stroke={S} />}
              </Secondary>
              <Secondary onClick={stopHere}>여기까지</Secondary>
            </div>
          </>
        )}
        {phase === 'ask' && (
          <div className="w-full text-center fade-in">
            <div className="num text-[56px] leading-none">5분</div>
            <p className="font-bold text-[18px] mt-3">시작했어요</p>
            <p className="text-gray mt-1">오늘의 시작이 기록됐어요. 조금 더 해 볼까요?</p>
            <div className="grid grid-cols-2 gap-2 mt-8">
              <Secondary onClick={stopHere}>여기까지</Secondary>
              <Primary onClick={() => { dispatch({ type: 'continue' }); go('pomo'); }}>계속하기</Primary>
            </div>
          </div>
        )}
        {phase === 'stepAsk' && (
          <div className="w-full text-center fade-in">
            <span className="inline-block w-16 h-16 rounded-full bg-butter" />
            <p className="font-bold text-[22px] mt-4">이 단계 끝났나요?</p>
            <p className="text-gray mt-1">정한 뽀모도로를 다 채웠어요.</p>
            <div className="grid grid-cols-2 gap-2 mt-8">
              <Secondary onClick={() => go('break')}>조금 더 할래요</Secondary>
              <Primary onClick={finishStep}>끝났어요</Primary>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
