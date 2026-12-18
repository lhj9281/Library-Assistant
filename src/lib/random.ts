/** 섞은 복사본 */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 순서가 처음과 같지 않도록 섞기 (배열하기 문제용) */
export function shuffleChanged<T>(items: readonly T[]): T[] {
  if (items.length < 2) return [...items];
  let a = shuffle(items);
  while (a.every((x, i) => x === items[i])) a = shuffle(items);
  return a;
}
