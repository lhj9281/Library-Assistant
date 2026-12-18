import type { CSSProperties } from 'react';

/** 맞혔을 때 별이 퍼지는 효과. burst 값이 바뀔 때마다 다시 터집니다. */
const PIECES = ['⭐', '✨', '🌟', '⭐', '✨', '🌟', '⭐', '✨'];

export default function Celebrate({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <div className="celebrate" key={burst} aria-hidden="true">
      {PIECES.map((p, i) => (
        <span key={i} className="celebrate-piece" style={{ '--a': `${(360 / PIECES.length) * i}deg` } as CSSProperties}>
          {p}
        </span>
      ))}
    </div>
  );
}
