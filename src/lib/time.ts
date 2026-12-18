// 데모 배속 시계. 앱의 모든 시간은 now()로만 읽는다.
const KEY = 'duet:clock';
export type Speed = 1 | 60 | 600;
interface Clock { realAnchor: number; virtualAnchor: number; speed: Speed }

let clock: Clock = load();

function load(): Clock {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const c = JSON.parse(raw) as Clock;
      if (typeof c.realAnchor === 'number' && typeof c.virtualAnchor === 'number') return c;
    }
  } catch { /* storage unavailable */ }
  const t = Date.now();
  return { realAnchor: t, virtualAnchor: t, speed: 1 };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(clock)); } catch { /* ignore */ } }

export function now(): number {
  return clock.virtualAnchor + (Date.now() - clock.realAnchor) * clock.speed;
}
export function getSpeed(): Speed { return clock.speed; }
export function setSpeed(speed: Speed) {
  const v = now();
  clock = { realAnchor: Date.now(), virtualAnchor: v, speed };
  save();
}
export function resetClock() {
  const t = Date.now();
  clock = { realAnchor: t, virtualAnchor: t, speed: 1 };
  save();
}
/** 가상 시간으로 ms 만큼 흐르는 데 걸리는 실제 ms */
export function realMs(virtualMs: number) { return virtualMs / clock.speed; }

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const MIN = 60_000;

export function dayKey(t: number) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** 월요일 기준 주 키 */
export function weekKey(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  const dow = (d.getDay() + 6) % 7; // 월=0
  d.setDate(d.getDate() - dow);
  return dayKey(d.getTime());
}
export function monthKey(t: number) {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth() + 1}`;
}
export function daysBetween(aKey: string, bKey: string) {
  const [ay, am, ad] = aKey.split('-').map(Number);
  const [by, bm, bd] = bKey.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / DAY);
}
