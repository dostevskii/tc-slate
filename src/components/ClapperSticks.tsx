import { useEffect, useRef } from 'react';
import type { MouseEventHandler } from 'react';
import { animate } from 'animejs';
import sticksTopDay from '../assets/day/sticks-top-closed.svg';
import sticksTopNight from '../assets/night/sticks-top-closed.svg';

/** 피그마 열림 프레임(9:314)에서 역산한 회전각과 힌지 위치 */
const OPEN_DEG = -13.13;
const HINGE_ORIGIN = '40.6px 27.1px';

interface Props {
  open: boolean;
  night: boolean;
  onToggle: MouseEventHandler;
  /** 클랩 애니메이션이 끝나 스틱이 부딪힌 순간 호출 */
  onImpact: () => void;
}

export function ClapperSticks({ open, night, onToggle, onImpact }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const prevOpen = useRef(open);
  const impactRef = useRef(onImpact);
  useEffect(() => {
    impactRef.current = onImpact;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || prevOpen.current === open) return;
    prevOpen.current = open;
    if (open) {
      animate(el, { rotate: `${OPEN_DEG}deg`, duration: 450, ease: 'outCubic' });
    } else {
      animate(el, {
        rotate: '0deg',
        duration: 130,
        ease: 'inQuad',
        onComplete: () => impactRef.current(),
      });
    }
  }, [open]);

  return (
    <div
      ref={ref}
      className="abs clickable"
      style={{
        left: 248.74,
        top: 131.74,
        width: 942.591,
        height: 89.652,
        transformOrigin: HINGE_ORIGIN,
      }}
      onClick={onToggle}
      data-tip={open ? 'Click: clap!' : 'Click: open the sticks'}
    >
      <img className="fill themed" src={sticksTopDay} alt="clapper stick (top)" draggable={false} style={{ opacity: night ? 0 : 1 }} />
      <img className="fill themed" src={sticksTopNight} alt="clapper stick (top)" draggable={false} style={{ opacity: night ? 1 : 0 }} />
    </div>
  );
}
