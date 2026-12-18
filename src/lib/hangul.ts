// 한글 자모 분해와 사전 순서 비교

export const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
export const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

/** 학습용 기본 자음 14자, 기본 모음 10자 */
export const BASIC_CONSONANTS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const BASIC_VOWELS = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];

const BASE = 0xac00;
const LAST = 0xd7a3;

export interface Jamo {
  cho: string;
  jung: string;
  jong: string;
}

/** '책' → { cho: 'ㅊ', jung: 'ㅐ', jong: 'ㄱ' }. 완성형 한글이 아니면 null */
export function decompose(ch: string): Jamo | null {
  const code = ch.charCodeAt(0);
  if (code < BASE || code > LAST) return null;
  const offset = code - BASE;
  return {
    cho: CHO[Math.floor(offset / (21 * 28))],
    jung: JUNG[Math.floor((offset % (21 * 28)) / 28)],
    jong: JONG[offset % 28],
  };
}

/** 글자 하나를 비교용 숫자 묶음으로 바꿉니다. (초성, 중성, 종성 순) */
function charKey(ch: string): number[] {
  const j = decompose(ch);
  if (j) return [CHO.indexOf(j.cho), JUNG.indexOf(j.jung) + 1, JONG.indexOf(j.jong)];
  const choIdx = CHO.indexOf(ch); // 낱자 자음(도서기호 끝의 'ㅅ' 등)
  if (choIdx >= 0) return [choIdx, 0, 0];
  const jungIdx = JUNG.indexOf(ch);
  if (jungIdx >= 0) return [100, jungIdx, 0];
  return [1000 + ch.charCodeAt(0), 0, 0];
}

/** 한글 사전 순서 비교: 음수면 a가 앞 */
export function compareKorean(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const ka = charKey(a[i]);
    const kb = charKey(b[i]);
    for (let k = 0; k < 3; k++) {
      if (ka[k] !== kb[k]) return ka[k] - kb[k];
    }
  }
  return a.length - b.length;
}
