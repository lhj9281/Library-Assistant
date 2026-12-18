// 2단계 책 순서 맞추기: 5권, 앞뒤 책과 청구기호를 비교해 알맞은 빈칸에 꽂기
// 힌트: 첫 오답은 재시도 안내, 같은 책의 두 번째 오답부터 비교할 부분을 강조합니다.
import { useState } from 'react';
import BookSpine, { bookLabel } from '../components/BookSpine';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { ORDER_SCENARIOS, type Book, type OrderScenario } from '../data/books';
import { correctGapIndex, hintPart, type CallPart } from '../lib/callNumber';
import { shuffle } from '../lib/random';
import { playCorrect, playWrong } from '../lib/sound';
import { Progress, ShelfRow, useLater, type MissionRecord } from './common';

const COUNT = 5;

export const HINT_TEXT: Record<CallPart, (b: Book) => string> = {
  class: (b) => `분류번호를 소수점 아래까지 앞뒤 책과 비교해 보세요. 이 책은 ${b.classNo}`,
  author: (b) => `분류번호가 같은 책이 있어요. 도서기호 ${b.author}의 성 → 번호 → 자음 순서로 비교해 보세요.`,
  vol: (b) => `분류번호와 도서기호가 같아요. v. 숫자를 비교해 보세요. 이 책은 v.${b.vol ?? 1}`,
  copy: (b) => `같은 책이에요. c. 숫자를 비교해 보세요. 이 책은 c.${b.copy ?? 1}`,
};

export default function Stage2({ onFinish }: { onFinish: (records: MissionRecord[]) => void }) {
  const [scenarios] = useState<OrderScenario[]>(() => shuffle(ORDER_SCENARIOS).slice(0, COUNT));
  const [idx, setIdx] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const [records, setRecords] = useState<MissionRecord[]>([]);
  const [filled, setFilled] = useState<{ gap: number; book: Book } | null>(null);
  const [msg, setMsg] = useState<FeedbackMsg | null>(fb('info', '앞뒤 책의 청구기호를 보고 알맞은 빈칸(▼)에 꽂아요.'));
  const [burst, setBurst] = useState(0);
  const later = useLater();

  const sc = scenarios[idx];
  const answer = correctGapIndex(sc.shelf, sc.target);
  const hinted = wrongs >= 2;
  const part = hintPart(sc.shelf, sc.target);
  const highlight: CallPart[] = hinted ? [part] : [];

  const onDrop = (zone: string) => {
    const gap = Number(zone.replace('gap-', ''));
    if (gap === answer) {
      playCorrect();
      setBurst((n) => n + 1);
      setFilled({ gap, book: sc.target });
      const next = [...records, { bookId: sc.target.id, hinted }];
      setRecords(next);
      setMsg(fb('correct', '맞았어요! 순서에 맞게 꽂았어요.'));
      later(() => {
        if (next.length === scenarios.length) onFinish(next);
        else {
          setIdx((i) => i + 1);
          setWrongs(0);
          setFilled(null);
          setMsg(fb('info', '다음 책이에요. 앞뒤 책과 비교해 보세요.'));
        }
      }, 1400);
      return 'correct';
    }
    playWrong();
    const w = wrongs + 1;
    setWrongs(w);
    if (w === 1) setMsg(fb('wrong', '이 자리가 아니에요. 다시 해 보세요.'));
    else setMsg(fb('hint', HINT_TEXT[part](sc.target)));
    return 'wrong';
  };

  return (
    <DndProvider>
      <div className="mission">
        <Progress records={records} total={scenarios.length} />

        <div className="cart">
          <span className="cart-label">
            <span aria-hidden="true">📗</span> 꽂을 책
          </span>
          <div className="cart-books">
            {!filled && (
              <Draggable key={sc.target.id} id={sc.target.id} label={bookLabel(sc.target)} onDrop={onDrop}>
                <BookSpine book={sc.target} size="lg" highlight={highlight} />
              </Draggable>
            )}
          </div>
        </div>

        <Feedback msg={msg} />

        <div className="relative">
          <ShelfRow key={sc.id} books={sc.shelf} filled={filled} highlight={highlight} label="서가 한 칸" />
          <Celebrate burst={burst} />
        </div>
      </div>
    </DndProvider>
  );
}
