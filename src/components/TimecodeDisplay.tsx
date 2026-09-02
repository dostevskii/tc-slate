import type { MouseEventHandler } from 'react';
import type { Tc } from '../lib/timecode';
import { SevenSegDigit } from './SevenSegDigit';

// 베젤·디지트 좌표는 피그마 프레임(1440x1024) 기준
const BEZEL = { x: 348.41, y: 452.47, w: 747.866, h: 134.291 };
const DIGIT_X = [370.86, 451.58, 554.18, 634.91, 737.51, 818.25, 920.85, 1001.58];
const DIGIT_Y = 470.91;
const DIGIT_W = 70.597;
const DIGIT_H = 97.4;

interface Props {
  tc: Tc;
  power: boolean;
  onClick: MouseEventHandler;
  onDoubleClick: MouseEventHandler;
}

export function TimecodeDisplay({ tc, power, onClick, onDoubleClick }: Props) {
  const digits = [
    Math.floor(tc.h / 10), tc.h % 10,
    Math.floor(tc.m / 10), tc.m % 10,
    Math.floor(tc.s / 10), tc.s % 10,
    Math.floor(tc.f / 10), tc.f % 10,
  ];
  return (
    <div
      className="abs bezel"
      style={{ left: BEZEL.x, top: BEZEL.y, width: BEZEL.w, height: BEZEL.h }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      data-tip="Click: power / Double-click: set start timecode"
    >
      {digits.map((d, i) => (
        <SevenSegDigit
          key={i}
          value={d}
          lit={power}
          dotLit={i % 2 === 1}
          x={DIGIT_X[i] - BEZEL.x}
          y={DIGIT_Y - BEZEL.y}
          w={DIGIT_W}
          h={DIGIT_H}
        />
      ))}
    </div>
  );
}
