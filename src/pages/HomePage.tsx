import { Link } from 'react-router-dom';
import TypingTitle from '../components/TypingTitle';
import { MONSTERS } from '../data/monsters';
import { useCollection } from '../lib/collection';

export default function HomePage() {
  const collected = useCollection();
  const count = MONSTERS.filter((m) => collected.includes(m.id)).length;

  return (
    <section className="home">
      {/* 히어로: 제목(글자) + 도서관·사서보조 그림 */}
      <header className="hero">
        <div className="hero-text">
          <TypingTitle />
          <p className="hero-desc">
            <span aria-hidden="true">📖</span> 청구기호를 읽고, 책을 제자리에 꽂아요.
          </p>
        </div>
        <div className="hero-art" role="img" aria-label="도서관에서 책을 정리하는 사서보조 두 사람" />
        <span className="practice-badge hero-badge">연습용</span>
      </header>

      <h2 className="home-question">무엇을 할까요?</h2>

      <div className="home-menu">
        <Link to="/basics" className="home-card home-card--basics">
          <span className="home-card-icon home-card-icon--label" aria-hidden="true" />
          <span className="home-card-text">
            <span className="home-card-title">청구기호 익히기</span>
            <span className="home-card-desc">책등의 숫자와 글자를 읽어요.</span>
          </span>
          <span className="home-card-arrow" aria-hidden="true">→</span>
        </Link>
        <Link to="/mission" className="home-card home-card--mission">
          <span className="home-card-icon home-card-icon--cart" aria-hidden="true" />
          <span className="home-card-text">
            <span className="home-card-title">도서 정리 미션</span>
            <span className="home-card-desc">책을 끌어다 알맞은 자리에 꽂아요.</span>
          </span>
          <span className="home-card-arrow" aria-hidden="true">→</span>
        </Link>
      </div>

      <Link to="/monsters" className="home-monsters">
        <span aria-hidden="true">🐾</span> 몬스터 도감
        <span className="home-monsters-count">
          {count} / {MONSTERS.length}
        </span>
      </Link>
    </section>
  );
}
