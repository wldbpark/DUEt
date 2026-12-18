# DUEt

할 일의 **진짜 마감을 가리고 가짜 마감만 보여 주는** 웹 프로토타입입니다.
가짜 마감 안에 끝내면 진짜 마감이 공개되고, 그 사이 시간을 '선물받은 시간'으로 돌려받습니다.

- 체험하기: https://wldbpark.github.io/DUEt/ (`qr-duet.png`로도 접속할 수 있어요)
- 기획 문서: [`docs/PRD.md`](docs/PRD.md), [`docs/DESIGN.md`](docs/DESIGN.md)

## 실행

```bash
npm install
npm run dev     # 개발 서버
npm run build   # dist/ 에 빌드
npm run test    # 게임 규칙 테스트 (Vitest)
```

## 기술 스택

Vite + React 18 + TypeScript, Tailwind CSS, Tabler Icons, react-router-dom, Vitest.
데이터는 브라우저 `localStorage`(`duet:v2`)에만 저장되며 서버는 없습니다.

## 구조

```
src/
  app/         앱 셸, 하단 탭, ＋ 마감 추가하기 버튼
  screens/     온보딩, 홈, 마감 추가, 상세, 타이머, 공개 이벤트, 마감 선물하기, 도감, 기록, 설정
  components/  BlindTrack, RevealEffect(8종), EclipseRing, TimerRing 등
  game/        rules.ts, fake.ts(가짜 마감 계산), unlock.ts(공개 연출 해금)
  store/       상태(useReducer), 저장, 시드 데이터
  lib/         데모 배속 시계(time.ts), 표기(format.ts)
```

## 배포

`main`에 올리면 GitHub Actions(`.github/workflows/deploy.yml`)가 테스트와 빌드를 거쳐 GitHub Pages에 배포합니다.
