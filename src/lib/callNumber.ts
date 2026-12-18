// 청구기호: 분류기호(813.6) + 도서기호(김78ㅅ) + 권차기호(v.2) + 복본기호(c.2)
import { compareKorean } from './hangul';

export interface CallNumber {
  /** 분류기호, 예: '813.6' */
  classNo: string;
  /** 도서기호, 예: '김78ㅅ' (지은이 성 + 번호 + 책 제목 첫 자음) */
  author: string;
  /** 권차기호 v. 의 숫자 */
  vol?: number;
  /** 복본기호 c. 의 숫자 (없으면 1번째 책) */
  copy?: number;
}

export type CallPart = 'class' | 'author' | 'vol' | 'copy';

/** 분류기호를 소수점 아래까지 비교 (813.6 < 813.62 < 813.7) */
export function compareClassNo(a: string, b: string): number {
  const [ai, ad = ''] = a.split('.');
  const [bi, bd = ''] = b.split('.');
  const intDiff = Number(ai) - Number(bi);
  if (intDiff !== 0) return intDiff;
  if (ad === bd) return 0;
  return ad < bd ? -1 : 1; // 소수점 아래는 한 자리씩 비교
}

export interface AuthorMark {
  name: string;
  num: number;
  title: string;
}

/** '김78ㅅ' → { name: '김', num: 78, title: 'ㅅ' } */
export function parseAuthor(mark: string): AuthorMark {
  const m = /^(\D+?)(\d+)(.*)$/.exec(mark);
  if (!m) return { name: mark, num: 0, title: '' };
  return { name: m[1], num: Number(m[2]), title: m[3] };
}

/** 도서기호 비교: 성(글자 순서) → 번호(크기) → 제목 자음(글자 순서) */
export function compareAuthor(a: string, b: string): number {
  const pa = parseAuthor(a);
  const pb = parseAuthor(b);
  return compareKorean(pa.name, pb.name) || pa.num - pb.num || compareKorean(pa.title, pb.title);
}

/** 서가에 꽂는 순서 비교: 음수면 a가 앞(왼쪽) */
export function compareCallNumber(a: CallNumber, b: CallNumber): number {
  return (
    compareClassNo(a.classNo, b.classNo) ||
    compareAuthor(a.author, b.author) ||
    (a.vol ?? 0) - (b.vol ?? 0) ||
    (a.copy ?? 1) - (b.copy ?? 1)
  );
}

/** 두 청구기호에서 처음으로 달라지는 부분 */
export function firstDiffPart(a: CallNumber, b: CallNumber): CallPart | null {
  if (compareClassNo(a.classNo, b.classNo) !== 0) return 'class';
  if (compareAuthor(a.author, b.author) !== 0) return 'author';
  if ((a.vol ?? 0) !== (b.vol ?? 0)) return 'vol';
  if ((a.copy ?? 1) !== (b.copy ?? 1)) return 'copy';
  return null;
}

/** 정렬된 서가에서 target이 들어갈 빈칸 번호 (0 = 맨 앞) */
export function correctGapIndex(sortedShelf: CallNumber[], target: CallNumber): number {
  return sortedShelf.filter((b) => compareCallNumber(b, target) < 0).length;
}

/**
 * 순서 맞추기 힌트에서 강조할 부분.
 * 들어갈 자리의 앞뒤 책 가운데 분류기호가 같은 책이 있으면 그 책과 처음 달라지는 부분,
 * 없으면 분류기호를 비교하도록 합니다.
 */
export function hintPart(sortedShelf: CallNumber[], target: CallNumber): CallPart {
  const gap = correctGapIndex(sortedShelf, target);
  const neighbors = [sortedShelf[gap - 1], sortedShelf[gap]].filter(Boolean) as CallNumber[];
  const sameClass = neighbors.find((n) => compareClassNo(n.classNo, target.classNo) === 0);
  if (!sameClass) return 'class';
  return firstDiffPart(sameClass, target) ?? 'class';
}

/** 분류기호의 백의 자리(0~9): 813.6 → 8 */
export function kdcMain(classNo: string): number {
  return Math.floor(Number(classNo.split('.')[0]) / 100);
}
