import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { MONSTERS, monsterFor, type Monster } from '../data/monsters';
import { collect, isCollected, useCollection } from '../lib/collection';
import { playBounce, playMeet, playThrow, playTick } from '../lib/sound';
import BookCapsule from './BookCapsule';
import Celebrate from './Celebrate';
import MonsterArt from './MonsterArt';

type Phase = 'appear' | 'ready' | 'flying' | 'absorb' | 'shake' | 'miss' | 'caught';

/**
 * 미션 성공 보상: 잡기 미니게임
 * 풀숲에 몬스터가 나타나 좌우로 움직이고, 책 캡슐을 눌러(자동 조준) 또는 끌어서 던져 잡습니다.
 * 누르기는 항상 맞고, 끌어 던지기는 빗나갈 수 있지만 몇 번이든 다시 던질 수 있어요.
 */
export default function MonsterReward({ from }: { from: string }) {
  const monster = monsterFor(from);
  if (!monster) return null;
  return <CatchGame monster={monster} />;
}

function CatchGame({ monster }: { monster: Monster }) {
  // 화면에 처음 나왔을 때 이미 도감에 있었는지 (잡은 뒤에도 바뀌지 않게)
  const [isNew] = useState(() => !isCollected(monster.id));
  const [phase, setPhase] = useState<Phase>('appear');
  const [burst, setBurst] = useState(0);
  const count = useCollection().length;

  const sceneRef = useRef<HTMLDivElement>(null);
  const wanderRef = useRef<HTMLDivElement>(null);
  const monRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; moved: boolean } | null>(null);

  // 화면을 떠나면 예약해 둔 동작 취소
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => {
    later(() => setPhase('ready'), 1300);
  }, [later]);

  /** 장면 기준 좌표 */
  const sceneBox = () => sceneRef.current!.getBoundingClientRect();
  const centerOf = (el: Element) => {
    const s = sceneBox();
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top, w: r.width };
  };

  const setWander = (paused: boolean) => wanderRef.current?.classList.toggle('is-paused', paused);

  /** 캡슐을 처음 자리로 */
  const resetCapsule = () => {
    const el = capRef.current;
    if (!el) return;
    el.style.transition = '';
    el.style.left = '';
    el.style.top = '';
    el.style.opacity = '';
    el.style.transform = '';
  };

  /** from → to 로 포물선을 그리며 날아감 */
  const fly = (from: { x: number; y: number }, to: { x: number; y: number }, done: () => void) => {
    const el = capRef.current!;
    el.style.transform = '';
    el.style.left = `${from.x}px`;
    el.style.top = `${from.y}px`;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    playThrow();
    const anim = el.animate(
      [
        { transform: 'translate(-50%, -50%) translate(0, 0) rotate(0deg)' },
        { transform: `translate(-50%, -50%) translate(${dx / 2}px, ${dy / 2 - 90}px) rotate(360deg)` },
        { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) rotate(720deg)` },
      ],
      { duration: 650, easing: 'cubic-bezier(.3,.6,.4,1)' },
    );
    anim.onfinish = () => {
      el.style.left = `${to.x}px`;
      el.style.top = `${to.y}px`;
      anim.cancel();
      done();
    };
  };

  /** 맞았을 때: 몬스터가 빛나며 캡슐 속으로 → 캡슐이 땅에 떨어져 3번 흔들림 → 잡았다! */
  const onHit = () => {
    setPhase('absorb');
    later(() => {
      const el = capRef.current!;
      el.style.transition = 'top 0.35s ease-in';
      el.style.top = `${sceneBox().height - 58}px`;
      setPhase('shake');
      [450, 1150, 1850].forEach((ms) => later(playTick, ms));
      later(() => {
        collect(monster.id);
        playMeet();
        setBurst((b) => b + 1);
        setPhase('caught');
      }, 2500);
    }, 600);
  };

  /** 빗나갔을 때: 통 튀고 돌아옴 */
  const onMiss = () => {
    setPhase('miss');
    playBounce();
    const el = capRef.current!;
    el.style.transition = 'top 0.4s ease-in, opacity 0.4s 0.3s';
    el.style.top = `${sceneBox().height - 40}px`;
    el.style.opacity = '0';
    later(() => {
      resetCapsule();
      setWander(false);
      setPhase('ready');
    }, 1000);
  };

  /** 자동 조준 던지기 (누르기·키보드) */
  const autoThrow = () => {
    if (phase !== 'ready' && phase !== 'miss') return;
    setWander(true);
    const from = centerOf(capRef.current!);
    const to = centerOf(monRef.current!);
    setPhase('flying');
    fly(from, to, onHit);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'ready') return;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 일부 기기에서는 지원하지 않음 */
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.hypot(dx, dy) > 12) d.moved = true;
    if (d.moved) e.currentTarget.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`;
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      autoThrow(); // 그냥 누르면 자동으로 맞힘
      return;
    }
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    const release = centerOf(capRef.current!);
    if (dy > -20) {
      // 위로 던지지 않았으면 제자리로
      resetCapsule();
      return;
    }
    setWander(true);
    const mon = centerOf(monRef.current!);
    // 끈 방향 그대로 몬스터 높이까지 날아갔을 때의 가로 위치
    const landX = release.x + dx * ((mon.y - release.y) / dy);
    const w = sceneBox().width;
    const hit = Math.abs(landX - mon.x) < Math.max(70, mon.w * 0.7);
    setPhase('flying');
    if (hit) fly(release, mon, onHit);
    else fly(release, { x: Math.min(w - 30, Math.max(30, landX)), y: mon.y }, onMiss);
  };

  // 마우스·손가락은 pointer 로 처리하고, onClick 은 키보드(Enter·Space)일 때만
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) autoThrow();
  };

  if (phase === 'caught') {
    return (
      <div className="reward is-new" aria-live="polite">
        <Celebrate burst={burst} />
        <span className="reward-stage">
          <span className="reward-shine" aria-hidden="true" />
          <MonsterArt monster={monster} className="reward-art" />
        </span>
        <p className="reward-title">
          <span aria-hidden="true">✨</span> {monster.name}를 잡았어요!
        </p>
        <p className="reward-kind">{monster.kind}</p>
        <p className="reward-note">
          {isNew ? '도감에 새로 들어갔어요!' : '도감에 이미 있는 친구예요. 또 만나서 반가워요!'}
        </p>
        <Link to="/monsters" className="btn btn-ghost reward-link">
          <span aria-hidden="true">🐾</span> 몬스터 도감 ({count} / {MONSTERS.length})
        </Link>
      </div>
    );
  }

  const message = {
    appear: `앗! 풀숲에서 ${monster.name}가 나타났어요!`,
    ready: '📗 책 캡슐을 눌러서 던져요!',
    flying: '휙!',
    absorb: '쏙!',
    shake: '흔들흔들… 잡힐까?',
    miss: '아까워요! 다시 던져 봐요.',
  }[phase];

  return (
    <div className="catch">
      <p className="catch-msg" aria-live="polite">
        {message}
      </p>
      <div className="catch-scene" ref={sceneRef}>
        <span className="catch-bush catch-bush--l" aria-hidden="true" />
        <span className="catch-bush catch-bush--r" aria-hidden="true" />
        <div className="catch-wander" ref={wanderRef}>
          <div
            ref={monRef}
            className={['catch-monster', (phase === 'absorb' || phase === 'shake') && 'is-absorb']
              .filter(Boolean)
              .join(' ')}
          >
            <MonsterArt monster={monster} />
            <span className="catch-shadow" aria-hidden="true" />
          </div>
        </div>
        <button
          type="button"
          ref={capRef}
          className={['catch-capsule', phase === 'ready' && 'is-ready', phase === 'shake' && 'is-shaking']
            .filter(Boolean)
            .join(' ')}
          aria-label={`책 캡슐 던지기: ${monster.name} 잡기`}
          disabled={phase !== 'ready'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
            resetCapsule();
          }}
          onClick={onClick}
        >
          <BookCapsule />
        </button>
      </div>
      {phase === 'ready' && <p className="catch-tip">끌어서 던져도 돼요</p>}
    </div>
  );
}
