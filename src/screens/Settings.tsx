import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconTrash } from '@tabler/icons-react';
import { useStore } from '../store/state';
import { Card, Dialog, Header, S, Secondary, Segment, TagPill } from '../components/ui';
import { StrengthSelector } from '../components/StrengthSelector';
import { LEVEL_LABEL, levelCopy } from '../game/rules';
import { now, type Speed } from '../lib/time';
import type { SchoolLevel } from '../store/types';

export default function Settings() {
  const { state, dispatch, toast, setDemoSpeed, resetAll } = useStore();
  const nav = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const copy = levelCopy(state.user.level);

  const setLevel = (level: SchoolLevel) => {
    dispatch({ type: 'setUser', user: { level, defaultStrength: levelCopy(level).defaultStrength } });
    toast(`${levelCopy(level).blind} 모드예요`);
  };

  return (
    <div className="pb-10">
      <Header title="설정" />
      <section className="px-5 mt-6 space-y-6">
        <div>
          <label htmlFor="set-name" className="text-[13px] font-bold">이름</label>
          <input id="set-name" className="field mt-2" value={state.user.name} onChange={(e) => dispatch({ type: 'setUser', user: { name: e.target.value } })} maxLength={12} />
        </div>
        <div>
          <div className="text-[13px] font-bold mb-2">학교급</div>
          <Segment label="학교급" value={state.user.level} onChange={setLevel}
            options={(['elementary', 'secondary', 'university', 'adult'] as SchoolLevel[]).map((v) => ({ value: v, label: LEVEL_LABEL[v] }))} />
          <Card tint="sky" className="p-4 mt-3 text-[14px]">
            <div className="text-[12px] font-bold text-sky-deep">학교급 모드 미리보기</div>
            <div className="mt-1">화면 이름은 <b>{copy.blind}</b>, 기본 강도는 <b>{copy.defaultStrength === 'soft' ? '약하게' : '보통'}</b>, 맡기기 버튼은 <b>{copy.friend}</b>로 보여요.</div>
          </Card>
        </div>
        <div>
          <div className="text-[13px] font-bold mb-2">기본 블라인드 강도</div>
          <StrengthSelector value={state.user.defaultStrength} onChange={(s) => dispatch({ type: 'setUser', user: { defaultStrength: s } })} />
        </div>
        <div>
          <div className="text-[13px] font-bold">내 종류 태그</div>
          <ul className="mt-2 border-t border-ink">
            {state.tags.map((t) => (
              <li key={t.id} className="border-b border-line min-h-[56px] flex items-center justify-between">
                <TagPill tag={t} />
                {t.builtIn ? <span className="text-[12px] text-gray">기본</span> : (
                  <button aria-label={`${t.name} 태그 지우기`} className="w-11 h-11 grid place-items-center text-gray" onClick={() => { dispatch({ type: 'deleteTag', id: t.id }); toast(`'${t.name}' 태그를 지웠어요`); }}>
                    <IconTrash size={18} stroke={S} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-[12px] text-gray mt-2">새 태그는 마감 추가하기의 '직접 만들기'에서 만들어요.</p>
        </div>
      </section>

      <section className="px-5 mt-10">
        <h2 className="text-[18px] font-bold">데모 모드</h2>
        <p className="text-[13px] text-gray">발표용이에요. 배속은 모든 타이머와 마감에 적용돼요.</p>
        <div className="mt-3 text-[13px] font-bold mb-2">시간 배속</div>
        <Segment<string> label="시간 배속" value={String(state.demo.speed)} onChange={(v) => { setDemoSpeed(Number(v) as Speed); toast(`시간이 ×${v}로 흘러요`); }}
          options={[{ value: '1', label: '×1' }, { value: '60', label: '×60', sub: '1초=1분' }, { value: '600', label: '×600', sub: '1초=10분' }]} />
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Secondary className="px-2 text-[14px]" onClick={() => { dispatch({ type: 'fakeNow', t: now() }); toast('가짜 마감이 지금 도래했어요'); }}>가짜 마감 즉시 도래</Secondary>
          <Secondary className="px-2 text-[14px]" onClick={() => { dispatch({ type: 'unlockAll' }); toast('공개 연출을 모두 열었어요'); }}>공개 연출 전체 해금</Secondary>
          <Secondary className="px-2 text-[14px]" onClick={() => { dispatch({ type: 'loadSample', t: now() }); toast('샘플 데이터를 불러왔어요'); nav('/'); }}>샘플 데이터 불러오기</Secondary>
          <Secondary className="px-2 text-[14px]" onClick={() => setConfirmReset(true)}>데이터 초기화</Secondary>
        </div>
      </section>

      <p className="px-5 mt-10 text-[12px] text-gray leading-relaxed">
        DUEt 웹 프로토타입 · 게이미피케이션의 이해와 활용 14주차 기획서. 데이터는 이 브라우저에만 저장돼요. 포인트와 순위표는 없어요.
      </p>

      <Dialog open={confirmReset} title="처음 상태로 돌아갈까요?" body="마감, 기록, 배지가 모두 지워지고 온보딩부터 다시 시작해요."
        cancel="그대로 둘래요" confirm="초기화" onCancel={() => setConfirmReset(false)}
        onConfirm={() => { setConfirmReset(false); resetAll(); nav('/'); }} />
    </div>
  );
}
