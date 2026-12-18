// 메뉴·항목 정의. 화면 문구는 PRD의 학생 안내 문구를 그대로 사용합니다.

/** 아이콘 타일: emoji 는 그림 문자, text 는 글자(ㄱㄴㄷ, ABC 등)를 크게 보여 줍니다. */
export interface IconTile {
  icon: string;
  iconType: 'emoji' | 'text';
  /** 타일 배경 색조 */
  tone: 'green' | 'teal' | 'blue' | 'purple' | 'pink' | 'orange' | 'yellow';
}

export interface BasicTopic extends IconTile {
  id: string;
  title: string;
  summary: string;
}

/** 청구기호 익히기 7개 항목 (PRD 순서) */
export const BASIC_TOPICS: BasicTopic[] = [
  { id: 'call-number', title: '청구기호 설명', summary: '책등 라벨의 기호를 눌러 뜻을 알아봐요.', icon: '🏷️', iconType: 'emoji', tone: 'green' },
  { id: 'kdc', title: '한국십진분류표(KDC)', summary: '책을 알맞은 번호대에 놓아요.', icon: '🗂️', iconType: 'emoji', tone: 'teal' },
  { id: 'hangul-parts', title: '한글 초성·중성·종성', summary: '글자를 나누어 자리를 찾아요.', icon: '🧩', iconType: 'emoji', tone: 'purple' },
  { id: 'consonant-order', title: '한글 자음 순서', summary: '자음을 ㄱ, ㄴ, ㄷ 순서로 놓아요.', icon: 'ㄱㄴㄷ', iconType: 'text', tone: 'orange' },
  { id: 'vowel-order', title: '한글 모음 순서', summary: '모음을 ㅏ, ㅑ, ㅓ 순서로 놓아요.', icon: 'ㅏㅑㅓ', iconType: 'text', tone: 'pink' },
  { id: 'upper-order', title: '영어 대문자 순서', summary: '대문자를 A, B, C 순서로 놓아요.', icon: 'ABC', iconType: 'text', tone: 'blue' },
  { id: 'lower-order', title: '영어 소문자 순서', summary: '소문자를 a, b, c 순서로 놓아요.', icon: 'abc', iconType: 'text', tone: 'yellow' },
];

export interface MissionStage extends IconTile {
  stage: 1 | 2 | 3;
  title: string;
  count: number;
  summary: string;
}

/** 도서 정리 미션 1~3단계 */
export const MISSION_STAGES: MissionStage[] = [
  { stage: 1, title: '서가 찾기', count: 3, summary: '분류번호를 보고 맞는 서가에 꽂아요.', icon: '🔎', iconType: 'emoji', tone: 'teal' },
  { stage: 2, title: '책 순서 맞추기', count: 5, summary: '앞뒤 책과 비교해 빈칸에 꽂아요.', icon: '📚', iconType: 'emoji', tone: 'purple' },
  { stage: 3, title: '반납 도서 정리', count: 5, summary: '반납 카트의 책을 제자리에 꽂아요.', icon: '🛒', iconType: 'emoji', tone: 'orange' },
];
