import { formatDateTime, formatDuration } from '../lib/format';
import { progress } from '../game/rules';
import type { Deadline } from '../store/types';

const START = 7, FAKE = 60, REAL = 86; // % 위치

interface Props {
  d: Deadline;
  now: number;
  compact?: boolean;
  /** 커닝 중: 진짜 마감을 3초간 보여 줌 */
  showReal?: boolean;
  /** 공개 이벤트 중 띠를 늘리는 애니메이션 */
  animateBand?: boolean;
}

/** 버터 원(지금의 나) · 점선(가짜 마감) · 물음표 원(가려진 진짜 마감) */
export function BlindTrack({ d, now, compact, showReal, animateBand }: Props) {
  const p = progress(d);
  const done = d.status === 'revealed' || d.status === 'lateDone';
  const missed = d.status === "active" && now > d.fakeDue && !!d.missedSeen;
  const revealed = done || missed;
  const fakeVisible = d.status === 'revealed' || (d.status === 'active' && !missed);
  const target = fakeVisible ? FAKE : REAL;
  const butterX = d.status === 'lateDone' ? REAL : d.status === 'revealed' ? FAKE : START + (target - START) * p;

  const h = compact ? 64 : 132;
  const midY = compact ? 26 : 62;
  const bSize = compact ? 20 : 28;
  const rSize = compact ? 30 : 46;

  const realLabel = formatDateTime(d.realDue);
  const peekedCircle = d.peeked && !revealed;

  return (
    <div className="relative w-full select-none" style={{ height: h }} aria-label={trackLabel(d, p, revealed, now)} role="img">
      {/* 기준선 */}
      <div className="absolute border-t border-line" style={{ left: `${START}%`, right: `${100 - REAL}%`, top: midY }} />

      {/* 선물받은 시간 띠 */}
      {d.status === 'revealed' && (d.giftMs ?? 0) > 0 && (
        <div className="absolute rounded-full bg-butter-tint border border-gold origin-left"
          style={{ left: `${FAKE}%`, width: `${REAL - FAKE}%`, top: midY - 9, height: 18, animation: animateBand ? 'bandGrow 800ms ease-out both' : undefined }}>
          {!compact && (
            <span className="absolute left-1/2 -translate-x-1/2 -top-6 text-[12px] font-bold text-ink whitespace-nowrap">{formatDuration(d.giftMs ?? 0)}</span>
          )}
        </div>
      )}

      {/* 가짜 마감 점선 */}
      {fakeVisible && (
        <div className="absolute" style={{ left: `${FAKE}%`, top: compact ? 4 : 14, bottom: compact ? 18 : 40 }}>
          <div className="h-full border-l-[1.5px] border-dashed border-ink" />
          {!compact && (
            <div className="absolute top-full mt-1.5 -translate-x-1/2 text-center whitespace-nowrap leading-tight">
              <div className="text-[12px] font-bold">{formatDateTime(d.fakeDue)}</div>
              <div className="text-[11px] text-gray">가짜 마감{d.friendName ? ` · ${d.friendName}님이 정함` : ''}</div>
            </div>
          )}
        </div>
      )}

      {/* 진짜 마감 원 */}
      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${REAL}%`, top: midY, width: rSize, height: rSize }}>
        {revealed ? (
          <span className="absolute inset-0 rounded-full bg-sky" style={{ opacity: 0.75, mixBlendMode: 'multiply', animation: missed && !compact ? 'softFade 1.2s ease-out both' : undefined }} />
        ) : (
          <span className={`absolute inset-0 rounded-full grid place-items-center transition-colors duration-300 ${peekedCircle ? 'bg-peeked border-[1.5px] border-solid border-peeked' : 'bg-hidden border-[1.5px] border-dashed border-hidden-line'}`}
            style={{ opacity: showReal ? 0.25 : 1 }}>
            <span className={`font-bold ${compact ? 'text-[13px]' : 'text-[18px]'} ${peekedCircle ? 'text-white' : 'text-gray'}`}>?</span>
          </span>
        )}
        {!compact && peekedCircle && !showReal && (
          <span className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 text-[11px] font-bold text-gray whitespace-nowrap">몰래 봄</span>
        )}
        {!compact && !peekedCircle && !revealed && (
          <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 text-[11px] text-gray whitespace-nowrap">진짜 마감 ??</span>
        )}
      </div>

      {/* 진짜 마감 날짜 (공개·커닝 때만) */}
      {!compact && (revealed || showReal) && (
        <div className="absolute text-right whitespace-nowrap leading-tight fade-in" style={{ right: 0, top: revealed && d.status === 'revealed' ? -2 : midY + rSize / 2 + 6 }}>
          {d.status !== 'revealed' && <div className="text-[11px] text-gray">진짜 마감</div>}
          <div className="text-[12px] font-bold">{realLabel}</div>
        </div>
      )}

      {/* 지금의 나 */}
      <span className="absolute rounded-full bg-butter -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${butterX}%`, top: midY, width: bSize, height: bSize, transition: 'left 600ms ease-out', mixBlendMode: 'multiply' }} />
      {!compact && (
        <span className="absolute -translate-x-1/2 text-[11px] text-gray whitespace-nowrap" style={{ left: `${butterX}%`, top: midY + bSize / 2 + 6, transition: 'left 600ms ease-out' }}>
          {d.status === 'active' ? '지금의 나' : ''}
        </span>
      )}
    </div>
  );
}

function trackLabel(d: Deadline, p: number, revealed: boolean, now: number) {
  const pct = Math.round(p * 100);
  if (revealed) return `진행 ${pct}%. 진짜 마감 ${formatDateTime(d.realDue)}`;
  const left = d.fakeDue - now;
  return `진행 ${pct}%. 가짜 마감 ${formatDateTime(d.fakeDue)}${left > 0 ? `, ${formatDuration(left)} 남음` : ''}. 진짜 마감은 가려져 있어요${d.peeked ? ', 몰래 봄' : ''}`;
}
