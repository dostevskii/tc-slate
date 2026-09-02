import { useState } from 'react';
import type { Fps, Tc } from '../lib/timecode';
import { parseTcInput } from '../lib/timecode';

interface Props {
  fps: Fps;
  onApply: (tc: Tc) => void;
  onReset: () => void;
  onClose: () => void;
}

/** LED 더블클릭 시 나타나는 시작 타임코드 설정 오버레이 */
export function TcSetter({ fps, onApply, onReset, onClose }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState(false);

  const submit = () => {
    const tc = parseTcInput(text, fps);
    if (!tc) {
      setError(true);
      return;
    }
    onApply(tc);
  };

  return (
    <div
      className="abs tc-setter"
      style={{ left: 348.41, top: 452.47, width: 747.866, height: 134.291 }}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="tc-setter-label">START&nbsp;TC</span>
      <input
        className={error ? 'tc-input error' : 'tc-input'}
        name="startTc"
        autoFocus
        placeholder="HH:MM:SS:FF"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') onClose();
        }}
      />
      <button type="button" onClick={submit}>APPLY</button>
      <button type="button" onClick={onReset}>TIME OF DAY</button>
      <button type="button" onClick={onClose}>CANCEL</button>
    </div>
  );
}
