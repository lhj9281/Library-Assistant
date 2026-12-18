import { Link } from 'react-router-dom';
import GuideBubble from '../components/GuideBubble';
import IconTileView from '../components/IconTileView';
import { BASIC_TOPICS } from '../data/menu';

export default function BasicsPage() {
  const first = BASIC_TOPICS[0];

  return (
    <section className="page">
      <h1 className="page-title">
        <span aria-hidden="true">🔤 </span>청구기호 익히기
      </h1>

      <GuideBubble who={1}>하나씩 차근차근 배워 봐요!</GuideBubble>

      {/* 첫 항목부터 안내 */}
      <Link to={`/basics/${first.id}`} className="btn btn-primary btn-start">
        <span aria-hidden="true">▶</span> 처음부터 시작하기
      </Link>

      {/* 각 항목을 개별적으로 열 수 있음 */}
      <ol className="list-grid">
        {BASIC_TOPICS.map((topic, i) => (
          <li key={topic.id}>
            <Link to={`/basics/${topic.id}`} className="list-card">
              <IconTileView tile={topic} badge={String(i + 1)} />
              <span className="list-text">
                <span className="list-title">{topic.title}</span>
                <span className="list-desc">{topic.summary}</span>
              </span>
              <span className="list-arrow" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
