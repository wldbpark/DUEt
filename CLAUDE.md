# CLAUDE.md — DUEt 프로토타입

이 저장소는 게이미피케이션 기획서 **DUEt: 시작이 두려운 당신에게, 가짜 마감 이벤트**의 웹 프로토타입이다.
사용자가 직접 정한 할 일의 **진짜 마감을 가리고 가짜 마감만 보여 준다.** 가짜 마감 안에 끝내면 진짜 마감이 공개되고, 그 사이 시간을 '선물받은 시간'으로 돌려받는다.

수업 발표와 1주 사용 테스트용이다. 서버, 로그인, 결제는 만들지 않는다.

## 작업 전에 반드시 읽을 문서

1. `docs/PRD.md` — 화면, 게임 규칙, 데이터 모델, 수용 기준, 데모 시나리오
2. `docs/DESIGN.md` — 색, 글꼴, 블라인드 모티프, 공개 연출 8종, 문구 톤

문서와 코드가 충돌하면 문서를 따른다. 문서에 없는 결정은 가장 단순한 방법을 고르고, 작업 끝에 무엇을 정했는지 짧게 알린다.

## 기술 스택

- Vite + React 18 + TypeScript
- Tailwind CSS (DESIGN.md 토큰을 CSS 변수로 등록)
- 상태: React Context + `useReducer`, 저장은 `localStorage` (키: `duet:v2`)
- 아이콘: `@tabler/icons-react` (stroke 1.6)
- 글꼴: Pretendard (jsDelivr CDN)
- 라우팅: `react-router-dom` 해시 라우터
- 애니메이션: CSS transition/keyframes 우선, 공개 연출이 복잡하면 `framer-motion`
- 테스트: Vitest (게임 규칙 계산 함수)

## 명령어

```bash
npm install
npm run dev
npm run build
npm run test
```

## 폴더 구조

```
src/
  app/          App.tsx, 라우터, 하단 탭바, 폰 프레임, ＋ 마감 추가하기 버튼
  screens/      Onboarding, Home, AddDeadline, DeadlineDetail, Timer, Reveal, Gift(마감 선물하기), Collection(도감), Records, Settings
  components/   BlindTrack(버터 원·점선·물음표 원), RevealEffect(8종), EclipseRing, TimerRing, TagPill, StrengthSelector, PeekButton, BottomSheet, Toast
  game/         rules.ts(블라인드 강도·선물받은 시간·고리 등급·배지·쉼표 카드), fake.ts(가짜 마감 계산), unlock.ts(공개 연출 해금)
  store/        state.ts, storage.ts, seed.ts
  lib/          time.ts(데모 배속 시계), format.ts(“3일 2시간” 같은 표기)
  styles/       tokens.css
docs/           PRD.md, DESIGN.md
```

## 규칙

- **진짜 마감은 블라인드 중 어디에도 보이면 안 된다.** 카드, 상세, 알림 문구, 기록, 개발자 콘솔 로그까지. 보이는 건 커닝과 공개 때뿐이다.
- 가짜 마감 계산은 `game/fake.ts` 한 곳에서만 한다. 난수 생성기를 주입할 수 있게 만들어 테스트에서 결과를 고정한다.
- 시간은 반드시 `lib/time.ts`의 `now()`로 읽는다. 데모 배속이 모든 타이머와 마감에 적용돼야 한다.
- 할 일 이름, 종류 태그, 단계는 **사용자가 직접 정한다.** 기본 태그는 예시일 뿐, 직접 만든 태그도 똑같이 동작해야 한다.
- 포인트와 전체 순위표는 만들지 않는다. 보상은 선물받은 시간, 공개 연출 해금, 배지, 쉼표 카드뿐이다.
- 모바일 우선(390×844). 데스크톱은 가운데 폰 프레임.
- 문구는 해요체, 혼내지 않는다. 배지 이름과 설명은 쉬운 말의 명사형.
- 접근성: 버튼 최소 44px, 아이콘만 있는 버튼에 `aria-label`, 색만으로 상태를 표현하지 않는다(커닝한 원은 회색 + "몰래 봄" 라벨).

## 작업 순서 (한 단계씩 끝내고 화면을 확인한 뒤 다음으로)

1. 프로젝트 생성, 토큰, 폰 프레임, 하단 탭바, ＋ 버튼
2. 상태·저장·시드 데이터, 데모 배속 시계
3. 마감 추가하기: 이름, 종류(직접 만들기 포함), 단계, 진짜 마감, 블라인드 강도 → `fake.ts` + 테스트
4. 홈과 마감 상세: BlindTrack 컴포넌트(버터 원 이동)
5. 5분 스타트 → 뽀모도로 → 단계 체크
6. 공개 이벤트: 공개 연출 2종(안개, 커튼) 먼저 → 선물받은 시간 → 일식. 놓쳤을 때 흐름도
7. 커닝 버튼과 회색 원
8. 도감(나머지 연출 6종), 기록(지난달 비교, 일식 앨범), 배지, 쉼표 카드
9. 마감 선물하기(목업 친구 화면)
10. 설정: 데모 모드, 학교급 모드 미리보기
11. PRD의 데모 시나리오를 처음부터 끝까지 직접 따라 하며 점검

## 완료 점검 목록

- [ ] `npm run build`와 `npm run test`가 통과한다
- [ ] 블라인드 중 진짜 마감이 어떤 화면에도 보이지 않는다
- [ ] 배속 ×600에서 데모 시나리오가 3분 안에 끝난다
- [ ] 새로고침해도 데이터가 유지되고, "데이터 초기화"로 처음 상태가 된다
- [ ] PRD 수용 기준을 모두 만족한다
- [ ] 콘솔 에러가 없다
