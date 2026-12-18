import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import BackLink from '../components/BackLink';
import GuideBubble from '../components/GuideBubble';
import IconTileView from '../components/IconTileView';
import { MISSION_STAGES } from '../data/menu';
import type { MissionRecord } from '../mission/common';
import ResultView from '../mission/ResultView';
import ReviewSheet from '../mission/ReviewSheet';
import Stage1 from '../mission/Stage1';
import Stage2 from '../mission/Stage2';
import Stage3 from '../mission/Stage3';
import NotFoundPage from './NotFoundPage';

const STAGES = { 1: Stage1, 2: Stage2, 3: Stage3 } as const;

function StageRunner({ stage }: { stage: 1 | 2 | 3 }) {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<MissionRecord[] | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const closeReview = useCallback(() => setReviewOpen(false), []);
  const Stage = STAGES[stage];

  if (result) {
    return (
      <ResultView
        records={result}
        stage={stage}
        onRetry={() => {
          setResult(null);
          setRound((r) => r + 1);
        }}
      />
    );
  }

  return (
    <>
      <button type="button" className="btn btn-ghost review-btn" onClick={() => setReviewOpen(true)}>
        <span aria-hidden="true">📘</span> 기초 다시 보기
      </button>
      {/* 기초 다시 보기는 위에 덮는 창이라 미션 진행(현재 책, 완료 권수, 시도 횟수)이 그대로 유지됩니다. */}
      <Stage key={round} onFinish={setResult} />
      {reviewOpen && <ReviewSheet stage={stage} onClose={closeReview} />}
    </>
  );
}

export default function MissionStagePage() {
  const { stage } = useParams();
  const info = MISSION_STAGES.find((s) => String(s.stage) === stage);
  if (!info) return <NotFoundPage />;

  return (
    <section className="page tone-mission">
      <BackLink to="/mission" label="단계 선택" />

      <div className="title-row">
        <IconTileView tile={info} />
        <div>
          <p className="step-label">
            {info.stage}단계 · <span aria-hidden="true">📘</span> {info.count}권
          </p>
          <h1 className="page-title">{info.title}</h1>
        </div>
      </div>

      <GuideBubble who={2}>{info.summary}</GuideBubble>

      <StageRunner key={info.stage} stage={info.stage} />
    </section>
  );
}
