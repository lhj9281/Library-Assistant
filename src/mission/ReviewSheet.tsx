import { useEffect, useRef } from 'react';
import { KdcGrid, LabelAnnotated, OrderStrip } from '../components/reference';
import { BASIC_CONSONANTS, BASIC_VOWELS } from '../lib/hangul';

/**
 * '기초 다시 보기': 미션 화면 위에 열리는 설명 창.
 * 미션 화면을 떠나지 않으므로 닫으면 현재 책·완료 권수·시도 횟수가 그대로 남아 있습니다.
 */
export default function ReviewSheet({ stage, onClose }: { stage: 1 | 2 | 3; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const showKdc = stage === 1 || stage === 3;
  const showOrder = stage === 2 || stage === 3;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="기초 다시 보기" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>
            <span aria-hidden="true">📘</span> 기초 다시 보기
          </h2>
          <button ref={closeRef} type="button" className="btn btn-primary" onClick={onClose}>
            닫고 계속하기 <span aria-hidden="true">✕</span>
          </button>
        </div>

        {showKdc && (
          <section className="sheet-section">
            <h3>한국십진분류표(KDC)</h3>
            <p>분류번호의 맨 앞 숫자를 보고 번호대를 찾아요. 813.6 → 800번대 문학</p>
            <KdcGrid />
          </section>
        )}

        {showOrder && (
          <>
            <section className="sheet-section">
              <h3>청구기호 읽기</h3>
              <LabelAnnotated
                lines={[
                  { part: 'class', text: '813.6' },
                  { part: 'author', text: '김78ㅅ' },
                  { part: 'vol', text: 'v.2' },
                  { part: 'copy', text: 'c.2' },
                ]}
              />
            </section>
            <section className="sheet-section">
              <h3>꽂는 순서</h3>
              <ol className="sheet-steps">
                <li>
                  <strong>분류번호</strong>를 소수점 아래까지 비교해요. 813.6 → 813.62 → 813.7
                </li>
                <li>
                  분류번호가 같으면 <strong>도서기호</strong>의 성(글자 순서) → 번호(작은 수부터) → 제목 자음 순서로 비교해요.
                </li>
                <li>
                  그래도 같으면 <strong>v.</strong> 숫자, 그다음 <strong>c.</strong> 숫자가 작은 책이 앞이에요.
                </li>
              </ol>
              <p>자음 순서</p>
              <OrderStrip items={BASIC_CONSONANTS} />
              <p>모음 순서</p>
              <OrderStrip items={BASIC_VOWELS} />
            </section>
          </>
        )}
      </div>
    </div>
  );
}
