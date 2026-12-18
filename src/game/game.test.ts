import { describe, expect, it } from 'vitest';
import { computeFakeDue } from './fake';
import { applyStart, giftMs, grantWeeklyRest, ringGrade, progress } from './rules';
import { pickRevealEffect, unlockRandom } from './unlock';
import { formatDuration } from '../lib/format';
import { DAY, HOUR } from '../lib/time';

const NOW = new Date(2026, 11, 18, 12, 0).getTime();

describe('computeFakeDue', () => {
  it('약하게: 24시간 앞', () => {
    const r = computeFakeDue(NOW + 5 * DAY, 'soft', NOW);
    expect(r.fakeDue).toBe(NOW + 4 * DAY);
    expect(r.adjusted).toBe(false);
  });
  it('강하게: 96시간 앞', () => {
    expect(computeFakeDue(NOW + 6 * DAY, 'strong', NOW).fakeDue).toBe(NOW + 2 * DAY);
  });
  it('보통: 48~72시간 앞, 1시간 단위 랜덤', () => {
    const real = NOW + 10 * DAY;
    expect(computeFakeDue(real, 'normal', NOW, () => 0).fakeDue).toBe(real - 48 * HOUR);
    expect(computeFakeDue(real, 'normal', NOW, () => 0.9999).fakeDue).toBe(real - 72 * HOUR);
    expect(computeFakeDue(real, 'normal', NOW, () => 0.5).fakeDue).toBe(real - 60 * HOUR);
    for (let i = 0; i < 200; i++) {
      const off = (real - computeFakeDue(real, 'normal', NOW).fakeDue) / HOUR;
      expect(Number.isInteger(off)).toBe(true);
      expect(off).toBeGreaterThanOrEqual(48);
      expect(off).toBeLessThanOrEqual(72);
    }
  });
  it('남은 시간이 짧으면 강도를 낮춘다', () => {
    const r = computeFakeDue(NOW + 50 * HOUR, 'strong', NOW, () => 0);
    expect(r.adjusted).toBe(true);
    expect(r.applied).toBe('normal');
    expect(r.fakeDue).toBe(NOW + 2 * HOUR); // 48~49시간 앞만 가능
  });
  it('그래도 이르면 남은 시간의 70% 지점', () => {
    const r = computeFakeDue(NOW + 10 * HOUR, 'normal', NOW);
    expect(r.applied).toBe('fallback');
    expect(r.fakeDue).toBe(NOW + 7 * HOUR);
    expect(r.notice).toContain('3시간 앞');
  });
  it('가짜 마감은 항상 지금 이후, 진짜 마감 이전', () => {
    for (const h of [1, 5, 30, 60, 100, 200]) {
      for (const s of ['soft', 'normal', 'strong'] as const) {
        const r = computeFakeDue(NOW + h * HOUR, s, NOW);
        expect(r.fakeDue).toBeGreaterThan(NOW);
        expect(r.fakeDue).toBeLessThan(NOW + h * HOUR);
      }
    }
  });
});

describe('rules', () => {
  it('선물받은 시간은 가짜 마감 안에 끝낸 경우만', () => {
    expect(giftMs(NOW, NOW + DAY, NOW + 3 * DAY + 2 * HOUR)).toBe(3 * DAY + 2 * HOUR);
    expect(giftMs(NOW + 2 * DAY, NOW + DAY, NOW + 3 * DAY)).toBe(0);
  });
  it('고리 등급', () => {
    expect(ringGrade({ status: 'revealed', peeked: false, giftMs: 50 * HOUR })).toBe('thickGold');
    expect(ringGrade({ status: 'revealed', peeked: false, giftMs: 10 * HOUR })).toBe('gold');
    expect(ringGrade({ status: 'lateDone', peeked: false, giftMs: 0 })).toBe('thinSky');
    expect(ringGrade({ status: 'revealed', peeked: true, giftMs: 50 * HOUR })).toBe('gray');
  });
  it('진행도', () => {
    expect(progress({ steps: [{ done: true }, { done: false }] as any })).toBe(0.5);
  });
  it('연속 시작과 쉼표 카드', () => {
    expect(applyStart({ startStreak: 3, lastStartDay: '2026-12-17', restCards: 0 }, '2026-12-18').startStreak).toBe(4);
    expect(applyStart({ startStreak: 3, lastStartDay: '2026-12-18', restCards: 0 }, '2026-12-18').startStreak).toBe(3);
    const r = applyStart({ startStreak: 3, lastStartDay: '2026-12-16', restCards: 1 }, '2026-12-18');
    expect(r).toMatchObject({ startStreak: 4, restCards: 0, usedRest: 1 });
    expect(applyStart({ startStreak: 3, lastStartDay: '2026-12-14', restCards: 2 }, '2026-12-18').startStreak).toBe(1);
  });
  it('주간 쉼표 카드는 최대 2장', () => {
    expect(grantWeeklyRest(2, 'a', 'b').restCards).toBe(2);
    expect(grantWeeklyRest(0, 'a', 'b').restCards).toBe(1);
    expect(grantWeeklyRest(0, 'b', 'b').restCards).toBe(0);
  });
});

describe('unlock', () => {
  it('유성우는 선물 48시간 이상일 때만', () => {
    expect(pickRevealEffect(['meteor'], HOUR, () => 0)).toBe('fog');
    expect(pickRevealEffect(['meteor'], 50 * HOUR, () => 0)).toBe('meteor');
    const all = ['fog', 'curtain', 'envelope', 'safe', 'moon', 'scratch', 'puzzle'];
    expect(unlockRandom(all, HOUR)).toBeUndefined();
    expect(unlockRandom(all, 50 * HOUR)).toBe('meteor');
  });
});

describe('format', () => {
  it('3일 2시간', () => {
    expect(formatDuration(3 * DAY + 2 * HOUR + 5 * 60_000)).toBe('3일 2시간');
    expect(formatDuration(5 * HOUR + 12 * 60_000)).toBe('5시간 12분');
    expect(formatDuration(12 * 60_000)).toBe('12분');
  });
});
