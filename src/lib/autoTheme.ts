/**
 * IP 위치 기반 자동 테마: 접속 IP로 사용자의 위치를 파악하고,
 * 그 위치의 일출·일몰 시각(Open-Meteo)을 받아 주간/야간 경계로 사용한다.
 * 위치 파악 우선순위: ① Cloudflare Pages Function(/api/geo, 엣지 지오 데이터)
 * ② 공개 지오로케이션(geojs.io). 모두 실패하면 null을 반환하고
 * 호출부는 기존 시각 기반 규칙을 유지한다.
 */

interface GeoPoint {
  latitude: number;
  longitude: number;
}

async function fetchJson(url: string, timeoutMs = 5000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function toGeoPoint(value: unknown): GeoPoint | null {
  const d = value as { latitude?: unknown; longitude?: unknown } | null;
  const latitude = Number(d?.latitude);
  const longitude = Number(d?.longitude);
  return Number.isFinite(latitude) && Number.isFinite(longitude)
    ? { latitude, longitude }
    : null;
}

async function locateByIp(): Promise<GeoPoint | null> {
  try {
    const point = toGeoPoint(await fetchJson('/api/geo'));
    if (point) return point;
  } catch {
    // 로컬 개발 등 Pages Function이 없는 환경 — 폴백으로 진행
  }
  try {
    return toGeoPoint(await fetchJson('https://get.geojs.io/v1/ip/geo.json'));
  } catch {
    return null;
  }
}

export interface SunSchedule {
  /** 해당 시점이 야간(일몰 이후~다음 일출 전)인지 */
  isNightAt(epochMs: number): boolean;
  /** 다음 일출/일몰 경계 시각 (없으면 null) */
  nextBoundaryAfter(epochMs: number): number | null;
}

export async function fetchSunSchedule(): Promise<SunSchedule | null> {
  const loc = await locateByIp();
  if (!loc) return null;

  let data: unknown;
  try {
    data = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}` +
        '&daily=sunrise,sunset&forecast_days=2&timeformat=unixtime&timezone=auto'
    );
  } catch {
    return null;
  }

  const daily = (data as { daily?: { sunrise?: unknown; sunset?: unknown } })?.daily;
  const sunrise = daily?.sunrise;
  const sunset = daily?.sunset;
  if (
    !Array.isArray(sunrise) ||
    !Array.isArray(sunset) ||
    sunrise.length === 0 ||
    sunrise.length !== sunset.length ||
    ![...sunrise, ...sunset].every((v) => Number.isFinite(v))
  ) {
    return null;
  }

  const days = (sunrise as number[]).map((rise, i) => ({
    riseMs: rise * 1000,
    setMs: (sunset as number[])[i] * 1000,
  }));

  return {
    isNightAt: (t) => !days.some((day) => t >= day.riseMs && t < day.setMs),
    nextBoundaryAfter: (t) => {
      const bounds = days
        .flatMap((day) => [day.riseMs, day.setMs])
        .sort((a, b) => a - b);
      return bounds.find((b) => b > t) ?? null;
    },
  };
}
