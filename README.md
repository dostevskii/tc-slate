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
with a real slate clap sound. Every writable area of the board is editable in marker-style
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
- **Clap sound** — a recording of a real slate, played through the Web Audio API in sync with
  the impact
- **FPS selection** — 23.976 / 24 / 25 / 29.97 / 29.97 DF / 30, frame counter range follows
  the rate; the DF mode counts true SMPTE drop-frame
- **Writable board** — ROLL, SCENE, TAKE, CAM, PROD, DIR, SHOW#, DATE in marker handwriting;
  DATE auto-fills with today
- **Day / night themes + backlight** — full art swap between daylight and night looks, with a
  light-blue electroluminescent backlight panel; the theme is chosen automatically from the
  real sunset time at your location (IP-based), and a background click overrides it any time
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

## Automatic day / night theme

The theme is not decided by a fixed clock rule but by the actual sun at your location:

1. Your approximate position is resolved from the connecting IP — first via a Cloudflare
   Pages Function that reads the edge's geo data (`/api/geo`, no external service, no key),
   with a public geolocation service as fallback for local development
2. Today's and tomorrow's **sunrise / sunset times** for that position come from the
   [Open-Meteo](https://open-meteo.com) weather API
3. Between sunrise and sunset the slate loads in the daylight look; otherwise night — and if
   the sun sets while the page is open, the theme flips right at the boundary

If location lookup fails, a simple clock rule (07:00–19:00 = day) is used instead. Clicking
the background always overrides the automatic choice. No IP address is stored anywhere.

## SMPTE conformance — why 23.976 has no DF option

Timecode counting follows **SMPTE ST 12-1**, which defines drop-frame counting *only* for
29.97 (30000/1001) — and by extension 59.94. The DF scheme (skipping labels :00/:01 at the
start of each minute, except every 10th minute) works out arithmetically only for the
29.97 → 30 relationship: it yields exactly 17,982 frames per 10 minutes, re-aligning the
displayed timecode with the wall clock.

| Rate | SMPTE counting | Versus real time |
| --- | --- | --- |
| 23.976 | **non-drop only** (frames 00–23) | drifts ~3.6 s/hour — accepted by the standard |
| 24 / 25 / 30 | non-drop only | no drift |
| 29.97 | non-drop **or** drop-frame | NDF drifts ~3.6 s/hour, DF stays aligned |

There is no drop-frame variant for 23.976 (24000/1001) — no clean frame-skip arithmetic
exists for it, so the standard never defined one and the industry simply accepts the drift.
That is why the FPS cycle here offers a DF step only at 29.97: it is not a missing feature
but the standard itself.

One practical note: in time-of-day mode this app maps each wall-clock second to frames
00–23/29, so the display always agrees with the clock — the common behavior for slate apps.
A hardware generator free-running at 23.976 would instead drift as in the table above, which
is why real crews re-jam their slates periodically.

## Tech stack

- [React 19](https://react.dev) + TypeScript + [Vite](https://vite.dev)
- [anime.js 4](https://animejs.com) — stick rotation/clap animation
- Web Audio API — clap sound playback
- Original SVG assets exported from Figma (`src/assets/{day,night,common,digits}`)
- Fonts: Permanent Marker + Nanum Pen Script (Google Fonts) for the handwriting areas

## Project structure

```
src/
├── App.tsx                  # Single state owner (useReducer), RAF loop, viewport scaling
├── state/slateState.ts      # State types + reducer (single source of truth)
├── lib/timecode.ts          # Timecode math (time-of-day + offset, per-FPS frames)
├── lib/clapSound.ts         # Clap sound playback (real slate recording)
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

## License

© 2026 황보정 / FRAMEWORKS

- **Code** — [GNU General Public License v3.0 only](LICENSE): the source code in `src/` and `functions/`, `index.html`, and the build configuration
- **Everything else** — not licensed, all rights reserved: the SVG artwork and
  the clap recording in `src/assets/`, the icons in `public/`, the screenshots, the documents, and the TC SLATE and FRAMEWORKS
  names. The GPL does not cover these. To publish a modified version, replace them or ask for
  permission first: producer@frwks.studio
- **Third-party parts** keep their own licenses: React and anime.js (MIT), and the
  Permanent Marker (Apache 2.0) and Nanum Pen Script (OFL 1.1) fonts, loaded from Google Fonts

Weather data (sunrise and sunset) by [Open-Meteo.com](https://open-meteo.com/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its free service is for non-commercial use.

---

# 한국어

## TC SLATE란?

TC SLATE는 촬영 현장의 타임코드 슬레이트(스마트 슬레이트)를 브라우저에서 그대로 재현한
단일 페이지 웹앱입니다. 전원을 켜면 실제 싱크 슬레이트처럼 LED 디스플레이에 현재 시각
기반 타임코드가 즉시 흐릅니다. 스틱을 열고, 콜을 외치고, 클랩 — 부딪히는 순간의 프레임에서
표시가 정지하고 실제 슬레이트를 녹음한 클랩 사운드가 재생됩니다. 보드의 모든 필기 영역은 마커 손글씨로 직접
입력할 수 있고, 슬레이트 전체가 주간/야간 룩과 백라이트 발광으로 전환됩니다.

비주얼은 피그마 디자인(주야간 × 전원 × 스틱 × 백라이트 조합 8개 상태 프레임)을 1:1로
구현했으며, 디자인 파일에서 추출한 원본 벡터 에셋을 그대로 사용합니다. 7세그먼트 LED
디지트도 디자인의 벡터 경로를 인라인 SVG로 옮겨 세그먼트 단위로 점등을 제어합니다.

## 주요 기능

- **라이브 LED 타임코드** — 전원 On 즉시 현재 시각(Time-of-Day) 기반 HH:MM:SS:FF 표시
- **시작 타임코드 설정** — LED 더블클릭으로 원하는 값 설정, 그 값부터 이어서 흐름 / 현재 시각 리셋
- **클랩 = 프리즈** — 클랩 순간의 프레임에서 표시만 정지 (내부 시계는 계속), 스틱을 다시
  열면 실제 현재 값으로 복귀 — 실제 슬레이트와 동일한 동작
- **클랩 사운드** — 실제 슬레이트 녹음을 Web Audio API로 충돌 순간에 맞춰 재생
- **FPS 선택** — 23.976 / 24 / 25 / 29.97 / 29.97 DF / 30, 프레임 카운터 범위 연동,
  DF 모드는 SMPTE 드롭프레임 규격 카운트
- **필기 보드** — ROLL, SCENE, TAKE, CAM, PROD, DIR, SHOW#, DATE 마커 손글씨 입력,
  DATE는 오늘 날짜 자동 입력
- **주간/야간 테마 + 백라이트** — 전체 아트 스왑과 하늘색 백라이트 발광, 접속 위치의
  실제 일몰 시각 기준 자동 선택(IP 기반) + 배경 클릭으로 언제든 수동 전환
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

## 주간/야간 테마 자동 선택

테마는 고정된 시각 규칙이 아니라 접속 위치의 실제 태양을 기준으로 정해집니다:

1. 접속 IP로 대략적인 위치를 파악 — 1순위는 Cloudflare Pages Function(`/api/geo`)이
   엣지의 지오 데이터를 읽는 방식(외부 서비스·API 키 불필요), 로컬 개발용으로 공개
   지오로케이션 폴백
2. 해당 위치의 오늘·내일 **일출/일몰 시각**을 날씨 API [Open-Meteo](https://open-meteo.com)에서 조회
3. 일출~일몰 사이면 주간, 그 외에는 야간으로 표시 — 페이지를 켜둔 채 해가 지면 경계
   시각에 테마가 자동으로 전환

위치 조회에 실패하면 단순 시각 규칙(07~19시 = 주간)으로 폴백합니다. 배경 클릭 수동
전환이 항상 자동 선택보다 우선하며, IP 주소는 어디에도 저장되지 않습니다.

## SMPTE 준수 — 23.976에 DF 옵션이 없는 이유

타임코드 카운트는 **SMPTE ST 12-1**을 따릅니다. 이 규격에서 드롭프레임은 오직
29.97(30000/1001)에만 정의되어 있습니다(확장으로 59.94). 매 분 시작에서 :00/:01 라벨을
건너뛰되 10분 단위는 제외하는 DF 방식은 29.97→30 관계에서만 산술이 성립하며(10분당
정확히 17,982프레임), 그 결과 표시 타임코드가 실제 시계와 다시 일치합니다.

| 레이트 | SMPTE 카운트 | 실시간 대비 |
| --- | --- | --- |
| 23.976 | **논드롭만 존재** (00~23) | 시간당 약 3.6초 드리프트 — 규격이 허용 |
| 24 / 25 / 30 | 논드롭만 존재 | 드리프트 없음 |
| 29.97 | 논드롭 **또는** 드롭프레임 | NDF는 시간당 3.6초 드리프트, DF는 일치 |

23.976(24000/1001)에는 깔끔하게 떨어지는 프레임 드롭 산술이 존재하지 않아 규격 자체가
DF 변형을 정의하지 않았고, 업계는 드리프트를 수용합니다. 이 앱의 FPS 순환에서 DF 단계가
29.97에만 있는 것은 기능 누락이 아니라 규격 그 자체입니다.

참고로 이 앱의 Time-of-Day 모드는 벽시계의 매 초에 프레임 00~23/29를 대응시키므로 표시가
항상 시계와 일치합니다(슬레이트 앱의 일반적 동작). 반면 하드웨어 제너레이터를 23.976으로
프리런시키면 위 표처럼 드리프트가 발생하며, 그래서 실제 현장에서는 주기적으로 재잼을
합니다.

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

## 라이선스

© 2026 황보정 / FRAMEWORKS

- **코드** — [GNU General Public License v3.0](LICENSE)(이 버전만): `src/`와 `functions/`의 소스 코드, `index.html`, 빌드 설정
- **그 밖의 모든 것** — 라이선스 없음, 모든 권리 보유: `src/assets/`의 SVG 그림과 클랩
  녹음, `public/`의 아이콘, 스크린샷, 문서, TC SLATE와 FRAMEWORKS 이름. GPL이
  적용되지 않습니다. 고친 버전을 배포하려면 이것들을 다른 것으로 바꾸거나 먼저 허락을 받아야 합니다:
  producer@frwks.studio
- **다른 곳에서 가져온 것**은 각자의 라이선스를 따릅니다: React와 anime.js(MIT), Google
  Fonts에서 불러오는 Permanent Marker(Apache 2.0)와 Nanum Pen Script(OFL 1.1) 글꼴

일출·일몰 데이터: [Open-Meteo.com](https://open-meteo.com/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ko). 무료 서비스는 비상업적 용도로만 쓸 수
있습니다.

---

<div align="center">

© 2026 황보정 / FRAMEWORKS · producer@frwks.studio · Code: GPL-3.0

</div>
