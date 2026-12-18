import { DAY, HOUR, MIN } from './time';

/** "3일 2시간", "5시간 12분", "12분", "1분 미만" */
export function formatDuration(ms: number): string {
  if (ms <= 0) return '0분';
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / HOUR);
  const m = Math.floor((ms % HOUR) / MIN);
  if (d > 0) return h > 0 ? `${d}일 ${h}시간` : `${d}일`;
  if (h > 0) return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
  if (m > 0) return `${m}분`;
  return '1분 미만';
}

const pad = (n: number) => String(n).padStart(2, '0');
/** "12월 24일 23:59" */
export function formatDateTime(t: number): string {
  const d = new Date(t);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/** "12월 24일" */
export function formatDate(t: number): string {
  const d = new Date(t);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
/** <input type=date/time> 값 */
export function toDateInput(t: number) { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function toTimeInput(t: number) { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
export function fromInputs(date: string, time: string): number {
  const [y, mo, da] = date.split('-').map(Number);
  const [h, mi] = (time || '23:59').split(':').map(Number);
  return new Date(y, mo - 1, da, h, mi, 0, 0).getTime();
}
