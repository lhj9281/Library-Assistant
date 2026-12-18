import { useEffect, useState } from 'react';

// 첫 화면 대표 문구 타이핑 효과 (외부 라이브러리 없음)
// 한 글자씩 써짐 → 다 쓰면 2초 쉼 → 한 글자씩 지움 → 처음부터 반복
const BRAND = '꿈누리';
const REST = ' 사서보조 연습';
const FULL = BRAND + REST;

const TYPE_MS = 120; // 한 글자 쓰는 간격
const HOLD_MS = 2000; // 다 쓴 뒤 쉬는 시간
const ERASE_MS = 60; // 한 글자 지우는 간격
const RESTART_MS = 400; // 다 지운 뒤 다시 쓰기까지

/** 움직임 줄이기를 켠 기기에서는 문구를 그대로 보여 줍니다. */
const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 쓰인 글자 수만큼 그리기: 앞 '꿈누리'는 초록 글자 + 노란 밑줄, 다 써지면 새싹 */
function Title({ count }: { count: number }) {
  const typed = FULL.slice(0, count);
  const brand = typed.slice(0, BRAND.length);
  const rest = typed.slice(BRAND.length);
  return (
    <>
      {brand && (
        <span className="hero-title-brand">
          {brand.length === BRAND.length && <span className="hero-sprout">🌱</span>}
          {brand}
        </span>
      )}
      {rest}
      <span className="typing-cursor" />
    </>
  );
}

export default function TypingTitle() {
  const [count, setCount] = useState(reduceMotion ? FULL.length : 0);
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    let t: number;
    if (!erasing) {
      t = count < FULL.length ? window.setTimeout(() => setCount(count + 1), TYPE_MS) : window.setTimeout(() => setErasing(true), HOLD_MS);
    } else {
      t = count > 0 ? window.setTimeout(() => setCount(count - 1), ERASE_MS) : window.setTimeout(() => setErasing(false), RESTART_MS);
    }
    return () => window.clearTimeout(t);
  }, [count, erasing]);

  return (
    // 화면 낭독기는 항상 전체 문구를 읽습니다.
    <h1 className="hero-title typing-title" aria-label={FULL}>
      {/* 자리 잡기용 전체 문구(보이지 않음): 글자가 늘어나도 높이·너비가 변하지 않게 */}
      <span className="typing-ghost" aria-hidden="true">
        <Title count={FULL.length} />
      </span>
      <span className="typing-live" aria-hidden="true">
        <Title count={count} />
      </span>
    </h1>
  );
}
