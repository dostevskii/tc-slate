import { DAY_MS, FPS_MODES, msOfDayNow } from '../lib/timecode';

export interface SlateFields {
  roll: string;
  scene: string;
  take: string;
  camTop: string; // LED 우측 CAM (카메라 식별자)
  prod: string;
  dir: string;
  camRow: string; // 하단 CAM 행 (촬영감독)
  showNo: string;
  date: string;
}

export interface SlateState {
  power: boolean;
  slateOpen: boolean;
  backlight: boolean;
  night: boolean;
  fpsIndex: number;
  /** 표시 타임코드 = (실제 시각 + offsetMs) mod 24h. 0이면 실제 시각 그대로 */
  offsetMs: number;
  /** 클랩으로 표시가 정지된 시점의 값 (null이면 흐르는 중) */
  frozenMs: number | null;
  fields: SlateFields;
}

export type SlateAction =
  | { type: 'togglePower' }
  | { type: 'toggleNight' }
  | { type: 'setNight'; night: boolean }
  | { type: 'toggleBacklight' }
  | { type: 'openSticks' }
  | { type: 'closeSticks' }
  | { type: 'clapImpact' }
  | { type: 'cycleFps' }
  | { type: 'setField'; field: keyof SlateFields; value: string }
  | { type: 'setStartTc'; msOfDay: number }
  | { type: 'resetToClock' };

export function todayString(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}.${mm}.${dd}`;
}

export function initialSlateState(): SlateState {
  const hour = new Date().getHours();
  return {
    power: false,
    slateOpen: false,
    backlight: false,
    night: hour < 7 || hour >= 19, // 즉시 표시용 근사값 — IP 위치 기반 일몰 경계로 곧 갱신됨 (App 참고)
    fpsIndex: 1, // 24fps
    offsetMs: 0,
    frozenMs: null,
    fields: {
      roll: '',
      scene: '',
      take: '',
      camTop: '',
      prod: '',
      dir: '',
      camRow: '',
      showNo: '',
      date: todayString(),
    },
  };
}

export function slateReducer(state: SlateState, action: SlateAction): SlateState {
  switch (action.type) {
    case 'togglePower':
      return { ...state, power: !state.power };
    case 'toggleNight':
      return { ...state, night: !state.night };
    case 'setNight':
      return { ...state, night: action.night };
    case 'toggleBacklight':
      // 백라이트는 전원이 켜져 있을 때만 동작 (디자인상 Power Off 조합에 Backlight On 없음)
      return state.power ? { ...state, backlight: !state.backlight } : state;
    case 'openSticks':
      return { ...state, slateOpen: true, frozenMs: null };
    case 'closeSticks':
      return { ...state, slateOpen: false };
    case 'clapImpact':
      // 스틱이 부딪힌 순간의 표시값으로 정지
      return { ...state, frozenMs: (msOfDayNow() + state.offsetMs) % DAY_MS };
    case 'cycleFps':
      return { ...state, fpsIndex: (state.fpsIndex + 1) % FPS_MODES.length };
    case 'setField':
      return {
        ...state,
        fields: { ...state.fields, [action.field]: action.value },
      };
    case 'setStartTc': {
      const offsetMs =
        ((action.msOfDay - msOfDayNow()) % DAY_MS + DAY_MS) % DAY_MS;
      return {
        ...state,
        offsetMs,
        frozenMs: state.slateOpen ? null : action.msOfDay,
      };
    }
    case 'resetToClock':
      return {
        ...state,
        offsetMs: 0,
        frozenMs: state.slateOpen ? null : msOfDayNow(),
      };
  }
}
