import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import Celebrate from '../components/Celebrate';
import GuideBubble from '../components/GuideBubble';
import MonsterReward from '../components/MonsterReward';
import type { BasicTopic } from '../data/menu';
import { playComplete } from '../lib/sound';

/** 단계마다 그림과 색(tone)을 달리해 지금 어디인지 한눈에 보이게 */
const STEPS = [
  { name: '지식탐험', icon: '🔍', tone: 'explore' },
  { name: '예시 보기', icon: '👀', tone: 'example' },
  { name: '미션시작', icon: '🚀', tone: 'mission' },
] as const;

/**
 * 기초 학습 한 항목의 틀: ① 지식탐험(짧은 설명) → ② 예시 보기 → ③ 미션시작(직접 해 보기)
 * practice 에는 끝났을 때 부를 done 함수를 넘겨줍니다.
 */
export default function TopicShell({
  guides,
  learn,
  example,
  practice,
  next,
}: {
  guides: [string, string, string];
  learn: ReactNode;
  example: ReactNode;
  practice: (done: () => void) => ReactNode;
  next?: BasicTopic;
}) {
  const { topicId } = useParams();
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);

  const done = () => {
    playComplete();
    setFinished(true);
  };

  const retry = () => {
    setFinished(false);
    setRound((r) => r + 1);
  };

  return (
    <div className={`topic tone-${STEPS[step].tone}`}>
      <ol className="step-tabs">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              className={['step-tab', `tone-${s.tone}`, i === step && 'is-current', i < step && 'is-done']
                .filter(Boolean)
                .join(' ')}
              onClick={() => setStep(i)}
              aria-current={i === step ? 'step' : undefined}
            >
              <span className="step-tab-icon" aria-hidden="true">
                {s.icon}
              </span>
              <span className="step-tab-name">{s.name}</span>
              {i < step && (
                <span className="step-tab-check" aria-label="완료">
                  ⭐
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>

      <GuideBubble who={1}>{finished ? '와, 다 했어요! 정말 잘했어요!' : guides[step]}</GuideBubble>

      <div className="topic-body">
        {step === 0 && learn}
        {step === 1 && example}
        {step === 2 &&
          (finished ? (
            <div className="topic-done">
              <Celebrate burst={1} />
              <p className="topic-done-stars" aria-hidden="true">
                <span>⭐</span>
                <span>⭐</span>
                <span>⭐</span>
              </p>
              <p className="topic-done-title">미션 성공!</p>
              <MonsterReward from={`basics:${topicId}`} />
              <div className="topic-done-actions">
                <button type="button" className="btn btn-ghost" onClick={retry}>
                  <span aria-hidden="true">🔁</span> 다시 도전
                </button>
                {next ? (
                  <Link to={`/basics/${next.id}`} className="btn btn-primary">
                    다음: {next.title} <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <Link to="/basics" className="btn btn-primary">
                    <span aria-hidden="true">📋</span> 목록으로
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div key={round}>{practice(done)}</div>
          ))}
      </div>

      {step < 2 && (
        <div className="topic-nav">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
              <span aria-hidden="true">◀</span> 이전
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>
            {step === 0 ? (
              <>
                <span aria-hidden="true">👀</span> 예시 보기
              </>
            ) : (
              <>
                <span aria-hidden="true">🚀</span> 미션시작
              </>
            )}{' '}
            <span aria-hidden="true">▶</span>
          </button>
        </div>
      )}
    </div>
  );
}
