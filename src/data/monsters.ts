// 미션 성공 보상: 동물·자연 몬스터 친구 10마리 (모두 이 앱만의 캐릭터)
// 미션 하나마다 정해진 친구가 1마리씩 있어, 10개 미션을 모두 성공하면 도감이 가득 찹니다.

export interface Monster {
  id: string;
  /** 어느 미션을 성공하면 만나는지: 'basics:<항목 id>' 또는 'mission:<단계>' */
  from: string;
  name: string;
  /** 한 줄 소개 */
  kind: string;
  /** 그림이 없을 때 대신 보여 줄 그림 문자 */
  emoji: string;
  /** 동그라미 바탕색 */
  color: string;
  /**
   * monsters.webp 한 장에서 이 친구가 있는 칸 (가로 5칸 × 세로 2칸)
   * col: 0~4, row: 0~1
   */
  cell: { col: number; row: number };
}

export const MONSTERS: Monster[] = [
  { id: 'm01', from: 'basics:call-number', name: '쫑긋이', kind: '새싹 귀를 가진 토끼', emoji: '🐰', color: '#e3f5d8', cell: { col: 0, row: 0 } },
  { id: 'm02', from: 'basics:kdc', name: '토리', kind: '도토리 모자를 쓴 다람쥐', emoji: '🐿️', color: '#f6e6d2', cell: { col: 1, row: 0 } },
  { id: 'm03', from: 'basics:hangul-parts', name: '퐁당이', kind: '물방울 몸을 가진 개구리', emoji: '🐸', color: '#dcf0fb', cell: { col: 2, row: 0 } },
  { id: 'm04', from: 'basics:consonant-order', name: '팔랑이', kind: '꽃잎 날개 나비', emoji: '🦋', color: '#fbe3ee', cell: { col: 3, row: 0 } },
  { id: 'm05', from: 'basics:vowel-order', name: '몽실이', kind: '구름 털을 가진 아기 양', emoji: '🐑', color: '#e8eefc', cell: { col: 4, row: 0 } },
  { id: 'm06', from: 'basics:upper-order', name: '삐약이', kind: '햇살을 품은 병아리', emoji: '🐤', color: '#fff3c4', cell: { col: 0, row: 1 } },
  { id: 'm07', from: 'basics:lower-order', name: '솔이', kind: '솔방울 가시 고슴도치', emoji: '🦔', color: '#efe4d6', cell: { col: 1, row: 1 } },
  { id: 'm08', from: 'mission:1', name: '반짝이', kind: '무지개 비늘 물고기', emoji: '🐟', color: '#dff4f5', cell: { col: 2, row: 1 } },
  { id: 'm09', from: 'mission:2', name: '단풍이', kind: '단풍잎 꼬리 여우', emoji: '🦊', color: '#fde3d4', cell: { col: 3, row: 1 } },
  { id: 'm10', from: 'mission:3', name: '별이', kind: '별빛 날개 부엉이', emoji: '🦉', color: '#e6e2f7', cell: { col: 4, row: 1 } },
];

export function monsterFor(from: string): Monster | undefined {
  return MONSTERS.find((m) => m.from === from);
}
