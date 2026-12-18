import BackLink from '../components/BackLink';
import GuideBubble from '../components/GuideBubble';
import MonsterArt from '../components/MonsterArt';
import { BASIC_TOPICS, MISSION_STAGES } from '../data/menu';
import { MONSTERS, type Monster } from '../data/monsters';
import { clearCollection, useCollection } from '../lib/collection';

/** 어느 미션에서 만나는지 이름으로 */
function whereToMeet(m: Monster): string {
  const [type, key] = m.from.split(':');
  if (type === 'basics') return `청구기호 익히기 · ${BASIC_TOPICS.find((t) => t.id === key)?.title ?? ''}`;
  const s = MISSION_STAGES.find((st) => String(st.stage) === key);
  return `도서 정리 미션 · ${key}단계 ${s?.title ?? ''}`;
}

export default function MonstersPage() {
  const collected = useCollection();
  const count = MONSTERS.filter((m) => collected.includes(m.id)).length;
  const all = count === MONSTERS.length;

  const reset = () => {
    if (window.confirm('이 기기의 몬스터 도감을 모두 비울까요? 되돌릴 수 없어요.')) clearCollection();
  };

  return (
    <section className="page tone-explore">
      <BackLink to="/" label="첫 화면" />

      <div className="monsters-head">
        <h1 className="page-title">
          <span aria-hidden="true">🐾</span> 몬스터 도감
        </h1>
        <p className="monsters-count">
          <strong>{count}</strong> / {MONSTERS.length}
        </p>
      </div>

      <div className="monsters-bar" aria-hidden="true">
        <span style={{ width: `${(count / MONSTERS.length) * 100}%` }} />
      </div>

      <GuideBubble who={1}>
        {all
          ? '와! 친구들을 모두 모았어요. 최고의 사서보조예요!'
          : '미션을 성공하면 새 친구를 만날 수 있어요. 모두 모아 보세요!'}
      </GuideBubble>

      <ul className="monster-grid">
        {MONSTERS.map((m, i) => {
          const has = collected.includes(m.id);
          return (
            <li key={m.id} className={has ? 'monster-card' : 'monster-card is-locked'}>
              <span className="monster-no">No.{String(i + 1).padStart(2, '0')}</span>
              <MonsterArt monster={m} locked={!has} />
              {has ? (
                <>
                  <strong className="monster-name">{m.name}</strong>
                  <span className="monster-kind">{m.kind}</span>
                </>
              ) : (
                <>
                  <strong className="monster-name">???</strong>
                  <span className="monster-kind">
                    <span aria-hidden="true">🔒</span> {whereToMeet(m)} 성공하면 만나요
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <div className="monsters-teacher">
        <button type="button" className="btn btn-ghost" onClick={reset} disabled={count === 0}>
          <span aria-hidden="true">🧹</span> 도감 비우기 (선생님용)
        </button>
      </div>
    </section>
  );
}
