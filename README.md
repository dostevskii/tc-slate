<div align="center">

# TC SLATE

**timecode slate for web**

An interactive film clapperboard that runs in your browser — a live LED timecode display,
a clap that freezes the moment, and a board you write on with a marker.

**[▶ Live demo — tc-slate.pages.dev](https://tc-slate.pages.dev)**

</div>

---

![TC SLATE — day, rolling](docs/screenshots/day-rolling.png)

## What is TC SLATE?

TC SLATE recreates a production timecode slate (smart slate) as a single-page web app.
Power it on and the LED display immediately runs on time-of-day, just like a real sync slate.
Open the sticks, call the shot, and clap — the display freezes on the exact frame of impact,
with a synthesized clap sound. Every writable area of the board is editable in marker-style
handwriting, and the whole slate switches between daylight and night looks with a glowing
backlight.

The visual design is implemented 1:1 from a Figma design
(8 state frames covering day/night × power × sticks × backlight), using the original vector
assets exported straight from the design file — including the 7-segment LED digits, which are
rendered as inline SVG with per-segment control.

## Screenshots

| Day — standby (power off) | Night — backlight on, timecode stopped |
| --- | --- |
| ![Day standby](docs/screenshots/day-standby.png) | ![Night backlight](docs/screenshots/night-backlight.png) |

## Features

- **Live LED timecode** — HH:MM:SS:FF on 7-segment digits (lit `#FF2525` / ghost `#500D0D`),
  driven by time-of-day the moment power comes on
- **Custom start timecode** — double-click the LED to set any start value; the clock keeps
  running from it, or reset back to time-of-day
- **Clap = freeze** — clapping the sticks freezes the *display* on the impact frame while the
  internal clock keeps running; reopen the sticks and it catches up, exactly like a real slate
- **Clap sound** — synthesized live with the Web Audio API (noise burst + wood knock), no
  audio files
- **FPS selection** — 23.976 / 24 / 25 / 29.97 / 29.97 DF / 30, frame counter range follows
  the rate; the DF mode counts true SMPTE drop-frame
- **Writable board** — ROLL, SCENE, TAKE, CAM, PROD, DIR, SHOW#, DATE in marker handwriting;
  DATE auto-fills with today
- **Day / night themes + backlight** — full art swap between daylight and night looks, with a
  light-blue electroluminescent backlight panel
- **Faithful animation** — stick opening angle (−13.13°) and hinge pivot are reverse-engineered
  from the Figma open-state frame; animated with anime.js

## Controls

There is no control panel — the slate itself is the interface (tooltips appear on hover):

| Action | Result |
| --- | --- |
| Click the LED display | Power on / off |
| Double-click the LED display | Set a start timecode (`HH:MM:SS:FF`) |
| Click the sticks | Open ↔ clap (sound + freeze) |
| Click the board | Backlight on / off (requires power) |
| Click the page background | Day / night |
| Click the FPS value | Cycle frame rate |
| Click any writing area | Type directly on the board |

## Timecode behavior

- Source is **time-of-day** (local clock) plus an optional user offset; display =
  `(now + offset) mod 24h`
- A clap freezes only the display — the generator keeps counting underneath, so reopening the
  sticks shows the true current value (real sync-slate behavior)
- **Drop-frame** is available as the "29.97 DF" mode (SMPTE: frames 00/01 skipped at each
  minute except every 10th); all other rates count non-drop
- The theme starts as day or night based on your local clock (07:00–19:00 = day) — click the
  background any time to switch

## Tech stack

- [React 19](https://react.dev) + TypeScript + [Vite](https://vite.dev)
- [anime.js 4](https://animejs.com) — stick rotation/clap animation
- Web Audio API — clap sound synthesis
- Original SVG assets exported from Figma (`src/assets/{day,night,common,digits}`)
- Fonts: Permanent Marker + Nanum Pen Script (Google Fonts) for the handwriting areas

## Project structure

```
src/
├── App.tsx                  # Single state owner (useReducer), RAF loop, viewport scaling
├── state/slateState.ts      # State types + reducer (single source of truth)
├── lib/timecode.ts          # Timecode math (time-of-day + offset, per-FPS frames)
├── lib/clapSound.ts         # Web Audio clap synthesis
├── components/
│   ├── Slate.tsx            # Slate assembly + click zones
│   ├── ClapperSticks.tsx    # Stick rotation animation (anime.js)
│   ├── TimecodeDisplay.tsx  # LED bezel + 8 digits
│   ├── SevenSegDigit.tsx    # 7-segment digit (inline SVG, per-segment on/off)
│   ├── EditableField.tsx    # Marker-handwriting input
│   └── TcSetter.tsx         # Start-timecode overlay
└── assets/                  # Figma-exported SVGs (day / night / common / digits)
```

State lives in a single reducer so future views (see roadmap) can share one source of truth.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

Deploy (Cloudflare Pages, direct upload):

```bash
npx wrangler pages deploy dist --project-name=tc-slate --branch=main
```

## Roadmap

1. **Flip animation + back-side controller** — a control panel on the back of the slate,
   mirroring the front; operating either side drives the same state
2. **Scene-number stickers/patches** — prepare stickers in advance and stick them on the board,
   like a real camera department
3. **Marker tool** — pull out a board marker with a keyboard shortcut and write by hand

---

# 한국어

## TC SLATE란?

TC SLATE는 촬영 현장의 타임코드 슬레이트(스마트 슬레이트)를 브라우저에서 그대로 재현한
단일 페이지 웹앱입니다. 전원을 켜면 실제 싱크 슬레이트처럼 LED 디스플레이에 현재 시각
기반 타임코드가 즉시 흐릅니다. 스틱을 열고, 콜을 외치고, 클랩 — 부딪히는 순간의 프레임에서
표시가 정지하고 합성 클랩 사운드가 재생됩니다. 보드의 모든 필기 영역은 마커 손글씨로 직접
입력할 수 있고, 슬레이트 전체가 주간/야간 룩과 백라이트 발광으로 전환됩니다.

비주얼은 피그마 디자인(주야간 × 전원 × 스틱 × 백라이트 조합 8개 상태 프레임)을 1:1로
구현했으며, 디자인 파일에서 추출한 원본 벡터 에셋을 그대로 사용합니다. 7세그먼트 LED
디지트도 디자인의 벡터 경로를 인라인 SVG로 옮겨 세그먼트 단위로 점등을 제어합니다.

## 주요 기능

- **라이브 LED 타임코드** — 전원 On 즉시 현재 시각(Time-of-Day) 기반 HH:MM:SS:FF 표시
- **시작 타임코드 설정** — LED 더블클릭으로 원하는 값 설정, 그 값부터 이어서 흐름 / 현재 시각 리셋
- **클랩 = 프리즈** — 클랩 순간의 프레임에서 표시만 정지 (내부 시계는 계속), 스틱을 다시
  열면 실제 현재 값으로 복귀 — 실제 슬레이트와 동일한 동작
- **클랩 사운드** — Web Audio API 실시간 합성 (오디오 파일 없음)
- **FPS 선택** — 23.976 / 24 / 25 / 29.97 / 29.97 DF / 30, 프레임 카운터 범위 연동,
  DF 모드는 SMPTE 드롭프레임 규격 카운트
- **필기 보드** — ROLL, SCENE, TAKE, CAM, PROD, DIR, SHOW#, DATE 마커 손글씨 입력,
  DATE는 오늘 날짜 자동 입력
- **주간/야간 테마 + 백라이트** — 전체 아트 스왑과 하늘색 백라이트 발광
- **충실한 애니메이션** — 스틱 열림 각도(−13.13°)와 힌지 회전축을 피그마 열림 프레임에서
  역산, anime.js로 구동

## 조작 방법

별도 컨트롤 패널 없이 슬레이트 자체가 인터페이스입니다 (마우스 오버 시 툴팁 표시):

| 조작 | 동작 |
| --- | --- |
| LED 디스플레이 클릭 | 전원 On/Off |
| LED 더블클릭 | 시작 타임코드 설정 (`HH:MM:SS:FF`) |
| 스틱 클릭 | 열기 ↔ 클랩 (사운드 + 프리즈) |
| 보드 클릭 | 백라이트 On/Off (전원 필요) |
| 페이지 배경 클릭 | 주간/야간 전환 |
| FPS 값 클릭 | 프레임레이트 순환 |
| 필기 영역 클릭 | 직접 입력 |

## 타임코드 동작

- 소스는 **현재 시각**(로컬 시계) + 사용자 오프셋. 표시 = `(현재 시각 + 오프셋) mod 24h`
- 클랩은 표시만 정지 — 내부 제너레이터는 계속 카운트하므로, 스틱을 다시 열면 실제 현재
  값을 표시 (실제 싱크 슬레이트 동작)
- **드롭프레임**은 "29.97 DF" 모드로 제공 (SMPTE 규격 — 매 분 00·01 프레임 드롭, 10분
  단위 제외), 그 외 레이트는 논드롭
- 로드 시 로컬 시각 기준으로 주간/야간 테마 자동 선택 (07~19시 = 주간), 배경 클릭으로
  언제든 전환

## 실행 / 배포

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ 생성
npx wrangler pages deploy dist --project-name=tc-slate --branch=main
```

## 로드맵

1. **뒤집기 애니메이션 + 뒷면 컨트롤러** — 슬레이트 뒷면에 앞면과 동일 구조의 컨트롤러,
   어느 쪽을 조작해도 같은 상태 공유
2. **씬넘버 스티커/패치** — 실제 촬영부처럼 스티커를 미리 만들어 보드에 부착
3. **보드마커 도구** — 단축키로 마커를 꺼내 수기로 필기

---

<div align="center">

© 2026 FRAMEWORKS · producer@frwks.studio · All rights reserved.

</div>
