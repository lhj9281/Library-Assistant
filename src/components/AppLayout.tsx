import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { playIntroOnce } from '../lib/sound';
import SoundToggle from './SoundToggle';

export default function AppLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  // 앱을 시작할 때 안내 음성 한 번
  useEffect(() => {
    playIntroOnce();
  }, []);

  return (
    <div className="app">
      {/* 첫 화면은 히어로가 제목 역할을 하므로 상단 막대를 숨깁니다. */}
      {!isHome && (
        <header className="app-header">
          <Link to="/" className="btn btn-ghost home-link" aria-label="첫 화면으로">
            <span aria-hidden="true">🏠</span> 첫 화면
          </Link>
          <span className="header-right">
            <Link to="/monsters" className="header-monsters" aria-label="몬스터 도감">
              <span aria-hidden="true">🐾</span>
              <span className="header-monsters-text"> 도감</span>
            </Link>
            <SoundToggle />
            <span className="practice-badge">연습용</span>
          </span>
        </header>
      )}
      <main className={isHome ? 'app-main app-main--home' : 'app-main'}>
        <Outlet />
      </main>
    </div>
  );
}
