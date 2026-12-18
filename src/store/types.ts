export type SchoolLevel = 'elementary' | 'secondary' | 'university' | 'adult';
export type Strength = 'soft' | 'normal' | 'strong';
export interface Tag { id: string; name: string; color: string; builtIn: boolean }
export interface Step { id: string; title: string; pomos: number; donePomos: number; done: boolean }
export interface Deadline {
  id: string; title: string; tagId: string;
  steps: Step[];
  realDue: number;
  fakeDue: number;
  strength: Strength | 'friend';
  friendName?: string;
  createdAt: number; firstStartAt?: number;
  peeked: boolean;
  status: 'active' | 'revealed' | 'lateDone' | 'archived';
  doneAt?: number;
  giftMs?: number;
  revealEffect?: string;
  note?: string;
  missedSeen?: boolean;     // 가짜 마감을 넘긴 뒤 진짜 마감 공개를 봤는지
  revealSeen?: boolean;     // 공개 이벤트를 봤는지
  unlockedNew?: string;     // 이번 공개로 새로 해금된 연출
}
export interface AppState {
  onboarded: boolean;
  user: { name: string; level: SchoolLevel; defaultStrength: Strength };
  tags: Tag[];
  deadlines: Record<string, Deadline>;
  unlockedEffects: string[];
  badges: string[];
  restCards: number; startStreak: number; lastStartDay?: string; restWeek?: string;
  noPeekStreak: number;
  stats: { continueCount: number; friendGifts: number; peekCount: number };
  demo: { speed: 1 | 60 | 600 };
}
