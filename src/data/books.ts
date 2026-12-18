// 연습용 책·서가 데이터.
// 실제 꿈누리의 라벨 표기·서가 번호는 현장 확인 전이므로 모두 '연습용' 예시입니다.
// 현장 확인 후 이 파일만 고치면 미션 전체에 반영됩니다.
import type { CSSProperties } from 'react';
import { compareCallNumber, kdcMain, type CallNumber } from '../lib/callNumber';
import { shuffle } from '../lib/random';

export interface Book extends CallNumber {
  id: string;
  title: string;
  color: string;
}

const COLORS = ['#f3a6b5', '#b9a7e6', '#9cc3ec', '#a9d8a2', '#f6d27a', '#f4b483', '#8fd3c8', '#e3a1d6', '#c5d98a', '#f2a07b'];

let colorIdx = 0;
function book(id: string, title: string, classNo: string, author: string, extra: Partial<CallNumber> = {}): Book {
  const color = COLORS[colorIdx % COLORS.length];
  colorIdx += 1;
  return { id, title, classNo, author, color, ...extra };
}

/** 한국십진분류표(KDC) 10개 주류 */
export interface KdcClass {
  main: number;
  range: string;
  name: string;
  emoji: string;
  example: string;
  /** 번호대 색 (책등 색띠·서가·분류표에 같이 씀) */
  color: string;
  colorName: string;
  /** 색 위에 올릴 글자색 */
  ink: string;
  /** 옅은 바탕색 */
  soft: string;
}

// 번호대 색: 무지개 순서(연습용). 꿈누리 도서관에서 쓰는 색띠가 다르면 color·colorName 만 바꾸면 됩니다.
export const KDC_CLASSES: KdcClass[] = [
  { main: 0, range: '000', name: '총류', emoji: '📰', example: '백과사전, 신문', color: '#e53935', colorName: '빨강', ink: '#fff', soft: '#fde6e5' },
  { main: 1, range: '100', name: '철학', emoji: '🤔', example: '생각, 마음', color: '#f57c00', colorName: '주황', ink: '#fff', soft: '#ffecd9' },
  { main: 2, range: '200', name: '종교', emoji: '🙏', example: '여러 종교, 신화', color: '#f5c400', colorName: '노랑', ink: '#3d3200', soft: '#fff7cf' },
  { main: 3, range: '300', name: '사회과학', emoji: '👥', example: '사회, 경제, 교육', color: '#7cb342', colorName: '연두', ink: '#fff', soft: '#eef7e2' },
  { main: 4, range: '400', name: '자연과학', emoji: '🔬', example: '수학, 동물, 우주', color: '#2e9d4f', colorName: '초록', ink: '#fff', soft: '#e0f3e6' },
  { main: 5, range: '500', name: '기술과학', emoji: '🔧', example: '요리, 건강, 기계', color: '#1ea7e1', colorName: '하늘', ink: '#fff', soft: '#ddf2fc' },
  { main: 6, range: '600', name: '예술', emoji: '🎨', example: '그림, 음악, 운동', color: '#3d5fd6', colorName: '파랑', ink: '#fff', soft: '#e2e8fb' },
  { main: 7, range: '700', name: '언어', emoji: '🗣️', example: '한국어, 영어', color: '#33298a', colorName: '남색', ink: '#fff', soft: '#e5e2f5' },
  { main: 8, range: '800', name: '문학', emoji: '📖', example: '동화, 소설, 시', color: '#9c4dcc', colorName: '보라', ink: '#fff', soft: '#f2e5fa' },
  { main: 9, range: '900', name: '역사', emoji: '🏛️', example: '역사, 지리, 위인', color: '#8d6e63', colorName: '갈색', ink: '#fff', soft: '#f0e8e4' },
];

/** 번호대 색을 CSS 변수로: --kdc(진한 색), --kdc-ink(글자), --kdc-soft(옅은 바탕) */
export function kdcVars(main: number): CSSProperties {
  const k = KDC_CLASSES[main];
  return { '--kdc': k.color, '--kdc-ink': k.ink, '--kdc-soft': k.soft } as CSSProperties;
}

