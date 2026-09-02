import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Slate } from './components/Slate';
import { TcSetter } from './components/TcSetter';
import { initialSlateState, slateReducer } from './state/slateState';
import { DAY_MS, FPS_MODES, computeTc, msOfDayNow, tcToMsOfDay } from './lib/timecode';
import { playClap } from './lib/clapSound';
import { fetchSunSchedule } from './lib/autoTheme';

const CANVAS_W = 1440;
const CANVAS_H = 1024;

/** 뷰포트에 맞춰 1440x1024 캔버스를 비율 유지 스케일 */
function useScale(): number {
  const calc = () =>
    Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const onResize = () => setScale(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

export default function App() {
  const [state, dispatch] = useReducer(slateReducer, undefined, initialSlateState);
  const scale = useScale();
  const [settingTc, setSettingTc] = useState(false);

  // 타임코드가 흐르는 동안 매 프레임 재렌더링
  const running = state.power && state.frozenMs === null;
  const [, force] = useReducer((c: number) => c + 1, 0);
  useEffect(() => {
    if (!running) return;
    let id = requestAnimationFrame(function tick() {
      force();
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);

  const fpsMode = FPS_MODES[state.fpsIndex];
  const displayMs = state.frozenMs ?? (msOfDayNow() + state.offsetMs) % DAY_MS;
  const tc = computeTc(displayMs, fpsMode.fps, fpsMode.drop);

  const handleImpact = useCallback(() => {
    playClap();
    dispatch({ type: 'clapImpact' });
  }, []);

  // IP 위치 기반 자동 테마: 접속 위치의 일출·일몰 시각을 경계로 주간/야간 결정.
  // 사용자가 배경 클릭으로 직접 전환한 뒤에는 자동 로직이 개입하지 않는다.
  const themeTouched = useRef(false);
  useEffect(() => {
    let cancelled = false;
    let timer: number | null = null;
    void fetchSunSchedule().then((sun) => {
      if (cancelled || !sun) return; // 위치/일몰 조회 실패 시 시각 기반 초기값 유지
      const apply = () => {
        if (themeTouched.current) return;
        dispatch({ type: 'setNight', night: sun.isNightAt(Date.now()) });
        const next = sun.nextBoundaryAfter(Date.now());
        if (next !== null) {
          timer = window.setTimeout(apply, next - Date.now() + 1000);
        }
      };
      apply();
    });
    return () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

  // 전체화면(F11)에서 3초간 마우스 움직임이 없으면 커서 숨김
  const [hideCursor, setHideCursor] = useState(false);
  useEffect(() => {
    let timer: number | null = null;
    const isFullscreen = () =>
      window.matchMedia('(display-mode: fullscreen)').matches ||
      document.fullscreenElement !== null;
    const onActivity = () => {
      setHideCursor(false);
      if (timer !== null) clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (isFullscreen()) setHideCursor(true);
      }, 3000);
    };
    window.addEventListener('mousemove', onActivity);
    onActivity();
    return () => {
      window.removeEventListener('mousemove', onActivity);
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

  return (
    <div
      className={hideCursor ? 'stage cursor-hidden' : 'stage'}
      data-night={state.night}
      onClick={() => {
        themeTouched.current = true;
        dispatch({ type: 'toggleNight' });
      }}
      title="Click background: day / night"
    >
      <div className="canvas" style={{ transform: `scale(${scale})` }}>
        <Slate
          state={state}
          dispatch={dispatch}
          tc={tc}
          onImpact={handleImpact}
          onOpenTcSetter={() => setSettingTc(true)}
        />
        {settingTc && (
          <TcSetter
            fps={fpsMode.fps}
            onApply={(newTc) => {
              dispatch({
                type: 'setStartTc',
                msOfDay: tcToMsOfDay(newTc, fpsMode.fps, fpsMode.drop),
              });
              setSettingTc(false);
            }}
            onReset={() => {
              dispatch({ type: 'resetToClock' });
              setSettingTc(false);
            }}
            onClose={() => setSettingTc(false)}
          />
        )}
      </div>
    </div>
  );
}
