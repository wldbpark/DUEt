import { BIG_GIFT_MS } from './rules';
import type { Rng } from './fake';

export interface EffectDef { id: string; name: string; desc: string; rare?: boolean }
export const EFFECTS: EffectDef[] = [
  { id: 'fog', name: '안개 걷기', desc: '흐린 원이 아래에서 위로 맑아져요' },
  { id: 'curtain', name: '커튼 열기', desc: '두 장의 커튼이 좌우로 열려요' },
  { id: 'envelope', name: '봉투 뜯기', desc: '봉투가 열리며 카드가 올라와요' },
  { id: 'safe', name: '금고 열기', desc: '다이얼이 돌고 문이 열려요' },
  { id: 'moon', name: '구름 사이 달', desc: '구름이 흩어지며 원이 드러나요' },
  { id: 'scratch', name: '스크래치 복권', desc: '손가락으로 긁어서 벗겨요' },
  { id: 'puzzle', name: '퍼즐 맞추기', desc: '네 조각이 모여 원이 완성돼요' },
  { id: 'meteor', name: '유성우', desc: '별똥별이 떨어지며 원을 밝혀요', rare: true },
];
export const DEFAULT_EFFECTS = ['fog', 'curtain'];
export const effectName = (id?: string) => EFFECTS.find((e) => e.id === id)?.name ?? '';

/** 이번 공개에 쓸 연출: 해금된 것 중 랜덤. 유성우는 선물 48시간 이상일 때만 */
export function pickRevealEffect(unlocked: string[], gift: number, rng: Rng = Math.random): string {
  const pool = unlocked.filter((id) => id !== 'meteor' || gift >= BIG_GIFT_MS);
  const list = pool.length ? pool : DEFAULT_EFFECTS;
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

/** 공개 성공 시 새 연출 1개 랜덤 해금. 유성우는 선물 48시간 이상일 때만 후보 */
export function unlockRandom(unlocked: string[], gift: number, rng: Rng = Math.random): string | undefined {
  const locked = EFFECTS.map((e) => e.id).filter((id) => !unlocked.includes(id) && (id !== 'meteor' || gift >= BIG_GIFT_MS));
  if (!locked.length) return undefined;
  return locked[Math.min(locked.length - 1, Math.floor(rng() * locked.length))];
}
