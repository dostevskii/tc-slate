import clapUrl from '../assets/common/clap.wav';

/** 녹음 파일에서 스틱이 부딪히는 소리 직전의 위치(초) — 앞부분을 건너뛰어 화면과 맞춘다 */
const HIT_OFFSET = 0.05;

// 첫 클랩이 늦지 않도록 미리 받아 디코딩해 둔다
const clip = fetch(clapUrl)
  .then((res) => res.arrayBuffer())
  .then((data) => new OfflineAudioContext(2, 1, 48000).decodeAudioData(data));
clip.catch((err) => console.warn('클랩 사운드를 불러오지 못했습니다', err));

let ctx: AudioContext | null = null;

/** 클랩 사운드 — 실제 슬레이트 녹음 재생 */
export function playClap(): void {
  ctx ??= new AudioContext();
  const audio = ctx;
  if (audio.state === 'suspended') void audio.resume();
  clip.then(
    (buffer) => {
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.start(0, HIT_OFFSET);
    },
    () => {} // 불러오기 실패는 위에서 알렸다
  );
}
