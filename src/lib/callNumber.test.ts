import { describe, expect, it } from 'vitest';
import {
  compareAuthor,
  compareCallNumber,
  compareClassNo,
  correctGapIndex,
  hintPart,
  kdcMain,
  parseAuthor,
  type CallNumber,
} from './callNumber';
import { compareKorean, decompose } from './hangul';

describe('한글', () => {
  it('글자를 초성·중성·종성으로 나눈다', () => {
    expect(decompose('책')).toEqual({ cho: 'ㅊ', jung: 'ㅐ', jong: 'ㄱ' });
    expect(decompose('가')).toEqual({ cho: 'ㄱ', jung: 'ㅏ', jong: '' });
    expect(decompose('A')).toBeNull();
  });

  it('사전 순서로 비교한다', () => {
    expect(compareKorean('강', '김')).toBeLessThan(0);
    expect(compareKorean('김', '나')).toBeLessThan(0);
    expect(compareKorean('ㄷ', 'ㅅ')).toBeLessThan(0);
    expect(compareKorean('ㅎ', 'ㄱ')).toBeGreaterThan(0);
  });
});

describe('분류기호', () => {
  it('소수점 아래까지 비교한다', () => {
    expect(compareClassNo('813.6', '813.62')).toBeLessThan(0);
    expect(compareClassNo('813.62', '813.7')).toBeLessThan(0);
    expect(compareClassNo('591.47', '591.5')).toBeLessThan(0);
    expect(compareClassNo('813', '813.1')).toBeLessThan(0);
    expect(compareClassNo('99', '100')).toBeLessThan(0);
    expect(compareClassNo('813.6', '813.6')).toBe(0);
  });

  it('백의 자리로 KDC 번호대를 구한다', () => {
    expect(kdcMain('813.6')).toBe(8);
    expect(kdcMain('031')).toBe(0);
    expect(kdcMain('375.1')).toBe(3);
  });
});

describe('도서기호', () => {
  it('성, 번호, 제목 자음으로 나눈다', () => {
    expect(parseAuthor('김78ㅅ')).toEqual({ name: '김', num: 78, title: 'ㅅ' });
  });

  it('성 → 번호 → 제목 자음 순서로 비교한다', () => {
    expect(compareAuthor('김78ㅅ', '나30ㅂ')).toBeLessThan(0);
    expect(compareAuthor('이38ㄴ', '이50ㅁ')).toBeLessThan(0);
    expect(compareAuthor('이9ㄱ', '이15ㄱ')).toBeLessThan(0); // 번호는 크기로 비교
    expect(compareAuthor('김54ㄷ', '김54ㅂ')).toBeLessThan(0);
  });
});

describe('서가 순서', () => {
  const book = (classNo: string, author: string, vol?: number, copy?: number): CallNumber => ({
    classNo,
    author,
    vol,
    copy,
  });

  it('권차·복본기호까지 비교한다', () => {
    expect(compareCallNumber(book('813.7', '최30ㄲ', 1), book('813.7', '최30ㄲ', 2))).toBeLessThan(0);
    expect(compareCallNumber(book('375.1', '이42ㅎ', undefined, 1), book('375.1', '이42ㅎ', undefined, 2))).toBeLessThan(0);
  });

  const shelf = [book('813.6', '강22ㄱ'), book('813.6', '김78ㅅ'), book('813.6', '박11ㅎ'), book('813.6', '이45ㄴ')];

  it('들어갈 빈칸을 찾는다', () => {
    expect(correctGapIndex(shelf, book('813.6', '나30ㅂ'))).toBe(2);
    expect(correctGapIndex(shelf, book('813.5', '하10ㄱ'))).toBe(0);
    expect(correctGapIndex(shelf, book('900', '가10ㄱ'))).toBe(4);
  });

  it('비교할 부분을 힌트로 고른다', () => {
    expect(hintPart(shelf, book('813.6', '나30ㅂ'))).toBe('author');
    const decimals = [book('813.5', '김12ㄱ'), book('813.6', '박34ㄴ'), book('813.7', '이56ㄷ')];
    expect(hintPart(decimals, book('813.62', '정11ㅁ'))).toBe('class');
  });
});
