import { useMemo, useState } from 'react';
import Celebrate from '../components/Celebrate';
import Feedback, { fb, type FeedbackMsg } from '../components/Feedback';
import { BigLabel, LabelAnnotated, PART_INFO, type LabelLine } from '../components/reference';
import type { BasicTopic } from '../data/menu';
import type { CallPart } from '../lib/callNumber';
import { shuffle } from '../lib/random';
import { playCorrect, playWrong } from '../lib/sound';
import TopicShell from './TopicShell';

const LEARN_LABEL: LabelLine[] = [
  { part: 'class', text: '813.6' },
  { part: 'author', text: '김78ㅅ' },
  { part: 'vol', text: 'v.2' },
  { part: 'copy', text: 'c.2' },
];

const PRACTICE_LABEL: LabelLine[] = [
  { part: 'class', text: '375.1' },
  { part: 'author', text: '이42ㅎ' },
  { part: 'vol', text: 'v.1' },
  { part: 'copy', text: 'c.3' },
];

/** ① 라벨의 줄을 눌러 뜻 알아보기 */
function Learn() {
  const [picked, setPicked] = useState<CallPart | null>(null);
  const info = picked ? PART_INFO[picked] : null;
  return (
    <div className="learn-label">
      <BigLabel lines={LEARN_LABEL} onPick={setPicked} picked={picked} />
      <div className="part-info" aria-live="polite">
        {info ? (
          <>
            <p className="part-info-name" style={{ color: info.color }}>
              {info.name}
            </p>
            <p>{info.desc}</p>
          </>
        ) : (
          <p className="part-info-empty">
            <span aria-hidden="true">👈</span> 라벨의 글자를 눌러 보세요.
          </p>
        )}
      </div>
    </div>
  );
}

/** ③ "○○기호를 눌러 보세요" 4문제 */
function Practice({ done }: { done: () => void }) {
  const order = useMemo(() => shuffle<CallPart>(['class', 'author', 'vol', 'copy']), []);
  const [q, setQ] = useState(0);
  const [msg, setMsg] = useState<FeedbackMsg | null>(null);
  const [shake, setShake] = useState(0);
  const [burst, setBurst] = useState(0);
  const [solved, setSolved] = useState<CallPart[]>([]);
  const [locked, setLocked] = useState(false);
  const target = order[q];

  const pick = (part: CallPart) => {
    if (locked) return;
    if (part === target) {
      playCorrect();
      setLocked(true);
      setBurst((b) => b + 1);
      setSolved((s) => [...s, part]);
      setMsg(fb('correct', `맞았어요! ${PART_INFO[part].name}예요.`));
      if (q + 1 >= order.length) setTimeout(done, 900);
      else
        setTimeout(() => {
          setQ(q + 1);
          setLocked(false);
        }, 700);
    } else {
      playWrong();
      setShake((s) => s + 1);
      setMsg(fb('wrong', `그건 ${PART_INFO[part].name}예요. 다시 해 보세요.`));
    }
  };

  return (
    <div className="practice">
      <p className="question">
        <span className="question-count">
          {q + 1} / {order.length}
        </span>
        <strong style={{ color: PART_INFO[target].color }}>{PART_INFO[target].name}</strong>를 눌러 보세요.
      </p>
      <div className="relative">
        <BigLabel lines={PRACTICE_LABEL} onPick={pick} highlight={solved} shake={shake} />
        <Celebrate burst={burst} />
      </div>
      <Feedback msg={msg} />
    </div>
  );
}

export default function CallNumberTopic({ next }: { next?: BasicTopic }) {
  return (
    <TopicShell
      next={next}
      guides={[
        '책등 아래 라벨이 청구기호예요. 책의 주소예요. 글자를 눌러 보세요.',
        '청구기호는 네 부분으로 되어 있어요.',
        '말하는 기호를 라벨에서 찾아 눌러 보세요.',
      ]}
      learn={<Learn />}
      example={<LabelAnnotated lines={LEARN_LABEL} />}
      practice={(done) => <Practice done={done} />}
    />
  );
}
