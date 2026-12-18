import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import type { AppState, Deadline, SchoolLevel, Strength, Tag } from './types';
import { initialState, sampleState } from './seed';
import { clearState, loadState, saveState } from './storage';
import { BADGES, applyStart, giftMs, grantWeeklyRest, newBadges } from '../game/rules';
import { EFFECTS, pickRevealEffect, unlockRandom } from '../game/unlock';
import { dayKey, now, resetClock, setSpeed, weekKey, type Speed } from '../lib/time';

type Action =
  | { type: 'onboard'; name: string; level: SchoolLevel; sample: boolean; t: number }
  | { type: 'addDeadline'; d: Deadline }
  | { type: 'addTag'; tag: Tag }
  | { type: 'deleteTag'; id: string }
  | { type: 'toggleStep'; id: string; stepId: string; t: number }
  | { type: 'addPomo'; id: string; stepId: string }
  | { type: 'start'; id: string; t: number }
  | { type: 'continue' }
  | { type: 'peek'; id: string }
  | { type: 'revealSeen'; id: string; note?: string }
  | { type: 'missedSeen'; id: string }
  | { type: 'tick'; t: number }
  | { type: 'setUser'; user: Partial<AppState['user']> }
  | { type: 'setSpeed'; speed: Speed }
  | { type: 'fakeNow'; t: number }
  | { type: 'unlockAll' }
  | { type: 'loadSample'; t: number }
  | { type: 'friendGift' }
  | { type: 'reset'; t: number };

function patch(s: AppState, id: string, p: Partial<Deadline>): AppState {
  return { ...s, deadlines: { ...s.deadlines, [id]: { ...s.deadlines[id], ...p } } };
}

/** 모든 단계를 끝냈을 때: 공개 이벤트 or 늦은 완료 */
function complete(s: AppState, id: string, t: number): AppState {
  const d = s.deadlines[id];
  if (t <= d.fakeDue) {
    const gift = giftMs(t, d.fakeDue, d.realDue);
    const effect = pickRevealEffect(s.unlockedEffects, gift);
    const unlocked = unlockRandom(s.unlockedEffects, gift);
    const next = patch(s, id, { status: 'revealed', doneAt: t, giftMs: gift, revealEffect: effect, unlockedNew: unlocked, revealSeen: false });
    return {
      ...next,
      unlockedEffects: unlocked ? [...s.unlockedEffects, unlocked] : s.unlockedEffects,
      noPeekStreak: d.peeked ? 0 : s.noPeekStreak + 1,
    };
  }
  return patch(s, id, { status: 'lateDone', doneAt: t, giftMs: 0, revealSeen: false, missedSeen: true });
}

