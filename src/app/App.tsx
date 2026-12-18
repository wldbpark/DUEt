import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { IconBook2, IconChartBar, IconHome, IconPlus, IconSettings } from '@tabler/icons-react';
import { StoreProvider, useStore } from '../store/state';
import { S, Toast } from '../components/ui';
import Onboarding from '../screens/Onboarding';
import Home from '../screens/Home';
import AddDeadline from '../screens/AddDeadline';
import DeadlineDetail from '../screens/DeadlineDetail';
import Timer from '../screens/Timer';
import Reveal from '../screens/Reveal';
import Gift from '../screens/Gift';
import Collection from '../screens/Collection';
import Records from '../screens/Records';
import Settings from '../screens/Settings';

const TABS = [
  { path: '/', label: '홈', Icon: IconHome },
  { path: '/collection', label: '도감', Icon: IconBook2 },
  { path: '/records', label: '기록', Icon: IconChartBar },
  { path: '/settings', label: '설정', Icon: IconSettings },
];

function TabBar() {
  const loc = useLocation();
  const nav = useNavigate();
  return (
    <nav className="shrink-0 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]" aria-label="하단 탭">
      {TABS.map(({ path, label, Icon }) => {
        const on = loc.pathname === path;
        return (
          <button key={path} onClick={() => nav(path)} aria-current={on ? 'page' : undefined}
            className={`h-[60px] flex flex-col items-center justify-center gap-0.5 text-[11px] ${on ? 'text-ink font-bold' : 'text-gray'}`}>
            <Icon size={22} stroke={on ? 2 : S} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

function Fab() {
  const nav = useNavigate();
  return (
    <div className="absolute right-5 bottom-[76px] z-30 flex flex-col items-center gap-1.5">
      <span className="text-[12px] font-bold bg-white/90 rounded-full px-2.5 py-0.5 border border-line">마감 추가하기</span>
      <button aria-label="마감 추가하기" onClick={() => nav('/add')} className="w-14 h-14 rounded-full bg-ink text-white grid place-items-center">
        <IconPlus size={26} stroke={2} />
      </button>
    </div>
  );
}

function Shell() {
  const { state } = useStore();
  const loc = useLocation();
  if (!state.onboarded) return <Onboarding />;
  const tabbed = TABS.some((t) => t.path === loc.pathname);
  return (
    <>
      <main key={loc.pathname} className="flex-1 overflow-y-auto no-scrollbar screen-in screen-bg" id="scroller">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add" element={<AddDeadline />} />
          <Route path="/d/:id" element={<DeadlineDetail />} />
          <Route path="/timer/:id/:stepId" element={<Timer />} />
          <Route path="/reveal/:id" element={<Reveal />} />
          <Route path="/gift" element={<Gift />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/records" element={<Records />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {loc.pathname === '/' && Object.keys(state.deadlines).length > 0 && <Fab />}
      {tabbed && <TabBar />}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MemoryRouter>
        <div className="min-h-full w-full sm:outer-bg sm:grid sm:place-items-center sm:py-5">
          <div id="phone" className="relative flex flex-col bg-white overflow-hidden w-full h-[100dvh] sm:w-[390px] sm:h-[min(844px,calc(100dvh-40px))] sm:rounded-[40px] sm:border sm:border-ink">
            <Shell />
            <Toast />
          </div>
        </div>
      </MemoryRouter>
    </StoreProvider>
  );
}
