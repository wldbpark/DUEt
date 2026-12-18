import { FALLBACK_RATIO, STRENGTH_HOURS, STRENGTH_LABEL } from './rules';
import { HOUR } from '../lib/time';
import { formatDuration } from '../lib/format';
import type { Strength } from '../store/types';

export type Rng = () => number;

export interface FakeResult {
  fakeDue: number;
  /** 실제로 적용된 강도. 70% 지점으로 조정됐으면 'fallback' */
  applied: Strength | 'fallback';
  adjusted: boolean;
  notice?: string;
}

const ORDER: Strength[] = ['strong', 'normal', 'soft'];

/** 가짜 마감 계산은 여기 한 곳에서만 한다. rng를 주입해 테스트에서 고정한다. */
export function computeFakeDue(realDue: number, strength: Strength, now: number, rng: Rng = Math.random): FakeResult {
  const start = ORDER.indexOf(strength);
  for (let i = start; i < ORDER.length; i++) {
    const s = ORDER[i];
    const { min, max } = STRENGTH_HOURS[s];
    const options: number[] = [];
    for (let h = min; h <= max; h++) if (realDue - h * HOUR > now) options.push(h);
    if (options.length) {
      const h = options[Math.min(options.length - 1, Math.floor(rng() * options.length))];
      const adjusted = i !== start;
      return {
        fakeDue: realDue - h * HOUR,
        applied: s,
        adjusted,
        notice: adjusted ? `남은 시간이 짧아서 강도를 '${STRENGTH_LABEL[s]}'로 낮췄어요` : undefined,
      };
    }
  }
  const remain = Math.max(0, realDue - now);
  const fakeDue = Math.round(now + remain * FALLBACK_RATIO);
  return {
    fakeDue,
    applied: 'fallback',
    adjusted: true,
    notice: `남은 시간이 짧아서 ${formatDuration(realDue - fakeDue)} 앞으로 정했어요`,
  };
}
