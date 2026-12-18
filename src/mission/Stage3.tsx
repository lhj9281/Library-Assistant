// 3단계 반납 도서 정리: 반납 카트에서 책을 골라 ① 서가를 찾고 ② 선반의 알맞은 빈칸에 꽂기 (5권)
// 힌트: 첫 오답은 재시도 안내, 같은 책의 두 번째 오답부터
//       잘못 고른 서가의 번호 범위 또는 앞뒤 책의 기호를 확인하도록 돕습니다.
import { useMemo, useState } from 'react';
import BookSpine, { bookLabel } from '../components/BookSpine';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { booksOnShelf, pickBooksFromDifferentShelves, shelfOf, SHELVES, type Book } from '../data/books';
import { correctGapIndex, hintPart, kdcMain, type CallPart } from '../lib/callNumber';
import { playCorrect, playWrong } from '../lib/sound';
import { Progress, ShelfGrid, ShelfRow, useLater, type MissionRecord } from './common';
import { HINT_TEXT } from './Stage2';

const COUNT = 5;

export default function Stage3({ onFinish }: { onFinish: (records: MissionRecord[]) => void }) {
  const [books] = useState<Book[]>(() => pickBooksFromDifferentShelves(COUNT));
  const [records, setRecords] = useState<MissionRecord[]>([]);
  const [wrongs, setWrongs] = useState<Record<string, number>>({});
  const [active, setActive] = useState<Book | null>(null); // 서가를 찾은 책 (선반 단계)
  const [filled, setFilled] = useState<{ gap: number; book: Book } | null>(null);
  const [msg, setMsg] = useState<FeedbackMsg | null>(
    fb('info', '반납 카트에서 책을 하나 골라 알맞은 서가에 끌어다 놓아요.'),
  );
  const [burst, setBurst] = useState(0);
  const later = useLater();

  const doneIds = new Set(records.map((r) => r.bookId));
  const inCart = books.filter((b) => !doneIds.has(b.id) && b.id !== active?.id);
  const w = (b: Book) => wrongs[b.id] ?? 0;

  /** 지금 선반에 꽂혀 있는 책들 (반납 카트의 책은 빼고) */
  const shelfBooks = useMemo(() => (active ? booksOnShelf(kdcMain(active.classNo), books) : []), [active, books]);

  const addWrong = (b: Book) => {
    const n = w(b) + 1;
    setWrongs((m) => ({ ...m, [b.id]: n }));
    return n;
  };

  // ① 서가 찾기
  const dropOnShelf = (b: Book) => (zone: string) => {
    const main = Number(zone.replace('shelf-', ''));
    if (main === kdcMain(b.classNo)) {
      playCorrect();
      setActive(b);
      const s = shelfOf(b);
      setMsg(fb('correct', `맞았어요! ${s.no}번 서가예요. 이제 앞뒤 책을 보고 빈칸(▼)에 꽂아요.`));
      return 'correct';
    }
    playWrong();
    const n = addWrong(b);
    if (n === 1) setMsg(fb('wrong', '다른 서가예요. 다시 해 보세요.'));
    else {
      const ws = SHELVES[main];
      setMsg(fb('hint', `${ws.no}번 서가는 ${ws.from}~${ws.to}번 책을 꽂는 곳이에요. 이 책의 분류번호를 다시 보세요 → ${b.classNo}`));
    }
    return 'wrong';
  };

  // ② 선반의 빈칸에 꽂기
  const dropOnGap = (b: Book) => (zone: string) => {
    const gap = Number(zone.replace('gap-', ''));
    if (gap === correctGapIndex(shelfBooks, b)) {
      playCorrect();
      setBurst((n) => n + 1);
      setFilled({ gap, book: b });
      const next = [...records, { bookId: b.id, hinted: w(b) >= 2 }];
      setRecords(next);
      setMsg(fb('correct', '맞았어요! 제자리에 꽂았어요.'));
      later(() => {
        setActive(null);
        setFilled(null);
        if (next.length === books.length) onFinish(next);
        else setMsg(fb('info', '카트에서 다음 책을 골라요.'));
      }, 1400);
      return 'correct';
    }
    playWrong();
    const n = addWrong(b);
    if (n === 1) setMsg(fb('wrong', '이 자리가 아니에요. 다시 해 보세요.'));
    else setMsg(fb('hint', `앞뒤 책의 기호를 확인해요. ${HINT_TEXT[hintPart(shelfBooks, b)](b)}`));
    return 'wrong';
  };

  const gapHighlight: CallPart[] = active && w(active) >= 2 ? [hintPart(shelfBooks, active)] : [];

  return (
    <DndProvider>
      <div className="mission">
        <Progress records={records} total={books.length} />

        <div className="cart cart--return">
          <span className="cart-label">
            <span aria-hidden="true">🛒</span> 반납 카트 ({inCart.length}권)
          </span>
          <div className="cart-books">
            {active
              ? inCart.map((b) => (
                  <span key={b.id} className="cart-waiting" aria-label={bookLabel(b)}>
                    <BookSpine book={b} size="sm" />
                  </span>
                ))
              : inCart.map((b) => (
                  <Draggable key={b.id} id={b.id} label={bookLabel(b)} onDrop={dropOnShelf(b)}>
                    <BookSpine book={b} highlight={w(b) >= 2 ? ['class'] : []} />
                  </Draggable>
                ))}
          </div>
        </div>

        <Feedback msg={msg} />

        <div className="relative">
          {active ? (
            <div className="shelf-step">
              <div className="cart">
                <span className="cart-label">
                  <span aria-hidden="true">📗</span> 꽂을 책
                </span>
                <div className="cart-books">
                  {!filled && (
                    <Draggable key={active.id} id={active.id} label={bookLabel(active)} onDrop={dropOnGap(active)}>
                      <BookSpine book={active} size="lg" highlight={gapHighlight} />
                    </Draggable>
                  )}
                </div>
              </div>
              <ShelfRow
                key={active.id}
                books={shelfBooks}
                filled={filled}
                highlight={gapHighlight}
                label={`${shelfOf(active).no}번 서가 (${shelfOf(active).from}~${shelfOf(active).to} ${shelfOf(active).name})`}
              />
            </div>
          ) : (
            <ShelfGrid />
          )}
          <Celebrate burst={burst} />
        </div>
      </div>
    </DndProvider>
  );
}
