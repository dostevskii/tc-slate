export const FPS_LIST = [23.976, 24, 25, 29.97, 30] as const;
export type Fps = (typeof FPS_LIST)[number];

/** FPS 순환 단계 — 드롭프레임은 29.97에만 존재하는 규격이라 별도 단계로 노출 */
export interface FpsMode {
  fps: Fps;
  drop: boolean;
  label: string;
}

export const FPS_MODES: FpsMode[] = [
  { fps: 23.976, drop: false, label: '23.976' },
  { fps: 24, drop: false, label: '24' },
  { fps: 25, drop: false, label: '25' },
  { fps: 29.97, drop: false, label: '29.97' },
  { fps: 29.97, drop: true, label: '29.97 DF' },
  { fps: 30, drop: false, label: '30' },
];

export const DAY_MS = 24 * 60 * 60 * 1000;

/** 29.97 DF의 정확한 프레임레이트 */
const DF_RATE = 30000 / 1001;

export interface Tc {
  h: number;
  m: number;
  s: number;
  f: number;
}

/** 로컬 자정 기준 경과 밀리초 (Time-of-Day) */
export function msOfDayNow(): number {
  const d = new Date();
  return (
    ((d.getHours() * 60 + d.getMinutes()) * 60 + d.getSeconds()) * 1000 +
    d.getMilliseconds()
  );
}

/** 밀리초 → 타임코드 (drop=true이고 29.97일 때만 SMPTE 드롭프레임 표기) */
export function computeTc(msOfDay: number, fps: Fps, drop = false): Tc {
  const ms = ((msOfDay % DAY_MS) + DAY_MS) % DAY_MS;
  if (drop && fps === 29.97) return computeDfTc(ms);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor(ms / 60_000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  const maxFrame = Math.ceil(fps) - 1;
  const f = Math.min(Math.floor(((ms % 1000) / 1000) * fps + 1e-6), maxFrame);
  return { h, m, s, f };
}

/**
 * SMPTE 29.97 드롭프레임: 매 분 시작에서 프레임 00·01을 건너뛰되
 * 10분 단위(00, 10, 20...)는 제외. 실제 경과 프레임 수를 표기 번호로 변환한다.
 */
function computeDfTc(ms: number): Tc {
  let fn = Math.floor((ms / 1000) * DF_RATE + 1e-6);
  const chunks10Min = Math.floor(fn / 17982); // 17982 = 10분당 실제 프레임 수
  const rem = fn % 17982;
  fn += 18 * chunks10Min + (rem > 1 ? 2 * Math.floor((rem - 2) / 1798) : 0);
  return {
    h: Math.floor(fn / 108000) % 24,
    m: Math.floor(fn / 1800) % 60,
    s: Math.floor(fn / 30) % 60,
    f: fn % 30,
  };
}

export function tcToMsOfDay(tc: Tc, fps: Fps, drop = false): number {
  if (drop && fps === 29.97) {
    // DF 표기 번호 → 실제 프레임 수 → 밀리초
    const totalMinutes = tc.h * 60 + tc.m;
    const fn =
      ((tc.h * 3600 + tc.m * 60 + tc.s) * 30 + tc.f) -
      2 * (totalMinutes - Math.floor(totalMinutes / 10));
    return Math.ceil((fn / DF_RATE) * 1000);
  }
  return (
    ((tc.h * 60 + tc.m) * 60 + tc.s) * 1000 + Math.ceil((tc.f / fps) * 1000)
  );
}

/** "HH:MM:SS:FF" 또는 "HH:MM:SS" 파싱 (구분자 : . ; 공백 허용), 실패 시 null */
export function parseTcInput(text: string, fps: Fps): Tc | null {
  const parts = text
    .trim()
    .split(/[:.;\s]+/)
    .filter(Boolean)
    .map(Number);
  if (parts.length < 3 || parts.length > 4) return null;
  if (parts.some((n) => !Number.isInteger(n) || n < 0)) return null;
  const [h, m, s, f = 0] = parts;
  if (h > 23 || m > 59 || s > 59 || f > Math.ceil(fps) - 1) return null;
  return { h, m, s, f };
}
