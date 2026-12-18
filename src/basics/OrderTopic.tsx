import { useState } from 'react';
import Celebrate from '../components/Celebrate';
import { DndProvider, Draggable, DropZone } from '../components/dnd';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { OrderStrip } from '../components/reference';
import type { BasicTopic } from '../data/menu';
import { BASIC_CONSONANTS, BASIC_VOWELS } from '../lib/hangul';
import { shuffleChanged } from '../lib/random';
import { playCorrect, playWrong } from '../lib/sound';
import TopicShell from './TopicShell';

export type OrderKind = 'consonant' | 'vowel' | 'upper' | 'lower';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');

interface OrderConfig {
  all: string[];
  /** 해 보기 문제들 (첫 문제는 PRD 예시) */
  rounds: string[][];
  guides: [string, string, string];
}

const CONFIG: Record<OrderKind, OrderConfig> = {
  consonant: {
    all: BASIC_CONSONANTS,
    rounds: [
      ['ㄷ', 'ㄱ', 'ㄴ'],
      ['ㅂ', 'ㄹ', 'ㅅ', 'ㅁ'],
    ],
    guides: ['한글 자음은 ㄱ부터 ㅎ까지 순서가 있어요.', 'ㄷ, ㄱ, ㄴ 을 순서대로 놓으면 ㄱ, ㄴ, ㄷ 이에요.', '자음을 순서대로 빈칸에 놓아 보세요.'],
  },
  vowel: {
    all: BASIC_VOWELS,
    rounds: [
      ['ㅓ', 'ㅏ', 'ㅑ'],
      ['ㅜ', 'ㅕ', 'ㅣ', 'ㅗ'],
    ],
    guides: ['한글 모음은 ㅏ부터 ㅣ까지 순서가 있어요.', 'ㅓ, ㅏ, ㅑ 를 순서대로 놓으면 ㅏ, ㅑ, ㅓ 예요.', '모음을 순서대로 빈칸에 놓아 보세요.'],
  },
  upper: {
    all: UPPER,
    rounds: [
      ['C', 'A', 'B'],
      ['M', 'K', 'N', 'L'],
    ],
    guides: ['영어 대문자는 A부터 Z까지 순서가 있어요.', 'C, A, B 를 순서대로 놓으면 A, B, C 예요.', '대문자를 순서대로 빈칸에 놓아 보세요.'],
  },
  lower: {
    all: LOWER,
    rounds: [
      ['c', 'a', 'b'],
      ['r', 'p', 's', 'q'],
    ],
    guides: ['영어 소문자도 a부터 z까지 순서가 있어요.', 'c, a, b 를 순서대로 놓으면 a, b, c 예요.', '소문자를 순서대로 빈칸에 놓아 보세요.'],
  },
};

function sorted(all: string[], items: string[]): string[] {
  return [...items].sort((a, b) => all.indexOf(a) - all.indexOf(b));
}

function Example({ cfg }: { cfg: OrderConfig }) {
  const first = cfg.rounds[0];
  return (
    <div className="order-example">
      <OrderStrip items={first} />
      <p className="order-arrow" aria-hidden="true">
        ⬇
      </p>
      <OrderStrip items={sorted(cfg.all, first)} highlight={first} />
    </div>
  );
}

function Round({ cfg, items, onDone }: { cfg: OrderConfig; items: string[]; onDone: () => void }) {
  const answer = sorted(cfg.all, items);
  const [chips] = useState(() => shuffleChanged(items));
  const [placed, setPlaced] = useState<string[]>([]);
  const [msg, setMsg] = useState<FeedbackMsg | null>(null);
  const [burst, setBurst] = useState(0);

  const drop = (chip: string) => (zone: string) => {
    const slot = Number(zone.replace('order-', ''));
    if (answer[slot] === chip) {
      playCorrect();
      setBurst((n) => n + 1);
      const next = [...placed, chip];
      setPlaced(next);
      setMsg(fb('correct', `맞았어요! ${slot + 1}번째는 ${chip}`));
      if (next.length === answer.length) setTimeout(onDone, 900);
      return 'correct' as const;
    }
    playWrong();
    setMsg(fb('wrong', '순서를 다시 생각해 보세요. 위의 순서 띠를 봐도 돼요.'));
    return 'wrong' as const;
  };

  return (
    <DndProvider>
      <div className="practice">
        <OrderStrip items={cfg.all} />
        <div className="chip-tray">
          {chips
            .filter((c) => !placed.includes(c))
            .map((c) => (
              <Draggable key={c} id={c} label={`${c} 글자`} onDrop={drop(c)} className="chip">
                {c}
              </Draggable>
            ))}
        </div>
        <div className="relative">
          <ol className="order-slots">
            {answer.map((a, i) => (
              <li key={a}>
                <DropZone id={`order-${i}`} label={`${i + 1}번째 자리`} reach={10} className="order-slot">
                  <span className="order-slot-num">{i + 1}</span>
                  <span className="order-slot-box">{placed.includes(a) ? a : ''}</span>
                </DropZone>
              </li>
            ))}
          </ol>
          <Celebrate burst={burst} />
        </div>
        <Feedback msg={msg} />
      </div>
    </DndProvider>
  );
}

function Practice({ cfg, done }: { cfg: OrderConfig; done: () => void }) {
  const [idx, setIdx] = useState(0);
  return (
    <div>
      <p className="round-label">
        {idx + 1} / {cfg.rounds.length}
      </p>
      <Round
        key={idx}
        cfg={cfg}
        items={cfg.rounds[idx]}
        onDone={() => (idx + 1 < cfg.rounds.length ? setIdx(idx + 1) : done())}
      />
    </div>
  );
}

export default function OrderTopic({ kind, next }: { kind: OrderKind; next?: BasicTopic }) {
  const cfg = CONFIG[kind];
  return (
    <TopicShell
      next={next}
      guides={cfg.guides}
      learn={<OrderStrip items={cfg.all} />}
      example={<Example cfg={cfg} />}
      practice={(done) => <Practice cfg={cfg} done={done} />}
    />
  );
}
