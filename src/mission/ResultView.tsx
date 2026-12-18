import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Celebrate from '../components/Celebrate';
import GuideBubble from '../components/GuideBubble';
import MonsterReward from '../components/MonsterReward';
import { playComplete } from '../lib/sound';
import type { MissionRecord } from './common';

/** 결과: 정리한 총 권수 = 혼자 정리한 책 + 힌트를 보고 정리한 책 */
export default function ResultView({
  records,
  stage,
  onRetry,
}: {
  records: MissionRecord[];
  stage: 1 | 2 | 3;
  onRetry: () => void;
}) {
  const total = records.length;
  const alone = records.filter((r) => !r.hinted).length;
  const hinted = total - alone;
  const sentence = `${total}권을 정리했어요. 혼자 ${alone}권, 힌트를 보고 ${hinted}권을 정리했어요.`;

  useEffect(() => {
    playComplete();
  }, []);

  return (
    <div className="result">
      <Celebrate burst={1} />
      <p className="result-title">
        <span aria-hidden="true">🎉</span> 미션 완료!
      </p>
      <MonsterReward from={`mission:${stage}`} />
      <GuideBubble who={2} read={sentence}>
        {sentence}
      </GuideBubble>

      <dl className="result-stats">
        <div className="result-stat">
          <dt>
            <span aria-hidden="true">📚</span> 정리한 책
          </dt>
          <dd>{total}권</dd>
        </div>
        <div className="result-stat result-stat--alone">
          <dt>
            <span aria-hidden="true">⭐</span> 혼자 정리
          </dt>
          <dd>{alone}권</dd>
        </div>
        <div className="result-stat result-stat--hint">
          <dt>
            <span aria-hidden="true">💡</span> 힌트 보고 정리
          </dt>
          <dd>{hinted}권</dd>
        </div>
      </dl>

      <div className="result-actions">
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          <span aria-hidden="true">🔁</span> 다시 하기
        </button>
        <Link to="/mission" className="btn btn-ghost">
          <span aria-hidden="true">📋</span> 단계 선택
        </Link>
        {stage < 3 && (
          <Link to={`/mission/${stage + 1}`} className="btn btn-primary">
            {stage + 1}단계 하러 가기 <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </div>
  );
}
