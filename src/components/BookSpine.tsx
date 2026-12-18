import { KDC_CLASSES, type Book } from '../data/books';
import { kdcMain, type CallPart } from '../lib/callNumber';

/** 책등 라벨 한 줄 한 줄 (분류기호 / 도서기호 / v. / c.) */
export function labelLines(b: Pick<Book, 'classNo' | 'author' | 'vol' | 'copy'>): { part: CallPart; text: string }[] {
  const lines: { part: CallPart; text: string }[] = [
    { part: 'class', text: b.classNo },
    { part: 'author', text: b.author },
  ];
  if (b.vol) lines.push({ part: 'vol', text: `v.${b.vol}` });
  if (b.copy) lines.push({ part: 'copy', text: `c.${b.copy}` });
  return lines;
}

export function bookLabel(b: Book): string {
  return `${b.title}, 청구기호 ${labelLines(b)
    .map((l) => l.text)
    .join(' ')}, ${KDC_CLASSES[kdcMain(b.classNo)].colorName}색 띠`;
}

/** 세워 꽂힌 책 모양: 위쪽 세로 제목 + 아래쪽 흰 라벨 */
export default function BookSpine({
  book,
  highlight = [],
  size = 'md',
}: {
  book: Book;
  highlight?: CallPart[];
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <span className={`spine spine--${size}`} style={{ background: book.color }}>
      <span className="spine-title">{book.title}</span>
      {/* 번호대 색띠: 실제 도서관처럼 라벨 위에 붙은 색 테이프 */}
      <span
        className="spine-band"
        style={{ background: KDC_CLASSES[kdcMain(book.classNo)].color }}
        title={`${KDC_CLASSES[kdcMain(book.classNo)].colorName}색 띠`}
      />
      <span className="spine-label">
        {labelLines(book).map((l) => (
          <span key={l.part} className={highlight.includes(l.part) ? 'spine-line is-hl' : 'spine-line'}>
            {l.text}
          </span>
        ))}
      </span>
    </span>
  );
}
