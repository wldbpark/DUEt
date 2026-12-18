import { useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { IconCopy, IconLink, IconSend } from '@tabler/icons-react';
import { useStore } from '../store/state';
import { Card, Header, IconBadge, Primary, S, Secondary } from '../components/ui';
import { computeFakeDue } from '../game/fake';
import { levelCopy } from '../game/rules';
import { formatDateTime, fromInputs, toDateInput, toTimeInput } from '../lib/format';
import { now } from '../lib/time';
import { uid } from '../store/seed';
import type { Draft } from './AddDeadline';

/** 마감 선물하기 (목업): 공유 링크 → 친구 화면 미리보기 → 친구가 가짜 마감을 정해 보냄 */
export default function Gift() {
  const loc = useLocation();
  const nav = useNavigate();
  const { state, dispatch, toast } = useStore();
  const copy = levelCopy(state.user.level);
  const data = loc.state as { draft?: Draft; realDue?: number } | null;
  const [view, setView] = useState<'share' | 'friend'>('share');
  const [friend, setFriend] = useState(copy.friendWho === '보호자' ? '엄마' : '하늘');
  const code = useMemo(() => uid().slice(0, 6), []);
  const suggested = useMemo(() => (data?.realDue ? computeFakeDue(data.realDue, 'normal', now()).fakeDue : 0), [data?.realDue]);
  const [date, setDate] = useState(suggested ? toDateInput(suggested) : '');
  const [time, setTime] = useState(suggested ? toTimeInput(suggested) : '21:00');
  const [err, setErr] = useState('');

  if (!data?.draft || !data.realDue) return <Navigate to="/add" replace />;
  const { draft, realDue } = data;
  const link = `https://duet.app/g/${code}`;

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(link); toast('링크를 복사했어요 (목업)'); } catch { toast('복사할 수 없는 환경이에요'); }
  };

  const send = () => {
    const fakeDue = fromInputs(date, time);
    if (!date || !Number.isFinite(fakeDue)) return setErr('가짜 마감 날짜와 시각을 골라 주세요');
    if (fakeDue <= now()) return setErr('가짜 마감은 지금보다 뒤로 정해 주세요');
    if (fakeDue >= realDue) return setErr('가짜 마감은 진짜 마감보다 앞으로 정해 주세요');
    const name = friend.trim() || copy.friendWho;
    dispatch({
      type: 'addDeadline', d: {
        id: uid(), title: draft.title.trim(), tagId: draft.tagId,
        steps: draft.steps.filter((s) => s.title.trim()).map((s) => ({ ...s, title: s.title.trim(), donePomos: 0, done: false })),
        realDue, fakeDue, strength: 'friend', friendName: name, createdAt: now(), peeked: false, status: 'active',
      },
    });
    dispatch({ type: 'friendGift' });
    nav('/');
    toast(`${name}님이 가짜 마감을 정해 보냈어요`);
  };

  if (view === 'share') {
    return (
      <div className="pb-10">
        <Header back title="마감 선물받기" />
        <div className="px-5 mt-3 text-gray">{copy.friendWho}에게 '{draft.title}'의 가짜 마감을 맡겨요. 내 마감의 비밀을 {copy.friendWho}가 쥐게 돼요.</div>
        <Card className="mx-5 mt-6 p-5">
          <label htmlFor="friend-name" className="text-[13px] font-bold">누구에게 맡길까요?</label>
          <input id="friend-name" className="field mt-2" value={friend} onChange={(e) => setFriend(e.target.value)} maxLength={10} />
          <div className="mt-5 text-[13px] font-bold">공유 링크</div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 field flex items-center gap-2 text-gray bg-soft"><IconLink size={16} stroke={S} /><span className="truncate">{link}</span></div>
            <button aria-label="링크 복사" onClick={copyLink} className="w-12 h-12 shrink-0 rounded-full border border-ink grid place-items-center"><IconCopy size={18} stroke={S} /></button>
          </div>
          <p className="text-[12px] text-gray mt-2">프로토타입이라 실제로 보내지지는 않아요.</p>
        </Card>
        <div className="px-5 mt-6 space-y-2">
          <Primary className="w-full" onClick={() => setView('friend')}>{copy.friendWho} 화면 미리보기</Primary>
          <Secondary className="w-full" onClick={() => nav('/add', { state: { draft } })}>직접 정할래요</Secondary>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <Header back={false} />
      <div className="px-5 mt-4">
        <div className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-ink text-white text-[12px] font-bold">{friend || copy.friendWho}님의 화면 · 미리보기</div>
        <h1 className="text-[26px] font-bold leading-tight tracking-tight mt-4">{state.user.name}님이<br />마감을 부탁했어요</h1>
      </div>
      <Card tint="sky" className="mx-5 mt-5 p-5">
        <div className="flex items-center gap-3">
          <IconBadge tint="butter"><IconSend size={22} stroke={S} /></IconBadge>
          <div>
            <div className="text-[12px] font-bold text-sky-deep">할 일</div>
            <div className="font-bold text-[18px]">{draft.title}</div>
          </div>
        </div>
        <div className="mt-4 text-[13px] font-bold">진짜 마감</div>
        <div className="mt-1 flex items-center gap-2">
          <span className="num text-[22px] blur-[6px] select-none" aria-hidden>●●월 ●●일 ●●:●●</span>
        </div>
        <p className="text-[12px] text-gray">실제 {copy.friendWho} 화면에서는 보여요. 미리보기에서는 가려 둘게요.</p>
      </Card>
      <section className="px-5 mt-6">
        <h2 className="text-[18px] font-bold">가짜 마감 정하기</h2>
        <p className="text-[13px] text-gray">진짜 마감보다 앞이면 언제든 좋아요. 추천 시각을 미리 넣어 뒀어요.</p>
        <div className="grid grid-cols-[1.4fr_1fr] gap-2 mt-3">
          <input id="gift-date" type="date" aria-label="가짜 마감 날짜" className="field" value={date} onChange={(e) => { setDate(e.target.value); setErr(''); }} />
          <input id="gift-time" type="time" aria-label="가짜 마감 시각" className="field" value={time} onChange={(e) => { setTime(e.target.value); setErr(''); }} />
        </div>
        {date && <p className="text-[13px] mt-2">보낼 가짜 마감: <b>{formatDateTime(fromInputs(date, time))}</b></p>}
        {err && <p className="text-[13px] text-gray mt-1.5">· {err}</p>}
        <Primary className="w-full mt-6" onClick={send}><IconSend size={18} stroke={S} />가짜 마감 보내기</Primary>
        <Secondary className="w-full mt-2" onClick={() => setView('share')}>미리보기 닫기</Secondary>
      </section>
    </div>
  );
}
