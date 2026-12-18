import { useState } from 'react';
import { IconBook2, IconCircles, IconClock, IconEye, IconGift, IconPlayerPlay, IconSend } from '@tabler/icons-react';
import { useNow, useStore } from '../store/state';
import { BottomSheet, Card, Header, IconBadge, S } from '../components/ui';
import { EclipseRing } from '../components/EclipseRing';
import { BADGES, RING_LABEL, ringGrade } from '../game/rules';
import { effectName } from '../game/unlock';
import { formatDate, formatDuration } from '../lib/format';
import { HOUR, monthKey } from '../lib/time';
import type { Deadline } from '../store/types';

const ICONS: Record<string, typeof IconGift> = { gift: IconGift, 'player-play': IconPlayerPlay, clock: IconClock, eye: IconEye, send: IconSend, 'book-2': IconBook2, circles: IconCircles };

function monthStats(list: Deadline[], key: string) {
  const finished = list.filter((d) => {
    const at = d.status === 'archived' ? d.realDue : d.doneAt;
    return at && monthKey(at) === key && d.status !== 'active';
  });
  const success = finished.filter((d) => d.status === 'revealed').length;
  const starts = list.filter((d) => d.firstStartAt && monthKey(d.firstStartAt) === key);
  return {
    gift: finished.reduce((a, d) => a + (d.giftMs ?? 0), 0),
    rate: finished.length ? success / finished.length : 0,
    firstStart: starts.length ? starts.reduce((a, d) => a + (d.firstStartAt! - d.createdAt), 0) / starts.length : 0,
    count: finished.length,
  };
}

export default function Records() {
  const { state } = useStore();
  const t = useNow(5000);
  const [open, setOpen] = useState<Deadline | null>(null);
  const all = Object.values(state.deadlines);
  const prev = new Date(t); prev.setDate(1); prev.setMonth(prev.getMonth() - 1);
  const cur = monthStats(all, monthKey(t));
  const last = monthStats(all, monthKey(prev.getTime()));
  const album = all.filter((d) => (d.status === 'revealed' || d.status === 'lateDone') && d.revealSeen).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));

  const rows = [
    { label: '선물받은 시간', a: cur.gift, b: last.gift, fmt: (v: number) => (v ? formatDuration(v) : '0시간'), better: 'more' },
    { label: '가짜 마감 성공률', a: cur.rate, b: last.rate, fmt: (v: number) => `${Math.round(v * 100)}%`, better: 'more' },
    { label: '첫 시작까지 평균', a: cur.firstStart, b: last.firstStart, fmt: (v: number) => (v ? formatDuration(v) : '기록 없음'), better: 'less' },
  ];

  return (
    <div className="pb-10">
      <Header title="기록" />
      <section className="px-5 mt-5">
        <h2 className="text-[18px] font-bold">지난달의 나와 비교</h2>
        <p className="text-[13px] text-gray">다른 사람이 아니라, 지난달의 나와만 비교해요.</p>
        <div className="mt-4 space-y-5">
          {rows.map((r) => {
            const max = Math.max(r.a, r.b, r.label.includes('성공') ? 1 : HOUR);
            const improved = r.better === 'more' ? r.a > r.b : r.a > 0 && r.a < r.b;
            return (
              <div key={r.label}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-[15px]">{r.label}</span>
                  {improved && <span className="text-[12px] font-bold text-sky-deep">지난달보다 좋아졌어요</span>}
                </div>
                {[{ k: '이번 달', v: r.a, c: 'var(--sky)' }, { k: '지난달', v: r.b, c: 'var(--line)' }].map((x) => (
                  <div key={x.k} className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-2 mt-1.5">
                    <span className="text-[12px] text-gray">{x.k}</span>
                    <div className="h-3 rounded-full bg-soft overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(2, (x.v / max) * 100)}%`, background: x.c }} /></div>
                    <span className="num text-[15px] w-[76px] text-right">{r.fmt(x.v)}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 mt-8">
        <h2 className="text-[18px] font-bold">일식 앨범</h2>
        {album.length === 0 ? (
          <p className="text-gray text-[14px] mt-2">아직 끝낸 마감이 없어요. 첫 일식을 기다릴게요.</p>
        ) : (
          <ul className="grid grid-cols-4 gap-x-2 gap-y-4 mt-3">
            {album.map((d) => (
              <li key={d.id}>
                <button onClick={() => setOpen(d)} className="w-full flex flex-col items-center" aria-label={`${d.title}, ${RING_LABEL[ringGrade(d)]}`}>
                  <EclipseRing grade={ringGrade(d)} size={64} />
                  <span className="text-[11px] text-gray mt-1">{d.doneAt ? formatDate(d.doneAt) : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="px-5 mt-8">
        <h2 className="text-[18px] font-bold">배지</h2>
        <ul className="mt-2 border-t border-ink">
          {BADGES.map((b) => {
            const on = state.badges.includes(b.id);
            const Icon = ICONS[b.icon] ?? IconGift;
            return (
              <li key={b.id} className="border-b border-line min-h-[64px] flex items-center gap-3 py-2">
                <IconBadge tint={on ? 'butter' : 'gray'}><Icon size={22} stroke={S} className={on ? '' : 'text-gray'} /></IconBadge>
                <div className="flex-1">
                  <div className={`font-bold ${on ? '' : 'text-gray'}`}>{b.name}</div>
                  <div className="text-[13px] text-gray">{b.desc}</div>
                </div>
                <span className="text-[12px] text-gray">{on ? '얻었어요' : '아직'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <BottomSheet open={!!open} onClose={() => setOpen(null)} title={open?.title}>
        {open && (
          <div>
            <div className="flex items-center gap-4">
              <EclipseRing grade={ringGrade(open)} size={96} />
              <div>
                <div className="text-[12px] font-bold text-sky-deep">선물받은 시간</div>
                <div className="num text-[36px] leading-tight">{open.giftMs ? formatDuration(open.giftMs) : '0분'}</div>
                <div className="text-[13px] text-gray">{RING_LABEL[ringGrade(open)]}{open.revealEffect ? ` · ${effectName(open.revealEffect)}` : ''}</div>
              </div>
            </div>
            <Card tint="sky" className="p-4 mt-5">
              <div className="text-[12px] font-bold text-sky-deep">한 줄 회고</div>
              <div className="mt-1">{open.note || '남긴 회고가 없어요'}</div>
            </Card>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
