import { useRef } from 'react';
import type { CSSProperties, Dispatch, MouseEvent, MouseEventHandler } from 'react';
import type { SlateAction, SlateFields, SlateState } from '../state/slateState';
import type { Tc } from '../lib/timecode';
import { FPS_MODES } from '../lib/timecode';
import { ClapperSticks } from './ClapperSticks';
import { TimecodeDisplay } from './TimecodeDisplay';
import { EditableField } from './EditableField';

// 주간/야간 테마 에셋
import titleDay from '../assets/day/title.svg';
import titleNight from '../assets/night/title.svg';
import sticksBottomDay from '../assets/day/sticks-bottom.svg';
import sticksBottomNight from '../assets/night/sticks-bottom.svg';
import bracketDay from '../assets/day/bracket.svg';
import bracketNight from '../assets/night/bracket.svg';
import boltsDay from '../assets/day/bolts.svg';
import boltsNight from '../assets/night/bolts.svg';
import basePlateDay from '../assets/day/base-plate.svg';
import basePlateNight from '../assets/night/base-plate.svg';
import acrylicDay from '../assets/day/acrylic-plate.svg';
import acrylicNight from '../assets/night/acrylic-plate.svg';
import emailDay from '../assets/day/email.svg';
import emailNight from '../assets/night/email.svg';

// 공통(테마 무관) 라벨
import labelRoll from '../assets/common/label-roll.svg';
import labelScene from '../assets/common/label-scene.svg';
import labelTake from '../assets/common/label-take.svg';
import labelFps from '../assets/common/label-fps.svg';
import labelCamH from '../assets/common/label-cam-h.svg';
import labelProd from '../assets/common/label-prod.svg';
import labelDir from '../assets/common/label-dir.svg';
import labelCamV from '../assets/common/label-cam-v.svg';
import labelShowNo from '../assets/common/label-show-no.svg';
import labelDate from '../assets/common/label-date.svg';
import labelTcSlate from '../assets/common/label-tc-slate.svg';
import labelCopyright from '../assets/common/label-copyright.svg';

// 백라이트 패널 색상 (피그마 4개 상태 레이어에서 추출)
const BACKLIGHT_COLORS = {
  day: { off: '#EEEEEE', on: '#D4EEF4' },
  night: { off: '#707070', on: '#A2EEFF' },
};

// 구분선 (피그마 Line 01~08, 4px 두께 라운드 캡)
const LINES: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 497.58, y: 325.65, w: 4, h: 119.279 }, // L01 세로
  { x: 937.64, y: 325.65, w: 4, h: 119.279 }, // L02 세로
  { x: 262.1, y: 591.81, w: 915.792, h: 4 }, // L03
  { x: 262.1, y: 693.32, w: 599.621, h: 4 }, // L04
  { x: 904.41, y: 693.32, w: 273.486, h: 4 }, // L05
  { x: 262.1, y: 794.84, w: 915.792, h: 4 }, // L06
  { x: 337.42, y: 896.35, w: 524.309, h: 4 }, // L07
  { x: 899.08, y: 896.35, w: 145.502, h: 4 }, // L08
];