function base(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'onboard': {
      const st: AppState = { ...s, onboarded: true, user: { ...s.user, name: a.name, level: a.level, defaultStrength: a.level === 'elementary' ? 'soft' : s.user.defaultStrength } };
      return a.sample ? sampleState(st, a.t) : st;
    }
    case 'addDeadline': return { ...s, deadlines: { ...s.deadlines, [a.d.id]: a.d } };
    case 'addTag': return { ...s, tags: [...s.tags, a.tag] };
    case 'deleteTag': return { ...s, tags: s.tags.filter((t) => t.id !== a.id || t.builtIn) };
    case 'toggleStep': {
      const d = s.deadlines[a.id];
      if (!d || d.status !== 'active') return s;
      const steps = d.steps.map((st) => (st.id === a.stepId ? { ...st, done: !st.done } : st));
      const next = patch(s, a.id, { steps });
      return steps.every((st) => st.done) ? complete(next, a.id, a.t) : next;
    }
    case 'addPomo': {
      const d = s.deadlines[a.id];
      if (!d) return s;
      return patch(s, a.id, { steps: d.steps.map((st) => (st.id === a.stepId ? { ...st, donePomos: st.donePomos + 1 } : st)) });
    }
    case 'start': {
      const d = s.deadlines[a.id];
      const r = applyStart(s, dayKey(a.t));
      const next = d && !d.firstStartAt ? patch(s, a.id, { firstStartAt: a.t }) : s;
      return { ...next, startStreak: r.startStreak, lastStartDay: r.lastStartDay, restCards: r.restCards };
    }
    case 'continue': return { ...s, stats: { ...s.stats, continueCount: s.stats.continueCount + 1 } };
    case 'peek': return { ...patch(s, a.id, { peeked: true }), noPeekStreak: 0, stats: { ...s.stats, peekCount: s.stats.peekCount + 1 } };
    case 'revealSeen': return patch(s, a.id, { revealSeen: true, note: a.note || s.deadlines[a.id]?.note });
    case 'missedSeen': return patch(s, a.id, { missedSeen: true });
    case 'tick': {
      let next = s;
      for (const d of Object.values(s.deadlines)) {
        if (d.status === 'active' && a.t > d.realDue) next = patch(next, d.id, { status: 'archived' });
      }
      const g = grantWeeklyRest(next.restCards, next.restWeek, weekKey(a.t));
      if (g.restWeek !== next.restWeek) next = { ...next, ...g };
      return next;
    }
    case 'setUser': return { ...s, user: { ...s.user, ...a.user } };
    case 'setSpeed': return { ...s, demo: { speed: a.speed } };
    case 'fakeNow': {
      let next = s;
      for (const d of Object.values(s.deadlines)) {
        if (d.status === 'active' && d.fakeDue > a.t) next = patch(next, d.id, { fakeDue: a.t - 1000 });
      }
      return next;
    }
    case 'unlockAll': return { ...s, unlockedEffects: EFFECTS.map((e) => e.id) };
    case 'loadSample': return sampleState({ ...s, onboarded: true }, a.t);
    case 'friendGift': return { ...s, stats: { ...s.stats, friendGifts: s.stats.friendGifts + 1 } };
    case 'reset': return initialState();
  }
}

function reducer(s: AppState, a: Action): AppState {
  const next = base(s, a);
  if (next === s) return s;
  const nb = newBadges(next);
  return nb.length ? { ...next, badges: [...next.badges, ...nb] } : next;
}

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  toast: (msg: string) => void;
  toastMsg: string | null;
  setDemoSpeed: (s: Speed) => void;
  resetAll: () => void;
}
const C = createContext<Ctx | null>(null);

function init(): AppState {
  const loaded = loadState();
  const fresh = initialState();
  if (!loaded) return fresh;
  return { ...fresh, ...loaded, stats: { ...fresh.stats, ...(loaded.stats ?? {}) }, user: { ...fresh.user, ...loaded.user } };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timer = useRef<number>();
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => { saveState(state); }, [state]);

  // 새 배지 알림
  const prevBadges = useRef(state.badges.length);
  useEffect(() => {
    if (state.badges.length > prevBadges.current) {
      const id = state.badges[state.badges.length - 1];
      const b = BADGES.find((x) => x.id === id);
      if (b) toast(`배지를 얻었어요 · ${b.name}`);
    }
    prevBadges.current = state.badges.length;
  }, [state.badges, toast]);

  // 진짜 마감 지난 마감 보관, 주간 쉼표 카드
  useEffect(() => {
    const run = () => dispatch({ type: 'tick', t: now() });
    run();
    const i = window.setInterval(run, 1000);
    return () => window.clearInterval(i);
  }, []);

  const setDemoSpeed = useCallback((speed: Speed) => { setSpeed(speed); dispatch({ type: 'setSpeed', speed }); }, []);
  const resetAll = useCallback(() => { clearState(); resetClock(); dispatch({ type: 'reset', t: now() }); }, []);

  return <C.Provider value={{ state, dispatch, toast, toastMsg, setDemoSpeed, resetAll }}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

/** 화면 갱신용 현재 시각 (가상 시간) */
export function useNow(intervalMs = 1000) {
  const [t, setT] = useState(now);
  useEffect(() => {
    const i = window.setInterval(() => setT(now()), intervalMs);
    return () => window.clearInterval(i);
  }, [intervalMs]);
  return t;
}

export type { Strength };
