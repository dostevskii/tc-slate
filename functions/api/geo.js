/**
 * Cloudflare Pages Function — 접속 IP의 위치를 엣지에서 반환.
 * Cloudflare가 모든 요청에 첨부하는 request.cf 지오 데이터를 사용하므로
 * 외부 지오로케이션 서비스나 API 키가 필요 없다. IP 자체는 저장/반환하지 않는다.
 */
export function onRequestGet({ request }) {
  const cf = request.cf ?? {};
  const latitude = Number(cf.latitude);
  const longitude = Number(cf.longitude);
  return Response.json(
    {
      latitude: Number.isFinite(latitude) ? latitude : null,
      longitude: Number.isFinite(longitude) ? longitude : null,
      timezone: cf.timezone ?? null,
      city: cf.city ?? null,
    },
    { headers: { 'cache-control': 'no-store' } }
  );
}
