import { Link } from 'react-router-dom';
import GuideBubble from '../components/GuideBubble';
import IconTileView from '../components/IconTileView';
import { MISSION_STAGES } from '../data/menu';

export default function MissionPage() {
  return (
    <section className="page">
      <h1 className="page-title">
        <span aria-hidden="true">📚 </span>도서 정리 미션
      </h1>

      <GuideBubble who={2}>어느 단계부터 해 볼까요? 골라 보세요!</GuideBubble>

      {/* 1~3단계를 모두 보여 주고 원하는 단계로 바로 들어감 */}
      <ol className="list-grid list-grid--single">
        {MISSION_STAGES.map((s) => (
          <li key={s.stage}>
            <Link to={`/mission/${s.stage}`} className="list-card list-card--stage">
              <IconTileView tile={s} badge={`${s.stage}단계`} />
              <span className="list-text">
                <span className="list-title">{s.title}</span>
                <span className="list-desc">{s.summary}</span>
              </span>
              <span className="list-count">
                <span aria-hidden="true">📘</span> {s.count}권
              </span>
              <span className="list-arrow" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
