interface Props {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  value: string;
  onChange: (value: string) => void;
  align?: 'left' | 'center';
}

/** 슬레이트 필기 영역 — 클릭해서 마커 글씨로 직접 입력 */
export function EditableField({ name, x, y, w, h, fontSize, value, onChange, align = 'center' }: Props) {
  return (
    <input
      className="field"
      name={name}
      style={{ left: x, top: y, width: w, height: h, fontSize, textAlign: align }}
      value={value}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
