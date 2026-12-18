import { setSoundOn, useSoundOn } from '../lib/sound';

/** 효과음·읽어 주기 켜기/끄기 (소리에 민감한 학생용) */
export default function SoundToggle() {
  const on = useSoundOn();
  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      onClick={() => setSoundOn(!on)}
      title={on ? '소리 끄기' : '소리 켜기'}
    >
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span> 소리 {on ? '켬' : '끔'}
    </button>
  );
}