/** 연습용 서가: 1번 서가 = 000번대 … 10번 서가 = 900번대 */
export interface Shelf {
  no: number;
  main: number;
  from: string;
  to: string;
  name: string;
  emoji: string;
}

export const SHELVES: Shelf[] = KDC_CLASSES.map((k) => ({
  no: k.main + 1,
  main: k.main,
  from: `${k.main}00`.padStart(3, '0'),
  to: `${k.main}99`.padStart(3, '0'),
  name: k.name,
  emoji: k.emoji,
}));

export function shelfOf(b: CallNumber): Shelf {
  return SHELVES[kdcMain(b.classNo)];
}

/** 연습용 책 40권: 번호대마다 4권 */
export const BOOK_POOL: Book[] = [
  book('b001', '도서관은 어떤 곳일까', '026', '박45ㄷ'),
  book('b002', '책을 만드는 사람들', '010', '이27ㅊ'),
  book('b003', '궁금한 것은 백과사전', '031', '한12ㄱ'),
  book('b004', '신문 읽는 어린이', '071', '김33ㅅ'),

  book('b011', '나는 누구일까', '160', '오22ㄴ'),
  book('b012', '생각하는 힘', '170', '강18ㅅ'),
  book('b013', '마음이 자라는 생각', '189', '정15ㅁ'),
  book('b014', '친구와 사이좋게', '199.1', '최40ㅊ'),

  book('b021', '세계의 축제와 종교', '200', '문31ㅅ'),
  book('b022', '옛이야기 속 신화', '219', '홍25ㅇ'),
  book('b023', '평화를 비는 마음', '230', '서14ㅍ'),
  book('b024', '여러 나라의 명절', '270', '윤52ㅇ'),

  book('b031', '돈은 어떻게 쓸까', '327', '장33ㄷ'),
  book('b032', '우리 동네 사람들', '331', '김20ㅇ'),
  book('b033', '안전하게 지내요', '365', '박70ㅇ'),
  book('b034', '학교생활 안내서', '375.1', '이42ㅎ', { copy: 2 }),

  book('b041', '숫자 놀이', '410', '류17ㅅ'),
  book('b042', '별과 우주 여행', '443', '조12ㅂ'),
  book('b043', '날씨가 궁금해', '453', '권21ㄴ'),
  book('b044', '곤충 관찰 일기', '495', '한34ㄱ'),

  book('b051', '건강한 몸 만들기', '517', '배15ㄱ'),
  book('b052', '집을 짓는 기술', '540', '노30ㅈ'),
  book('b053', '로봇이 하는 일', '559', '임23ㄹ'),
  book('b054', '맛있는 요리 교실', '594.5', '송40ㅁ'),

  book('b061', '종이접기 대장', '637', '황35ㅈ'),
  book('b062', '색깔 놀이 그림책', '651', '유11ㅅ'),
  book('b063', '신나는 노래 부르기', '670', '안24ㅅ'),
  book('b064', '축구가 좋아', '695', '전42ㅊ'),

  book('b071', '재미있는 우리말', '710', '고13ㅈ'),
  book('b072', '한자랑 놀자', '711.4', '남55ㅎ'),
  book('b073', '말하기 연습', '715', '신32ㅁ'),
  book('b074', '영어 그림 사전', '743', '백20ㅇ'),

  book('b081', '동시 한 편', '811.1', '이15ㄷ'),
  book('b082', '숲속 작은 집', '813.6', '김78ㅅ'),
  book('b083', '꿈누리 탐험대', '813.7', '최30ㄲ', { vol: 2 }),
  book('b084', '바다로 간 거북이', '813.8', '박14ㅂ'),

  book('b091', '우리나라 역사 이야기', '911', '이33ㅇ'),
  book('b092', '옛날 사람들의 생활', '913', '정17ㅇ'),
  book('b093', '세계 여행 지도', '981', '문40ㅅ'),
  book('b094', '위인들의 하루', '990', '김54ㅇ'),
];

export function sortBooks(books: Book[]): Book[] {
  return [...books].sort(compareCallNumber);
}

