import { computeFakeDue } from '../game/fake';
import { DEFAULT_EFFECTS } from '../game/unlock';
import { DAY, HOUR, dayKey } from '../lib/time';
import type { AppState, Deadline, Tag } from './types';

export const TAG_COLORS = ['#7DBBF5', '#F9DD7A', '#9ED9C3', '#C7B8F0', '#F2B8A2', '#B9BDC6'];
export const BUILTIN_TAGS: Tag[] = [
  { id: 'hw', name: '과제', color: '#7DBBF5', builtIn: true },
  { id: 'exam', name: '시험공부', color: '#F9DD7A', builtIn: true },
  { id: 'self', name: '자기계발', color: '#C7B8F0', builtIn: true },
  { id: 'life', name: '생활', color: '#9ED9C3', builtIn: true },
];

export const uid = () => Math.random().toString(36).slice(2, 10);

export function initialState(): AppState {
  return {
    onboarded: false,
    user: { name: '', level: 'university', defaultStrength: 'normal' },
    tags: BUILTIN_TAGS,
    deadlines: {},
    unlockedEffects: [...DEFAULT_EFFECTS],
    badges: [],
    restCards: 1, startStreak: 0, noPeekStreak: 0,
    stats: { continueCount: 0, friendGifts: 0, peekCount: 0 },
    demo: { speed: 1 },
  };
}

const at2359 = (t: number) => { const d = new Date(t); d.setHours(23, 59, 0, 0); return d.getTime(); };
const steps = (titles: string[], done = 0) =>
  titles.map((title, i) => ({ id: uid(), title, pomos: 1, donePomos: i < done ? 1 : 0, done: i < done }));

export function sampleDeadlines(now: number): Deadline[] {
  const r1 = at2359(now + 5 * DAY);
  const r2 = at2359(now + 4 * DAY);
  const r3 = at2359(now + 2 * DAY);
  const active: Deadline[] = [
    {
      id: uid(), title: '교육공학 레포트', tagId: 'hw', steps: steps(['참고 자료 찾기', '개요 쓰기', '본문과 결론 쓰기'], 1),
      realDue: r1, fakeDue: computeFakeDue(r1, 'normal', now).fakeDue, strength: 'normal',
      createdAt: now - DAY, firstStartAt: now - 20 * HOUR, peeked: false, status: 'active',
    },
    {
      id: uid(), title: '토익 RC 1회분', tagId: 'exam', steps: steps(['Part 5·6 풀기', 'Part 7 풀고 오답 정리']),
      realDue: r2, fakeDue: computeFakeDue(r2, 'soft', now).fakeDue, strength: 'soft',
      createdAt: now - 3 * HOUR, peeked: false, status: 'active',
    },
    {
      id: uid(), title: '방 정리', tagId: 'life', steps: steps(['책상과 옷장 정리']),
      realDue: r3, fakeDue: r3 - 30 * HOUR, strength: 'friend', friendName: '하늘',
      createdAt: now - 2 * HOUR, peeked: false, status: 'active',
    },
  ];
  // 지난달 기록: 선물받은 시간 9시간, 가짜 마감 성공률 33% (3개 중 1개)
  const m = new Date(now); m.setDate(1); m.setHours(0, 0, 0, 0);
  const lm = m.getTime() - 25 * DAY;
  const past: Deadline[] = [
    {
      id: uid(), title: '중간 발표 자료', tagId: 'hw', steps: steps(['자료 모으기', '슬라이드 만들기'], 2),
      createdAt: lm, firstStartAt: lm + 20 * HOUR, realDue: lm + 6 * DAY, fakeDue: lm + 6 * DAY - 24 * HOUR,
      strength: 'soft', peeked: false, status: 'revealed', doneAt: lm + 6 * DAY - 9 * HOUR, giftMs: 9 * HOUR,
      revealEffect: 'curtain', note: '단계를 잘게 나눈 게 시작을 도왔어요', revealSeen: true,
    },
    {
      id: uid(), title: '독서 감상문', tagId: 'hw', steps: steps(['책 마저 읽기', '감상문 쓰기'], 2),
      createdAt: lm + 8 * DAY, firstStartAt: lm + 9 * DAY + 6 * HOUR, realDue: lm + 14 * DAY, fakeDue: lm + 12 * DAY,
      strength: 'normal', peeked: true, status: 'lateDone', doneAt: lm + 13 * DAY + 20 * HOUR, giftMs: 0, revealSeen: true, missedSeen: true,
    },
    {
      id: uid(), title: '운동 루틴 짜기', tagId: 'self', steps: steps(['루틴 찾아보기']),
      createdAt: lm + 15 * DAY, firstStartAt: lm + 16 * DAY + 4 * HOUR, realDue: lm + 20 * DAY, fakeDue: lm + 19 * DAY,
      strength: 'soft', peeked: false, status: 'archived', missedSeen: true,
    },
  ];
  return [...active, ...past];
}

export function sampleState(base: AppState, now: number): AppState {
  const deadlines: Record<string, Deadline> = {};
  for (const d of sampleDeadlines(now)) deadlines[d.id] = d;
  return {
    ...base,
    tags: base.tags.length ? base.tags : BUILTIN_TAGS,
    deadlines,
    unlockedEffects: Array.from(new Set([...base.unlockedEffects, 'fog', 'curtain', 'envelope'])),
    startStreak: Math.max(base.startStreak, 3),
    lastStartDay: dayKey(now - DAY),
    restCards: Math.max(base.restCards, 1),
  };
}
