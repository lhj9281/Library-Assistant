// 1단계 서가 찾기: 책 3권을 분류번호에 맞는 번호대 서가에 꽂기
// 힌트: 첫 오답 직후 분류번호를 강조하고 어떤 번호대를 볼지 알려 줍니다.
import { useState } from 'react';
import BookSpine, { bookLabel } from '../components/BookSpine';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { pickBooksFromDifferentShelves, shelfOf, SHELVES, type Book } from '../data/books';
import { kdcMain } from '../lib/callNumber';
import { playCorrect, playWrong } from '../lib/sound';
import { Progress, ShelfGrid, useLater, type MissionRecord } from './common';

const COUNT = 3;

export default function Stage1({ onFinish }: { onFinish: (records: MissionRecord[]) => void }) {
  const [books] = useState<Book[]>(() => pickBooksFromDifferentShelves(COUNT));
  const [idx, setIdx] = useState(0);
  const [wrongs, setWrongs] = useState(0); // 지금 책의 오답 수
  const [records, setRecords] = useState<MissionRecord[]>([]);
  const [placed, setPlaced] = useState<Record<number, Book[]>>({});
  const [justPlaced, setJustPlaced] = useState(false);
  const [msg, setMsg] = useState<FeedbackMsg | null>(fb('info', '책등의 분류번호를 읽고 알맞은 서가에 꽂아요.'));
  const [burst, setBurst] = useState(0);
  const later = useLater();

  const book = books[idx];
  const hinted = wrongs >= 1;

  const onDrop = (zone: string) => {
    const main = Number(zone.replace('shelf-', ''));
    if (main === kdcMain(book.classNo)) {
      playCorrect();
      setBurst((n) => n + 1);
      setJustPlaced(true);
      setPlaced((p) => ({ ...p, [main]: [...(p[main] ?? []), book] }));
      const next = [...records, { bookId: book.id, hinted }];
      setRecords(next);
      const s = shelfOf(book);
      setMsg(fb('correct', `맞았어요! ${s.no}번 서가(${s.from}~${s.to})에 꽂았어요.`));
      later(() => {
        if (next.length === books.length) onFinish(next);
        else {
          setIdx((i) => i + 1);
          setWrongs(0);
          setJustPlaced(false);
          setMsg(fb('info', '다음 책이에요. 분류번호를 읽어 보세요.'));
        }
      }, 1300);
      return 'correct';
    }
    playWrong();
    setWrongs((w) => w + 1);
    const d = kdcMain(book.classNo);
    const s = SHELVES[d];
    setMsg(fb('hint', `다른 서가예요. 분류번호 ${book.classNo}의 맨 앞 숫자를 보세요 → ${d}. ${s.from}~${s.to}번 서가를 찾아요.`));
    return 'wrong';
  };

  return (
    <DndProvider>
      <div className="mission">
        <Progress records={records} total={books.length} />

        <div className="cart">
          <span className="cart-label">
            <span aria-hidden="true">🛒</span> 꽂을 책
          </span>
          <div className="cart-books">
            {!justPlaced && (
              <Draggable key={book.id} id={book.id} label={bookLabel(book)} onDrop={onDrop}>
                <BookSpine book={book} size="lg" highlight={hinted ? ['class'] : []} />
              </Draggable>
            )}
          </div>
        </div>

        <Feedback msg={msg} />

        <div className="relative">
          <ShelfGrid placed={placed} />
          <Celebrate burst={burst} />
        </div>
      </div>
    </DndProvider>
  );
}