const LABELS: Array<{ src: string; alt: string; x: number; y: number; w: number; h: number }> = [
  { src: labelRoll, alt: 'ROLL', x: 264.76, y: 330.43, w: 10.968, h: 70.224 },
  { src: labelScene, alt: 'SCENE', x: 507.9, y: 330.43, w: 10.968, h: 88.224 },
  { src: labelTake, alt: 'TAKE', x: 950.2, y: 330.43, w: 12.451, h: 70.224 },
  { src: labelFps, alt: 'FPS', x: 282.82, y: 455.24, w: 35.953, h: 16.224 },
  { src: labelCamH, alt: 'CAM', x: 1116.51, y: 456.24, w: 39.72, h: 16.224 },
  { src: labelProd, alt: 'PROD', x: 264.76, y: 605.43, w: 10.968, h: 70.224 },
  { src: labelDir, alt: 'DIR', x: 264.81, y: 706.95, w: 10.904, h: 52.224 },
  { src: labelCamV, alt: 'CAM', x: 263.87, y: 808.46, w: 12.72, h: 52.224 },
  { src: labelShowNo, alt: 'SHOW#', x: 868.67, y: 687.67, w: 31.681, h: 9.763 },
  { src: labelDate, alt: 'DATE', x: 868.8, y: 889.8, w: 24.336, h: 9.555 },
  { src: labelTcSlate, alt: 'TC SLATE', x: 306.09, y: 896.29, w: 24.736, h: 4.128 },
  { src: labelCopyright, alt: '© 2026 FRAMEWORKS', x: 1050.04, y: 896.29, w: 61.514, h: 4.128 },
];

// 필기 영역 배치 (값 입력란)
const FIELD_DEFS: Array<{
  key: keyof SlateFields;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
}> = [
  { key: 'roll', x: 285, y: 338, w: 200, h: 92, size: 54 },
  { key: 'scene', x: 518, y: 338, w: 405, h: 92, size: 54 },
  { key: 'take', x: 968, y: 338, w: 200, h: 92, size: 54 },
  { key: 'camTop', x: 1100, y: 478, w: 84, h: 64, size: 42 },
  { key: 'prod', x: 292, y: 602, w: 555, h: 80, size: 38 },
  { key: 'showNo', x: 906, y: 612, w: 268, h: 70, size: 36 },
  { key: 'dir', x: 292, y: 704, w: 878, h: 78, size: 38 },
  { key: 'camRow', x: 292, y: 800, w: 878, h: 60, size: 38 },
  { key: 'date', x: 901, y: 858, w: 142, h: 34, size: 22 },
];

interface ThemedImgProps {
  day: string;
  night: string;
  isNight: boolean;
  alt: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onClick?: MouseEventHandler;
  tip?: string;
  style?: CSSProperties;
}

function ThemedImg({ day, night, isNight, alt, x, y, w, h, onClick, tip, style }: ThemedImgProps) {
  return (
    <div
      className={onClick ? 'abs clickable' : 'abs'}
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        pointerEvents: onClick ? undefined : 'none',
        ...style,
      }}
      onClick={onClick}
      data-tip={tip}
    >
      <img className="fill themed" src={day} alt={alt} draggable={false} style={{ opacity: isNight ? 0 : 1 }} />
      <img className="fill themed" src={night} alt={alt} draggable={false} style={{ opacity: isNight ? 1 : 0 }} />
    </div>
  );
}

interface Props {
  state: SlateState;
  dispatch: Dispatch<SlateAction>;
  tc: Tc;
  onImpact: () => void;
  onOpenTcSetter: () => void;
}

