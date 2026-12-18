import type { ReactNode } from 'react';
import { speak, useSoundOn } from '../lib/sound';

/**
 * 사서보조 캐릭터 + 말풍선 안내.
 * who=1: 여자 사서보조(helper-1), who=2: 남자 사서보조(helper-2)
 * 글자로 된 안내는 🔊 버튼으로 읽어 줄 수 있습니다.
 */
export default function GuideBubble({
  who,
  children,
  read,
}: {
  who: 1 | 2;
  children: ReactNode;
  /** 읽어 줄 문장. 생략하면 children 이 글자일 때 그대로 읽습니다. */
  read?: string;
}) {
  const soundOn = useSoundOn();
  const text = read ?? (typeof children === 'string' ? children : undefined);

  return (
    <div className="guide">
      <span className={`guide-face guide-face--${who}`} aria-hidden="true" />
      <div className="guide-bubble">
        <p>{children}</p>
        {text && soundOn && (
          <button type="button" className="speak-btn" onClick={() => speak(text)} aria-label="읽어 주기">
            🔊
          </button>
        )}
      </div>
    </div>
  );
}