/** 서로 다른 번호대에서 n권 뽑기 */
export function pickBooksFromDifferentShelves(n: number): Book[] {
  const mains = shuffle(SHELVES.map((s) => s.main)).slice(0, n);
  return mains.map((m) => shuffle(BOOK_POOL.filter((b) => kdcMain(b.classNo) === m))[0]);
}

/** 서가(번호대)에 꽂혀 있는 책들 (제외할 책 빼고, 정렬해서) */
export function booksOnShelf(main: number, exclude: Book[] = []): Book[] {
  const ex = new Set(exclude.map((b) => b.id));
  return sortBooks(BOOK_POOL.filter((b) => kdcMain(b.classNo) === main && !ex.has(b.id)));
}

/** 2단계 '책 순서 맞추기' 문제: 서가에 꽂힌 책 4권 + 꽂을 책 1권 */
export interface OrderScenario {
  id: string;
  shelf: Book[];
  target: Book;
}

function scenario(id: string, shelf: [string, string, string, string?][], target: [string, string, string, Partial<CallNumber>?]): OrderScenario {
  return {
    id,
    shelf: sortBooks(shelf.map(([title, classNo, author], i) => book(`${id}-${i}`, title, classNo, author))),
    target: book(`${id}-t`, target[0], target[1], target[2], target[3] ?? {}),
  };
}

export const ORDER_SCENARIOS: OrderScenario[] = [
  // 분류기호 소수점 비교
  scenario(
    's1',
    [
      ['별빛 마을', '813.5', '김12ㄱ'],
      ['숲속 작은 집', '813.6', '박34ㄴ'],
      ['구름 기차', '813.7', '이56ㄷ'],
      ['해님 달님', '813.8', '최78ㄹ'],
    ],
    ['무지개 다리', '813.62', '정11ㅁ'],
  ),
  scenario(
    's2',
    [
      ['곤충의 한살이', '591.5', '강10ㄱ'],
      ['새들의 노래', '591.6', '나20ㄴ'],
      ['바다 생물', '592.1', '도30ㄷ'],
      ['나무의 일 년', '593', '라40ㄹ'],
    ],
    ['동물 친구들', '591.47', '마50ㅁ'],
  ),
  scenario(
    's3',
    [
      ['우리말 사전', '711.4', '가11ㄱ'],
      ['말놀이 동시', '712', '나22ㄴ'],
      ['글씨 연습', '714.1', '다33ㄷ'],
      ['바른 말 고운 말', '714.3', '라44ㄹ'],
    ],
    ['이야기 나누기', '715', '마55ㅁ'],
  ),
  scenario(
    's4',
    [
      ['학교 가는 길', '375.1', '김10ㄱ'],
      ['우리 반 규칙', '375.12', '박20ㄴ'],
      ['방과 후 교실', '375.2', '최30ㄷ'],
      ['선생님과 함께', '375.3', '한40ㄹ'],
    ],
    ['쉬는 시간', '375.14', '오25ㅅ'],
  ),
  // 분류기호가 같으면 도서기호 비교
  scenario(
    's5',
    [
      ['꽃밭에서', '813.6', '강22ㄱ'],
      ['숲속 작은 집', '813.6', '김78ㅅ'],
      ['하늘 정원', '813.6', '박11ㅎ'],
      ['나비의 꿈', '813.6', '이45ㄴ'],
    ],
    ['빨간 우산', '813.6', '나30ㅂ'],
  ),
  scenario(
    's6',
    [
      ['봄 동시', '811.1', '이15ㄱ'],
      ['여름 동시', '811.1', '이38ㄴ'],
      ['가을 동시', '811.1', '이72ㄷ'],
      ['겨울 동시', '811.1', '정20ㄹ'],
    ],
    ['바람 동시', '811.1', '이50ㅁ'],
  ),
  scenario(
    's7',
    [
      ['고구려 이야기', '911', '김54ㄱ'],
      ['독도 이야기', '911', '김54ㄷ'],
      ['세종 이야기', '911', '김54ㅅ'],
      ['한글 이야기', '911', '김54ㅎ'],
    ],
    ['백제 이야기', '911', '김54ㅂ'],
  ),
];
