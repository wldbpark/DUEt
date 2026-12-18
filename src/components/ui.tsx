import { type ReactNode, useEffect } from 'react';
import { IconChevronLeft, IconEye } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import type { Tag } from '../store/types';
import { useStore } from '../store/state';

export const S = 1.6; // tabler stroke

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <span className="relative inline-block" style={{ width: size * 1.6, height: size }} aria-hidden>
      <span className="absolute left-0 top-0 rounded-full bg-butter" style={{ width: size, height: size }} />
      <span className="absolute right-0 top-0 rounded-full bg-sky" style={{ width: size, height: size, opacity: 0.75, mixBlendMode: 'multiply' }} />
    </span>
  );
}

/** PPT 헤더 구조: 작은 회색 텍스트 + 두 원 로고, 아래 1px ink 선 */
export function Header({ title, back, right }: { title?: string; back?: boolean | string; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="px-5 pt-4">
      <div className="flex items-center justify-between pb-2.5 border-b border-ink">
        <div className="flex items-center gap-1 text-[13px] text-gray">
          {back && (
            <button aria-label="뒤로" onClick={() => (typeof back === 'string' ? nav(back) : nav(-1))} className="-ml-2.5 w-11 h-11 -my-3 grid place-items-center text-ink">
              <IconChevronLeft size={22} stroke={S} />
            </button>
          )}
          <span>DUEt</span>
        </div>
        <div className="flex items-center gap-2">{right}<Logo size={18} /></div>
      </div>
      {title && <h1 className="text-[26px] font-bold leading-tight mt-5 tracking-tight">{title}</h1>}
    </header>
  );
}

export function TagPill({ tag, active, onClick, small }: { tag?: Tag; active?: boolean; onClick?: () => void; small?: boolean }) {
  if (!tag) return null;
  const pill = (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${small ? 'h-7 px-2.5 text-[12px]' : 'h-8 px-3 text-[13px]'} font-bold whitespace-nowrap transition-colors duration-200 ${
      active ? 'bg-ink text-white border-ink' : 'bg-white border-ink text-ink'}`}>
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: tag.color }} />{tag.name}
    </span>
  );
  return onClick ? (
    <button type="button" className="h-11 inline-flex items-center" onClick={onClick} aria-pressed={active}>{pill}</button>
  ) : pill;
}

export function Primary({ children, className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...p} className={`h-[52px] rounded-full bg-ink text-white font-bold px-6 inline-flex items-center justify-center gap-2 disabled:opacity-40 transition-opacity duration-200 ${className}`}>
      {children}
    </button>
  );
}
export function Secondary({ children, className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...p} className={`h-[52px] rounded-full bg-white border border-ink text-ink font-bold px-6 inline-flex items-center justify-center gap-2 disabled:opacity-40 ${className}`}>
      {children}
    </button>
  );
}

export function Card({ children, className = '', tint, ...p }: React.HTMLAttributes<HTMLDivElement> & { tint?: 'sky' | 'butter' }) {
  const bg = tint === 'sky' ? 'bg-sky-tint' : tint === 'butter' ? 'bg-butter-tint' : 'bg-white border border-line';
  return <div {...p} className={`rounded-2xl ${bg} ${className}`}>{children}</div>;
}

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[12px] font-bold text-sky-deep ${className}`}>{children}</div>;
}

export function IconBadge({ children, tint = 'sky', size = 44 }: { children: ReactNode; tint?: 'sky' | 'butter' | 'gray'; size?: number }) {
  const bg = tint === 'sky' ? 'bg-sky-tint' : tint === 'butter' ? 'bg-butter-tint' : 'bg-hidden';
  return <span className={`inline-grid place-items-center rounded-full border border-ink shrink-0 ${bg}`} style={{ width: size, height: size }}>{children}</span>;
}

export function PeekButton({ onClick, peeked }: { onClick: () => void; peeked?: boolean }) {
  return (
    <button onClick={onClick} className="mx-auto flex items-center gap-1.5 text-[13px] text-gray min-h-[44px] px-3">
      <IconEye size={16} stroke={S} />
      {peeked ? '진짜 마감 다시 보기' : '진짜 마감 몰래 보기'}
    </button>
  );
}

export function BottomSheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/25 fade-in" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl px-5 pt-3 pb-7 sheet-up max-h-[85%] overflow-y-auto no-scrollbar">
        <div className="mx-auto w-10 h-1 rounded-full bg-line mb-4" />
        {title && <h2 className="text-[18px] font-bold mb-3">{title}</h2>}
        {children}
      </div>
    </div>
  );
}

export function Dialog({ open, title, body, confirm, cancel, onConfirm, onCancel }: {
  open: boolean; title: string; body?: ReactNode; confirm: string; cancel: string; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 grid place-items-center px-6" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/25 fade-in" onClick={onCancel} />
      <div className="relative w-full bg-white rounded-3xl p-6 fade-in">
        <h2 className="text-[18px] font-bold leading-snug">{title}</h2>
        {body && <div className="text-gray mt-2">{body}</div>}
        <div className="grid grid-cols-2 gap-2 mt-6">
          <Secondary onClick={onCancel} className="px-2">{cancel}</Secondary>
          <Primary onClick={onConfirm} className="px-2">{confirm}</Primary>
        </div>
      </div>
    </div>
  );
}

export function Toast() {
  const { toastMsg } = useStore();
  if (!toastMsg) return null;
  return (
    <div role="status" className="absolute left-1/2 bottom-24 z-[60] toast-in bg-ink text-white text-[14px] rounded-full px-5 py-3 whitespace-nowrap max-w-[90%] overflow-hidden text-ellipsis">
      {toastMsg}
    </div>
  );
}

export function Segment<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string; sub?: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid border border-ink rounded-2xl overflow-hidden" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
      {options.map((o, i) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`min-h-[52px] py-2 px-1 text-center transition-colors duration-200 ${i ? 'border-l border-ink' : ''} ${value === o.value ? 'bg-butter' : 'bg-white'}`}>
          <div className="text-[14px] font-bold">{o.label}</div>
          {o.sub && <div className="text-[11px] text-gray leading-tight mt-0.5">{o.sub}</div>}
        </button>
      ))}
    </div>
  );
}
