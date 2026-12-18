// 몬스터 도감: 만난 친구 id 목록을 이 기기(localStorage)에만 저장합니다.
// 학생 이름 등 개인정보는 저장하지 않습니다.
import { useSyncExternalStore } from 'react';

const KEY = 'kkumnuri-monsters';
const listeners = new Set<() => void>();

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

let collected: string[] = load();

function save(next: string[]) {
  collected = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function isCollected(id: string): boolean {
  return collected.includes(id);
}

/** 도감에 넣기 (이미 있으면 그대로) */
export function collect(id: string) {
  if (!collected.includes(id)) save([...collected, id]);
}

/** 선생님용: 도감 비우기 */
export function clearCollection() {
  save([]);
}

export function useCollection(): string[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => collected,
  );
}
