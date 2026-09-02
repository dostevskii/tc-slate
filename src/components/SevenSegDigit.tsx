// 세그먼트 경로는 피그마 디자인의 7세그먼트 벡터에서 그대로 추출한 것 (70.5971 x 97.3998)
const SEGMENT_PATHS = {
  a: 'M24.2735 9.08727L17.9154 1.50762L22.2063 0H63.4187L68.0914 2.69782L60.4178 9.08727H24.2735Z',
  b: 'M61.0755 9.96428L68.9371 3.63746L70.5971 8.14767L64.3956 43.1331L58.7265 47.6746L54.9993 43.1331L61.0755 9.96428Z',
  f: 'M23.4591 9.68239L16.9757 2.25934L14.8774 5.36011L8.08069 43.0078L11.9644 47.4867L17.4143 43.0078L23.4591 9.68239Z',
  g: 'M12.6849 48.489L18.1974 43.7909L54.2164 43.9788L57.8497 48.5516L52.3372 53.1245L16.2555 52.8739L12.6849 48.489Z',
  e: 'M15.4725 53.6569L11.62 49.1781L6.07621 53.8449L0 87.3895L1.65996 93.3405L9.52151 86.8571L15.4725 53.6569Z',
  d: 'M2.4743 94.0922L10.1792 87.7028L46.2609 87.9533L52.4625 95.4077L47.827 97.099L6.79659 96.7858L2.4743 94.0922Z',
  c: 'M53.3708 94.6873L47.1379 87.2016L53.0576 54.0015L58.758 49.3973L62.5165 53.8135L55.8138 90.7409L53.3708 94.6873Z',
} as const;

type SegName = keyof typeof SEGMENT_PATHS;

const DIGIT_SEGMENTS: string[] = [
  'abcdef', // 0
  'bc', // 1
  'abdeg', // 2
  'abcdg', // 3
  'bcfg', // 4
  'acdfg', // 5
  'acdefg', // 6
  'abc', // 7
  'abcdefg', // 8
  'abcdfg', // 9
];

const COLOR_ON = '#FF2525';
const COLOR_OFF = '#500D0D';

interface Props {
  /** 표시할 숫자 0-9 */
  value: number;
  /** false면 전원 꺼짐 (모든 세그먼트 고스트) */
  lit: boolean;
  /** 도트 점등 여부 — 그룹 구분용 도트만 켜고 중간점은 소등 고정 (H H. M M. S S. F F.) */
  dotLit: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function SevenSegDigit({ value, lit, dotLit, x, y, w, h }: Props) {
  const active = lit ? DIGIT_SEGMENTS[value] : '';
  return (
    <svg
      className="abs"
      style={{ left: x, top: y, width: w, height: h, pointerEvents: 'none' }}
      viewBox="0 0 70.5971 97.3998"
      fill="none"
    >
      <circle
        cx="64.3269"
        cy="92.5333"
        r="4.86655"
        fill={lit && dotLit ? COLOR_ON : COLOR_OFF}
      />
      {(Object.keys(SEGMENT_PATHS) as SegName[]).map((name) => (
        <path
          key={name}
          d={SEGMENT_PATHS[name]}
          fill={active.includes(name) ? COLOR_ON : COLOR_OFF}
        />
      ))}
    </svg>
  );
}
