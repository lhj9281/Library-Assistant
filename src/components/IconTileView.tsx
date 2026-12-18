import type { IconTile } from '../data/menu';

/** 항목·단계 카드 왼쪽의 둥근 아이콘 타일 */
export default function IconTileView({ tile, badge }: { tile: IconTile; badge?: string }) {
  return (
    <span className={`icon-tile icon-tile--${tile.tone}`} aria-hidden="true">
      <span className={tile.iconType === 'text' ? 'icon-tile-text' : 'icon-tile-emoji'}>{tile.icon}</span>
      {badge && <span className="icon-tile-badge">{badge}</span>}
    </span>
  );
}
