import { useState } from 'react';
import BookSpine, { bookLabel } from '../components/BookSpine';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable, DropZone } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { KdcGrid } from '../components/reference';
import { BOOK_POOL, KDC_CLASSES, kdcVars, pickBooksFromDifferentShelves, type Book } from '../data/books';
import type { BasicTopic } from '../data/menu';
import { kdcMain } from '../lib/callNumber';
import { playCorrect, playWrong } from '../lib/sound';
import TopicShell from './TopicShell';

const EXAMPLE_BOOK = BOOK_POOL.find((b) => b.id === 'b082')!; // 813.6 숲속 작은 집

function Example() {
  return (
    <div className="kdc-example-view">
      <div className="kdc-example-row">
        <BookSpine book={EXAMPLE_BOOK} highlight={['class']} size="lg" />
        <div className="kdc-example-steps">
          <p>
            분류번호 <strong className="mark">8</strong>13.6
          </p>
          <p aria-hidden="true">⬇</p>
          <p>
            맨 앞 숫자가 <strong className="mark">8</strong> → <strong>800번대 문학</strong> <span aria-hidden="true">📖</span>
          </p>
        </div>
      </div>
      <KdcGrid highlight={8} />
    </div>
  );
}

const PRACTICE_COUNT = 4;

function Practice({ done }: { done: () => void }) {
  const [books] = useState<Book[]>(() => pickBooksFromDifferentShelves(PRACTICE_COUNT));
  const [placed, setPlaced] = useState<Record<string, number>>({}); // 책 id → 번호대
  const [msg, setMsg] = useState<FeedbackMsg | null>(null);
  const [burst, setBurst] = useState(0);
  const remaining = books.filter((b) => placed[b.id] === undefined);

  const drop = (book: Book) => (zone: string) => {
    const main = Number(zone.replace('kdc-', ''));
    if (main === kdcMain(book.classNo)) {
      playCorrect();
      setBurst((n) => n + 1);
      const next = { ...placed, [book.id]: main };
      setPlaced(next);
      setMsg(fb('correct', `맞았어요! ${KDC_CLASSES[main].range}번대 ${KDC_CLASSES[main].name} 책이에요.`));
      if (Object.keys(next).length === books.length) setTimeout(done, 900);
      return 'correct' as const;
    }
    playWrong();
    setMsg(fb('wrong', `다시 해 보세요. 분류번호의 맨 앞 숫자를 보세요 → ${book.classNo[0]}`));
    return 'wrong' as const;
  };

  return (
    <DndProvider>
      <div className="practice">
        <p className="question">
          <span className="question-count">
            {books.length - remaining.length} / {books.length}
          </span>
          책을 알맞은 번호대에 끌어다 놓아요.
        </p>
        <div className="book-tray">
          {remaining.map((b) => (
            <Draggable key={b.id} id={b.id} label={bookLabel(b)} onDrop={drop(b)}>
              <BookSpine book={b} highlight={['class']} />
            </Draggable>
          ))}
        </div>
        <p className="tip">책을 끌어서 놓거나, 책을 누른 다음 번호대를 눌러도 돼요.</p>
        <Feedback msg={msg} />
        <div className="relative">
          <ul className="kdc-grid kdc-grid--drop">
            {KDC_CLASSES.map((k) => (
              <li key={k.main}>
                <DropZone
                  id={`kdc-${k.main}`}
                  label={`${k.range}번대 ${k.name}, ${k.colorName}색`}
                  reach={6}
                  className="kdc-card"
                  style={kdcVars(k.main)}
                >
                  <span className="kdc-color">{k.colorName}</span>
                  <span className="kdc-emoji" aria-hidden="true">
                    {k.emoji}
                  </span>
                  <span className="kdc-range">{k.range}</span>
                  <span className="kdc-name">{k.name}</span>
                  <span className="kdc-placed">
                    {books
                      .filter((b) => placed[b.id] === k.main)
                      .map((b) => (
                        <span key={b.id} className="mini-book" style={{ background: b.color }}>
                          {b.classNo}
                        </span>
                      ))}
                  </span>
                </DropZone>
              </li>
            ))}
          </ul>
          <Celebrate burst={burst} />
        </div>
      </div>
    </DndProvider>
  );
}

export default function KdcTopic({ next }: { next?: BasicTopic }) {
  return (
    <TopicShell
      next={next}
      guides={[
        '도서관 책은 주제에 따라 10개 번호대로 나뉘어요. 번호대마다 색깔도 달라요.',
        '분류번호의 맨 앞 숫자를 보면 번호대를 알 수 있어요.',
        '책의 분류번호를 보고 알맞은 번호대에 놓아 보세요.',
      ]}
      learn={<KdcGrid />}
      example={<Example />}
      practice={(done) => <Practice done={done} />}
    />
  );
}
