import { useCallback, useEffect, useReducer, useState } from 'react';
import { Slate } from './components/Slate';
import { TcSetter } from './components/TcSetter';
import { initialSlateState, slateReducer } from './state/slateState';
import { DAY_MS, FPS_LIST, computeTc, msOfDayNow, tcToMsOfDay } from './lib/timecode';
import { playClap } from './lib/clapSound';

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

  const fps = FPS_LIST[state.fpsIndex];
  const displayMs = state.frozenMs ?? (msOfDayNow() + state.offsetMs) % DAY_MS;
  const tc = computeTc(displayMs, fps);

  const handleImpact = useCallback(() => {
    playClap();
    dispatch({ type: 'clapImpact' });
  }, []);

  return (
    <div
      className="stage"
      data-night={state.night}
      onClick={() => dispatch({ type: 'toggleNight' })}
      title="배경 클릭: 주간/야간 전환"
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
            fps={fps}
            onApply={(newTc) => {
              dispatch({ type: 'setStartTc', msOfDay: tcToMsOfDay(newTc, fps) });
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
