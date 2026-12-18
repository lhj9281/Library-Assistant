import { useState } from 'react';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable, DropZone } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import type { BasicTopic } from '../data/menu';
import { decompose } from '../lib/hangul';
import { shuffleChanged } from '../lib/random';
import { playCorrect, playWrong } from '../lib/sound';
import TopicShell from './TopicShell';

type Slot = 'cho' | 'jung' | 'jong';
const SLOTS: { slot: Slot; name: string; sub: string }[] = [
  { slot: 'cho', name: '초성', sub: '첫소리' },
  { slot: 'jung', name: '중성', sub: '가운데 소리' },
  { slot: 'jong', name: '종성', sub: '받침' },
];

function Parts({ word }: { word: string }) {
  const j = decompose(word)!;
  return (
    <div className="jamo-equation">
      <span className="jamo-word">{word}</span>
      <span aria-hidden="true">=</span>
      <span className="jamo-tile jamo-tile--cho">{j.cho}</span>
      <span aria-hidden="true">+</span>
      <span className="jamo-tile jamo-tile--jung">{j.jung}</span>
      {j.jong && (
        <>
          <span aria-hidden="true">+</span>
          <span className="jamo-tile jamo-tile--jong">{j.jong}</span>
        </>
      )}
    </div>
  );
}

function Learn() {
  return (
    <div className="jamo-learn">
      <ul className="jamo-slots">
        {SLOTS.map((s) => (
          <li key={s.slot} className={`jamo-slot jamo-slot--${s.slot}`}>
            <strong>{s.name}</strong>
            <span>{s.sub}</span>
          </li>
        ))}
      </ul>
      <p className="tip">한 글자는 첫소리, 가운데 소리, 받침으로 나눌 수 있어요. 받침이 없는 글자도 있어요.</p>
    </div>
  );
}

function Example() {
  return (
    <div className="jamo-learn">
      <Parts word="책" />
      <p className="tip">‘책’은 ㅊ(초성) + ㅐ(중성) + ㄱ(종성)이에요.</p>
      <Parts word="가" />
      <p className="tip">‘가’는 받침(종성)이 없어요.</p>
    </div>
  );
}

const WORDS = ['책', '김'];

function WordRound({ word, onDone }: { word: string; onDone: () => void }) {
  const j = decompose(word)!;
  const [chips] = useState(() =>
    shuffleChanged<{ id: Slot; text: string }>([
      { id: 'cho', text: j.cho },
      { id: 'jung', text: j.jung },
      { id: 'jong', text: j.jong },
    ]),
  );
  const [placed, setPlaced] = useState<Slot[]>([]);
  const [msg, setMsg] = useState<FeedbackMsg | null>(null);
  const [burst, setBurst] = useState(0);

  const drop = (chip: Slot) => (zone: string) => {
    if (zone === `slot-${chip}`) {
      playCorrect();
      setBurst((n) => n + 1);
      const next = [...placed, chip];
      setPlaced(next);
      setMsg(fb('correct', `맞았어요! ${SLOTS.find((s) => s.slot === chip)!.name}이에요.`));
      if (next.length === 3) setTimeout(onDone, 900);
      return 'correct' as const;
    }
    playWrong();
    setMsg(fb('wrong', '다른 자리예요. 다시 해 보세요.'));
    return 'wrong' as const;
  };

  return (
    <DndProvider>
      <div className="practice">
        <p className="question">
          ‘<span className="jamo-word jamo-word--sm">{word}</span>’을 나누어 알맞은 자리에 놓아요.
        </p>
        <div className="chip-tray">
          {chips
            .filter((c) => !placed.includes(c.id))
            .map((c) => (
              <Draggable key={c.id} id={c.id} label={`${c.text} 낱자`} onDrop={drop(c.id)} className="chip">
                {c.text}
              </Draggable>
            ))}
        </div>
        <div className="relative">
          <ul className="jamo-slots">
            {SLOTS.map((s) => (
              <li key={s.slot}>
                <DropZone id={`slot-${s.slot}`} label={`${s.name} 자리`} className={`jamo-slot jamo-slot--${s.slot}`}>
                  <strong>{s.name}</strong>
                  <span>{s.sub}</span>
                  <span className="jamo-slot-box">{placed.includes(s.slot) ? j[s.slot] : '?'}</span>
                </DropZone>
              </li>
            ))}
          </ul>
          <Celebrate burst={burst} />
        </div>
        <Feedback msg={msg} />
      </div>
    </DndProvider>
  );
}

function Practice({ done }: { done: () => void }) {
  const [idx, setIdx] = useState(0);
  return (
    <div>
      <p className="round-label">
        {idx + 1} / {WORDS.length}
      </p>
      <WordRound key={idx} word={WORDS[idx]} onDone={() => (idx + 1 < WORDS.length ? setIdx(idx + 1) : done())} />
    </div>
  );
}

export default function HangulPartsTopic({ next }: { next?: BasicTopic }) {
  return (
    <TopicShell
      next={next}
      guides={[
        '한 글자는 초성, 중성, 종성으로 나눌 수 있어요.',
        "'책'을 ㅊ, ㅐ, ㄱ으로 나누어 볼까요?",
        '낱자를 끌어서 알맞은 자리에 놓아 보세요.',
      ]}
      learn={<Learn />}
      example={<Example />}
      practice={(done) => <Practice done={done} />}
    />
  );
}
