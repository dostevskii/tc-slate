let ctx: AudioContext | null = null;

/** 클랩 사운드 — Web Audio 합성 (노이즈 버스트 + 우드 노크), 외부 파일 불필요 */
export function playClap(): void {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime;

  // 노이즈 버스트 (스틱이 부딪히는 "딱" 소리)
  const dur = 0.09;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) {
    const p = i / ch.length;
    ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - p, 2.5);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 2200;
  band.Q.value = 0.7;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.9, t);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  noise.connect(band).connect(noiseGain).connect(ctx.destination);

  // 저음 노크 (나무 몸통 울림)
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.06);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.6, t);
  oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  osc.connect(oscGain).connect(ctx.destination);

  noise.start(t);
  osc.start(t);
  osc.stop(t + 0.08);
}
