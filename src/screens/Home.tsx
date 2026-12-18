import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconPlus } from '@tabler/icons-react';
import { useNow, useStore } from '../store/state';
import { Card, Header, Primary, TagPill } from '../components/ui';
import { BlindTrack } from '../components/BlindTrack';
import { formatDuration } from '../lib/format';
import { monthKey } from '../lib/time';
import { levelCopy } from '../game/rules';
import type { Deadline } from '../store/types';

export default function Home() {
  const { state } = useStore();
  const t = useNow();
  const nav = useNavigate();
  const [showArchive, setShowArchive] = useState(false);
  const all = Object.values(state.deadlines);
  const list = all
    .filter((d) => d.status === 'active' || ((d.status === 'revealed' || d.status === 'lateDone') && !d.revealSeen))
    .sort((a, b) => a.fakeDue - b.fakeDue);
  const archived = all.filter((d) => d.status === 'archived').sort((a, b) => b.realDue - a.realDue);
  const thisMonth = monthKey(t);
  const gift = all.filter((d) => d.doneAt && monthKey(d.doneAt) === thisMonth).reduce((a, d) => a + (d.giftMs ?? 0), 0);
  const copy = levelCopy(state.user.level);

  return (
    <div className="pb-40">
      <Header />
      <section className="px-5 mt-5">
        <p className="text-gray text-[15px]">{state.user.name}님의 {copy.blind}</p>
        <div className="mt-3 grid grid-cols-[1.4fr_1fr_1fr] gap-2">
          <Card tint="butter" className="p-4">
            <div className="text-[12px] font-bold">이번 달 선물받은 시간</div>
            <div className="num text-[24px] leading-tight mt-1.5">{gift ? formatDuration(gift) : '0시간'}</div>
          </Card>
          <Card className="p-4">
            <div className="text-[12px] font-bold">쉼표 카드</div>
            <div className="num text-[30px] leading-tight mt-1">{state.restCards}<span className="text-[14px] text-gray ml-0.5">장</span></div>
          </Card>
          <Card className="p-4">
            <div className="text-[12px] font-bold">연속 시작</div>
            <div className="num text-[30px] leading-tight mt-1">{state.startStreak}<span className="text-[14px] text-gray ml-0.5">일</span></div>
          </Card>
        </div>
      </section>

      <section className="px-5 mt-6">
        <h2 className="text-[18px] font-bold mb-3">진행 중인 마감</h2>
        {list.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="relative h-24 w-40 mx-auto">
              <span className="absolute left-2 top-7 w-10 h-10 rounded-full bg-butter" />
              <span className="absolute left-[60%] top-0 bottom-0 border-l-[1.5px] border-dashed border-ink" />
              <span className="absolute right-0 top-5 w-14 h-14 rounded-full bg-hidden border-[1.5px] border-dashed border-hidden-line grid place-items-center text-gray font-bold">?</span>
            </div>
            <p className="font-bold text-[18px] mt-4">첫 마감을 추가해 볼까요?</p>
            <p className="text-gray text-[14px] mt-1">진짜 마감은 물음표 속에 숨겨 둘게요.</p>
            <button onClick={() => nav('/add')} aria-label="마감 추가하기" className="mt-5 w-16 h-16 rounded-full bg-ink text-white inline-grid place-items-center">
              <IconPlus size={30} stroke={2} />
            </button>
          </Card>
        ) : (
          <ul className="space-y-3">
            {list.map((d) => <DeadlineCard key={d.id} d={d} now={t} />)}
          </ul>
        )}
      </section>

      {archived.length > 0 && (
        <section className="px-5 mt-6">
          <button className="text-[13px] text-gray min-h-[44px]" onClick={() => setShowArchive(!showArchive)} aria-expanded={showArchive}>
            보관함 {archived.length} {showArchive ? '접기' : '보기'}
          </button>
          {showArchive && (
            <ul className="border-t border-ink">
              {archived.map((d) => (
                <li key={d.id} className="border-b border-line min-h-[56px] flex items-center justify-between gap-3 py-2">
                  <span className="text-gray">{d.title}</span>
                  <span className="text-[12px] text-gray shrink-0">조용히 보관했어요</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {list.length === 0 && Object.keys(state.deadlines).length === 0 && (
        <div className="px-5 mt-6"><Primary className="w-full" onClick={() => nav('/add')}>마감 추가하기</Primary></div>
      )}
    </div>
  );
}

function DeadlineCard({ d, now }: { d: Deadline; now: number }) {
  const nav = useNavigate();
  const { state } = useStore();
  const tag = state.tags.find((x) => x.id === d.tagId);
  const doneSteps = d.steps.filter((s) => s.done).length;
  const missed = d.status === 'active' && now > d.fakeDue;
  const pendingReveal = d.status === 'revealed' || d.status === 'lateDone';

  let status: React.ReactNode;
  if (pendingReveal) status = <span className="font-bold">공개 이벤트가 기다려요</span>;
  else if (missed && !d.missedSeen) status = <span>가짜 마감이 지났어요 · 눌러서 확인해요</span>;
  else if (missed) status = <span>진짜 마감까지 <b className="num font-normal text-[15px] text-ink">{formatDuration(d.realDue - now)}</b></span>;
  else status = <span>가짜 마감까지 <b className="num font-normal text-[15px] text-ink">{formatDuration(d.fakeDue - now)}</b> · 진짜 마감 ??</span>;

  return (
    <li>
      <button onClick={() => nav(pendingReveal ? `/reveal/${d.id}` : `/d/${d.id}`)} className="w-full text-left">
        <Card className={`p-4 ${pendingReveal ? '!bg-sky-tint !border-transparent' : ''}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-bold text-[17px] leading-snug">{d.title}</div>
              <div className="text-[13px] text-gray mt-0.5">{status}</div>
            </div>
            <TagPill tag={tag} small />
          </div>
          <div className="mt-2"><BlindTrack d={d} now={now} compact /></div>
          <div className="flex justify-between text-[12px] text-gray -mt-1">
            <span>단계 {doneSteps}/{d.steps.length}</span>
            <span>{d.peeked ? '몰래 봄' : d.friendName ? `${d.friendName}님이 정한 가짜 마감` : ''}</span>
          </div>
        </Card>
      </button>
    </li>
  );
}