export function Slate({ state, dispatch, tc, onImpact, onOpenTcSetter }: Props) {
  const { night, power, backlight, slateOpen, fields } = state;
  const fpsMode = FPS_MODES[state.fpsIndex];

  const onSticksClick = (e: MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: slateOpen ? 'closeSticks' : 'openSticks' });
  };

  const onBoardClick = (e: MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: 'toggleBacklight' });
  };

  // LED: 싱글 클릭 = 전원, 더블 클릭 = 시작 타임코드 설정 (지연 타이머로 구분)
  const clickTimer = useRef<number | null>(null);
  const onBezelClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (clickTimer.current !== null) return;
    clickTimer.current = window.setTimeout(() => {
      clickTimer.current = null;
      dispatch({ type: 'togglePower' });
    }, 250);
  };
  const onBezelDoubleClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (clickTimer.current !== null) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
    }
    if (power) onOpenTcSetter();
  };

  const backlightColor =
    BACKLIGHT_COLORS[night ? 'night' : 'day'][power && backlight ? 'on' : 'off'];

  return (
    <>
      {/* 타이틀 (피그마 SVG 원본 — 추후 피그마 수정본으로 교체 예정) */}
      <ThemedImg day={titleDay} night={titleNight} isNight={night} alt="TIMECODE GENERATOR SLATE" x={-1.66} y={33.19} w={1439.198} h={72.576} />

      {/* 클랩 스틱 (아래 고정 + 위 회전) */}
      <ThemedImg
        day={sticksBottomDay}
        night={sticksBottomNight}
        isNight={night}
        alt="clapper stick (bottom)"
        x={248.73}
        y={221.41}
        w={942.531}
        h={89.652}
        onClick={onSticksClick}
        tip={slateOpen ? 'Click: clap!' : 'Click: open the sticks'}
      />
      <ClapperSticks open={slateOpen} night={night} onToggle={onSticksClick} onImpact={onImpact} />
      <ThemedImg day={bracketDay} night={bracketNight} isNight={night} alt="hinge bracket" x={266.25} y={137.55} w={177.651} h={167.712} onClick={onSticksClick} tip={slateOpen ? 'Click: clap!' : 'Click: open the sticks'} />
      <ThemedImg day={boltsDay} night={boltsNight} isNight={night} alt="hinge bolts" x={277.23} y={146.32} w={153.268} h={149.599} onClick={onSticksClick} tip={slateOpen ? 'Click: clap!' : 'Click: open the sticks'} />

      {/* 보드 (클릭 = 백라이트 토글) */}
      <ThemedImg day={basePlateDay} night={basePlateNight} isNight={night} alt="slate base plate" x={248.73} y={311.06} w={942.531} h={597.282} onClick={onBoardClick} tip="Click: backlight" />
      <ThemedImg day={acrylicDay} night={acrylicNight} isNight={night} alt="acrylic board" x={253.45} y={313.05} w={933.104} h={591.308} onClick={onBoardClick} tip="Click: backlight" />
      <div
        className="abs backlight clickable"
        style={{ left: 257.15, top: 317.27, width: 925.696, height: 378.052, background: backlightColor }}
        onClick={onBoardClick}
        data-tip="Click: backlight"
      />

      {/* 구분선 */}
      {LINES.map((l, i) => (
        <div key={i} className="line" style={{ left: l.x, top: l.y, width: l.w, height: l.h }} />
      ))}

      {/* 라벨 (피그마 벡터 그대로) */}
      {LABELS.map((l, i) => (
        <img key={i} className="abs" src={l.src} alt={l.alt} draggable={false} style={{ left: l.x, top: l.y, width: l.w, height: l.h, pointerEvents: 'none' }} />
      ))}

      {/* FPS 값 (클릭 시 순환, 29.97 DF 포함) */}
      <div
        className="abs fps-value clickable"
        style={{ left: 254, top: 478, width: 92, height: 34, fontSize: fpsMode.label.length > 6 ? 19 : 24 }}
        onClick={(e) => {
          e.stopPropagation();
          dispatch({ type: 'cycleFps' });
        }}
        data-tip="Click: change FPS"
      >
        {fpsMode.label}
      </div>

      {/* 필기 영역 */}
      {FIELD_DEFS.map((f) => (
        <EditableField
          key={f.key}
          name={f.key}
          x={f.x}
          y={f.y}
          w={f.w}
          h={f.h}
          fontSize={f.size}
          value={fields[f.key]}
          onChange={(value) => dispatch({ type: 'setField', field: f.key, value })}
        />
      ))}

      {/* LED 타임코드 디스플레이 */}
      <TimecodeDisplay tc={tc} power={power} onClick={onBezelClick} onDoubleClick={onBezelDoubleClick} />

      {/* 하단 이메일 */}
      <ThemedImg day={emailDay} night={emailNight} isNight={night} alt="producer@frwks.studio" x={669.47} y={987.96} w={101.3} h={9.44} />
    </>
  );
}
