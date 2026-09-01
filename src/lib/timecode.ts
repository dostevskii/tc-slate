export const FPS_LIST = [23.976, 24, 25, 29.97, 30] as const;
export type Fps = (typeof FPS_LIST)[number];

export const DAY_MS = 24 * 60 * 60 * 1000;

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

/** 밀리초 → 타임코드 (논드롭 카운트) */
export function computeTc(msOfDay: number, fps: Fps): Tc {
  const ms = ((msOfDay % DAY_MS) + DAY_MS) % DAY_MS;
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor(ms / 60_000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  const maxFrame = Math.ceil(fps) - 1;
  const f = Math.min(Math.floor(((ms % 1000) / 1000) * fps), maxFrame);
  return { h, m, s, f };
}

export function tcToMsOfDay(tc: Tc, fps: Fps): number {
  return (
    ((tc.h * 60 + tc.m) * 60 + tc.s) * 1000 + Math.round((tc.f / fps) * 1000)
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
