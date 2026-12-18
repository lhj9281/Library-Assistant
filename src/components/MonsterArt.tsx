import type { CSSProperties } from 'react';
import type { Monster } from '../data/monsters';

/** monsters.webp(가로 5칸 × 세로 2칸)가 준비되면 true. 없으면 그림 문자로 보여 줍니다. */
export const HAS_MONSTER_SHEET = false;
const SHEET = `${import.meta.env.BASE_URL}images/monsters.webp`;
const COLS = 5;
const ROWS = 2;

/** 몬스터 그림 한 마리. locked 이면 검은 그림자 + 물음표 */
export default function MonsterArt({
  monster,
  locked = false,
  className = '',
}: {
  monster: Monster;
  locked?: boolean;
  className?: string;
}) {
  const { col, row } = monster.cell;
  const sheetStyle: CSSProperties = {
    backgroundImage: `url(${SHEET})`,
    backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
    backgroundPosition: `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`,
  };

  return (
    <span
      className={['monster-art', locked && 'is-locked', className].filter(Boolean).join(' ')}
      style={{ backgroundColor: locked ? '#ece7dc' : monster.color }}
      aria-hidden="true"
    >
      {HAS_MONSTER_SHEET ? (
        <span className="monster-art-img" style={sheetStyle} />
      ) : (
        <span className="monster-art-emoji">{monster.emoji}</span>
      )}
      {locked && <span className="monster-art-q">?</span>}
    </span>
  );
}
