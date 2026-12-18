import { DAY, HOUR, daysBetween } from '../lib/time';
import type { AppState, Deadline, SchoolLevel, Strength } from '../store/types';

/** 블라인드 강도: 가짜 마감 = 진짜 마감에서 몇 시간 앞 */
export const STRENGTH_HOURS: Record<Strength, { min: number; max: number }> = {
  soft: { min: 24, max: 24 },
  normal: { min: 48, max: 72 },
  strong: { min: 96, max: 96 },
};
export const STRENGTH_LABEL: Record<Strength, string> = { soft: '약하게', normal: '보통', strong: '강하게' };
export const STRENGTH_DESC: Record<Strength, string> = {
  soft: '진짜보다 1일 앞',
  normal: '2~3일 앞 중 랜덤',
  strong: '4일 앞',
};
/** 가짜 마감이 지금보다 이르면 남은 시간의 이 비율 지점으로 */
export const FALLBACK_RATIO = 0.7;

export const BIG_GIFT_MS = 48 * HOUR;
export const POMO_MS = 25 * 60_000;
export const BREAK_MS = 5 * 60_000;
export const START_MS = 5 * 60_000;
export const PEEK_SHOW_MS = 3000; // 실제 시간
export const MAX_REST_CARDS = 2;
export const MAX_STEPS = 5;

/** 선물받은 시간: 가짜 마감 안에 끝낸 경우만 */
export function giftMs(doneAt: number, fakeDue: number, realDue: number): number {
  if (doneAt > fakeDue) return 0;
  return Math.max(0, realDue - doneAt);
}

export type RingGrade = 'thickGold' | 'gold' | 'thinSky' | 'gray' | 'none';
export function ringGrade(d: Pick<Deadline, 'status' | 'peeked' | 'giftMs'>): RingGrade {
  if (d.status !== 'revealed' && d.status !== 'lateDone') return 'none';
  if (d.peeked) return 'gray';
  if (d.status === 'lateDone') return 'thinSky';
  return (d.giftMs ?? 0) >= BIG_GIFT_MS ? 'thickGold' : 'gold';
}
export const RING_LABEL: Record<RingGrade, string> = {
  thickGold: '굵은 금빛 고리', gold: '금빛 고리', thinSky: '얇은 하늘색 고리', gray: '회색 고리', none: '',
};

export function progress(d: Pick<Deadline, 'steps'>) {
  if (!d.steps.length) return 0;
  return d.steps.filter((s) => s.done).length / d.steps.length;
}

/** 연속 시작 일수 갱신 (쉼표 카드 자동 사용) */
export function applyStart(
  s: Pick<AppState, 'startStreak' | 'lastStartDay' | 'restCards'>,
  today: string,
): { startStreak: number; lastStartDay: string; restCards: number; usedRest: number } {
  if (!s.lastStartDay) return { startStreak: 1, lastStartDay: today, restCards: s.restCards, usedRest: 0 };
  const gap = daysBetween(s.lastStartDay, today);
  if (gap <= 0) return { startStreak: Math.max(1, s.startStreak), lastStartDay: s.lastStartDay, restCards: s.restCards, usedRest: 0 };
  if (gap === 1) return { startStreak: s.startStreak + 1, lastStartDay: today, restCards: s.restCards, usedRest: 0 };
  const missed = gap - 1;
  if (missed <= s.restCards) {
    return { startStreak: s.startStreak + 1, lastStartDay: today, restCards: s.restCards - missed, usedRest: missed };
  }
  return { startStreak: 1, lastStartDay: today, restCards: s.restCards, usedRest: 0 };
}

/** 매주 월요일 쉼표 카드 1장 (최대 2장) */
export function grantWeeklyRest(restCards: number, restWeek: string | undefined, thisWeek: string) {
  if (restWeek === thisWeek) return { restCards, restWeek };
  return { restCards: Math.min(MAX_REST_CARDS, restCards + 1), restWeek: thisWeek };
}

export interface BadgeDef { id: string; name: string; desc: string; icon: string; test: (s: AppState) => boolean }
const totalGift = (s: AppState) => Object.values(s.deadlines).reduce((a, d) => a + (d.giftMs ?? 0), 0);
export const BADGES: BadgeDef[] = [
  { id: 'firstReveal', name: '첫 공개', desc: '처음 열어 본 진짜 마감', icon: 'gift', test: (s) => Object.values(s.deadlines).some((d) => d.status === 'revealed') },
  { id: 'liftoff', name: '5분 이륙', desc: '5분 시작이 집중으로', icon: 'player-play', test: (s) => s.stats.continueCount >= 5 },
  { id: 'timeRich', name: '시간 부자', desc: '선물받은 시간 3일 돌파', icon: 'clock', test: (s) => totalGift(s) >= 72 * HOUR },
  { id: 'patience', name: '참을성 만렙', desc: '궁금해도 참은 다섯 번', icon: 'eye', test: (s) => s.noPeekStreak >= 5 },
  { id: 'courier', name: '마감 배달부', desc: '친구의 시작을 도운 사람', icon: 'send', test: (s) => s.stats.friendGifts >= 3 },
  { id: 'collector', name: '도감 수집가', desc: '다섯 가지 공개 장면 수집', icon: 'book-2', test: (s) => s.unlockedEffects.length >= 5 },
  { id: 'streak7', name: '7일 연속 시작', desc: '일주일 연속 시작', icon: 'circles', test: (s) => s.startStreak >= 7 },
];
export function newBadges(s: AppState): string[] {
  return BADGES.filter((b) => !s.badges.includes(b.id) && b.test(s)).map((b) => b.id);
}

/** 학교급 모드 문구 */
export const LEVEL_LABEL: Record<SchoolLevel, string> = { elementary: '초등', secondary: '중·고등', university: '대학', adult: '성인' };
export function levelCopy(level: SchoolLevel) {
  switch (level) {
    case 'elementary': return { blind: '숙제 블라인드', task: '숙제', friend: '보호자에게 마감 맡기기', friendWho: '보호자', defaultStrength: 'soft' as Strength };
    case 'secondary': return { blind: '수행평가 블라인드', task: '수행평가', friend: '친구에게 맡기기', friendWho: '친구', defaultStrength: 'normal' as Strength };
    default: return { blind: '마감 블라인드', task: '할 일', friend: '친구에게 맡기기', friendWho: '친구', defaultStrength: 'normal' as Strength };
  }
}

export const DAY_MS = DAY;
