// 미션 공통: 결과 기록, 진행 표시, 서가 카드, 서가 한 칸(빈칸 포함)
import { Fragment, useCallback, useEffect, useRef } from 'react';
import BookSpine, { bookLabel } from '../components/BookSpine';
import { DropZone } from '../components/dnd';
import { KDC_CLASSES, kdcVars, SHELVES, type Book } from '../data/books';
import type { CallPart } from '../lib/callNumber';

/** 정리한 책 한 권의 결과: hinted = 힌트가 표시된 뒤 정리했는지 */
export interface MissionRecord {
  bookId: string;
  hinted: boolean;
}

/** 화면을 떠나면 자동으로 취소되는 setTimeout */
export function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);
  return useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
}

/** 진행 표시: 📘 2 / 5 와 동그라미 (⭐ 혼자, 💡 힌트) */
export function Progress({ records, total }: { records: MissionRecord[]; total: number }) {
  return (
    <div className="progress" aria-label={`${total}권 중 ${records.length}권 정리`}>
      <span className="progress-count">
        <span aria-hidden="true">📘</span> {records.length} / {total}
      </span>
      <span className="progress-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const r = records[i];
          return (
            <span key={i} className={r ? 'progress-dot is-done' : 'progress-dot'}>
              {r ? (r.hinted ? '💡' : '⭐') : ''}
            </span>
          );
        })}
      </span>
    </div>
  );
}

/** 책장 칸을 채우는 꾸밈용 책 높이(%) */
const DECOR_BOOKS = [88, 72, 94, 80, 66, 90];

/** 10개 서가 (놓을 곳): 번호대 색의 책장 모양 */
export function ShelfGrid({
  placed = {},
  highlight,
}: {
  /** 서가(번호대) → 꽂은 책 */
  placed?: Record<number, Book[]>;
  highlight?: number;
}) {
  return (
    <ul className="shelf-grid">
      {SHELVES.map((s) => (
        <li key={s.no}>
          <DropZone
            id={`shelf-${s.main}`}
            label={`${s.no}번 서가, ${s.from}부터 ${s.to}까지, ${s.name}, ${KDC_CLASSES[s.main].colorName}색`}
            reach={4}
            className={highlight === s.main ? 'shelf-card is-hl' : 'shelf-card'}
            style={kdcVars(s.main)}
          >
            {/* 책장 위 이름판 */}
            <span className="bookcase-sign">
              <span className="shelf-no">{s.no}번 서가</span>
              <span className="shelf-range">
                {s.from}~{s.to}
              </span>
            </span>
            {/* 책장 안: 칸 2개 (윗칸 꾸밈 책, 아랫칸에 꽂은 책) */}
            <span className="bookcase-body">
              <span className="bookcase-row" aria-hidden="true">
                {DECOR_BOOKS.map((h, i) => (
                  <span key={i} className="bookcase-book" style={{ height: `${h}%` }} />
                ))}
              </span>
              <span className="bookcase-row">
                {(placed[s.main] ?? []).map((b) => (
                  <span key={b.id} className="mini-book" style={{ background: b.color }} title={b.title}>
                    {b.classNo}
                  </span>
                ))}
                {DECOR_BOOKS.slice(0, Math.max(0, 3 - (placed[s.main]?.length ?? 0) * 2)).map((h, i) => (
                  <span key={i} className="bookcase-book" style={{ height: `${h}%` }} aria-hidden="true" />
                ))}
              </span>
            </span>
            <span className="shelf-name">
              <span aria-hidden="true">{s.emoji}</span> {s.name}
            </span>
          </DropZone>
        </li>
      ))}
    </ul>
  );
}

/** 서가 한 칸: 책 사이사이에 빈칸(놓을 곳)이 있습니다. */
export function ShelfRow({
  books,
  filled,
  highlight = [],
  label,
}: {
  books: Book[];
  /** 이미 꽂은 책: gap 번째 빈칸에 표시 */
  filled?: { gap: number; book: Book } | null;
  highlight?: CallPart[];
  label: string;
}) {
  const gaps = books.length + 1;
  return (
    <div className="shelf-row-wrap">
      <p className="shelf-row-label">{label}</p>
      <div className="shelf-row">
        {Array.from({ length: gaps }, (_, g) => (
          <Fragment key={g}>
            {filled?.gap === g ? (
              <span className="shelf-row-book is-new">
                <BookSpine book={filled.book} />
              </span>
            ) : (
              !filled && (
                <DropZone id={`gap-${g}`} label={`${g + 1}번째 빈칸`} reach={22} className="gap">
                  <span className="gap-mark" aria-hidden="true">
                    ▼
                  </span>
                </DropZone>
              )
            )}
            {g < books.length && (
              <span className="shelf-row-book" aria-label={bookLabel(books[g])}>
                <BookSpine book={books[g]} highlight={highlight} />
              </span>
            )}
          </Fragment>
        ))}
      </div>
      <div className="shelf-board" aria-hidden="true" />
    </div>
  );
}
