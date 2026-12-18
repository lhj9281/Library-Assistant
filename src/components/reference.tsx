// 기초 학습과 '기초 다시 보기'에서 함께 쓰는 설명 조각들
import { KDC_CLASSES, kdcVars } from '../data/books';
import type { CallPart } from '../lib/callNumber';

export const PART_INFO: Record<CallPart, { name: string; short: string; desc: string; color: string }> = {
  class: {
    name: '분류기호',
    short: '책의 주제 번호',
    desc: '책의 주제를 나타내는 번호예요. 813.6 처럼 소수점이 있으면 소수점 아래까지 읽어요.',
    color: '#2f6b4f',
  },
  author: {
    name: '도서기호',
    short: '지은이와 제목',
    desc: '지은이 성(김), 번호(78), 책 제목의 첫 자음(ㅅ)으로 만들어요.',
    color: '#2a5aa8',
  },
  vol: {
    name: '권차기호',
    short: '몇 번째 권',
    desc: 'v. 다음 숫자는 몇 번째 권인지 알려 줘요. v.2 는 2권이에요.',
    color: '#a8560f',
  },
  copy: {
    name: '복본기호',
    short: '같은 책 몇 번째',
    desc: '똑같은 책이 여러 권 있을 때 c. 다음 숫자로 구분해요. c.2 는 두 번째 책이에요.',
    color: '#a8345f',
  },
};

export interface LabelLine {
  part: CallPart;
  text: string;
}

/** 크게 보여 주는 책등 라벨. onPick 이 있으면 줄마다 누를 수 있습니다. */
export function BigLabel({
  lines,
  onPick,
  picked,
  highlight = [],
  shake,
}: {
  lines: LabelLine[];
  onPick?: (part: CallPart) => void;
  picked?: CallPart | null;
  highlight?: CallPart[];
  shake?: number;
}) {
  return (
    <div className={shake ? 'big-label is-shake' : 'big-label'} key={shake}>
      {lines.map((l) => {
        const cls = ['big-label-line', picked === l.part && 'is-picked', highlight.includes(l.part) && 'is-hl']
          .filter(Boolean)
          .join(' ');
        return onPick ? (
          <button key={l.part} type="button" className={cls} onClick={() => onPick(l.part)}>
            {l.text}
          </button>
        ) : (
          <span key={l.part} className={cls}>
            {l.text}
          </span>
        );
      })}
    </div>
  );
}

/** 라벨 줄마다 이름표를 붙인 예시 */
export function LabelAnnotated({ lines }: { lines: LabelLine[] }) {
  return (
    <div className="label-annotated">
      <BigLabel lines={lines} />
      <ul className="label-notes">
        {lines.map((l) => (
          <li key={l.part} style={{ borderColor: PART_INFO[l.part].color }}>
            <strong style={{ color: PART_INFO[l.part].color }}>
              {l.text} → {PART_INFO[l.part].name}
            </strong>
            <span>{PART_INFO[l.part].desc}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** KDC 10개 번호대 표 */
export function KdcGrid({ highlight }: { highlight?: number }) {
  return (
    <ul className="kdc-grid">
      {KDC_CLASSES.map((k) => (
        <li key={k.main} className={highlight === k.main ? 'kdc-card is-hl' : 'kdc-card'} style={kdcVars(k.main)}>
          <span className="kdc-color" title={`${k.colorName}색`}>
            {k.colorName}
          </span>
          <span className="kdc-emoji" aria-hidden="true">
            {k.emoji}
          </span>
          <span className="kdc-range">{k.range}</span>
          <span className="kdc-name">{k.name}</span>
          <span className="kdc-example">{k.example}</span>
        </li>
      ))}
    </ul>
  );
}

/** 글자 순서 띠: ㄱ → ㄴ → ㄷ … */
export function OrderStrip({ items, highlight = [] }: { items: string[]; highlight?: string[] }) {
  return (
    <ol className="order-strip">
      {items.map((t) => (
        <li key={t} className={highlight.includes(t) ? 'order-chip is-hl' : 'order-chip'}>
          {t}
        </li>
      ))}
    </ol>
  );
}
