/** 정답·오답·힌트 안내. 색과 함께 항상 아이콘과 글자로 알려 줍니다. */
export type FeedbackKind = 'correct' | 'wrong' | 'hint' | 'info';

export interface FeedbackMsg {
  kind: FeedbackKind;
  text: string;
  /** 같은 문장이 반복돼도 다시 나타나도록 바꾸는 값 */
  key?: number;
}

const ICON: Record<FeedbackKind, string> = {
  correct: '⭕',
  wrong: '❌',
  hint: '💡',
  info: '👉',
};

export default function Feedback({ msg }: { msg: FeedbackMsg | null }) {
  if (!msg) return <div className="feedback-slot" aria-live="polite" />;
  return (
    <div className="feedback-slot" aria-live="polite">
      <p key={msg.key} className={`feedback feedback--${msg.kind}`}>
        <span aria-hidden="true">{ICON[msg.kind]}</span> {msg.text}
      </p>
    </div>
  );
}

let seq = 0;
export function fb(kind: FeedbackKind, text: string): FeedbackMsg {
  seq += 1;
  return { kind, text, key: seq };
}
