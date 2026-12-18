// 효과음(Web Audio, 파일 없음)과 소리 켜기/끄기 설정
import { useSyncExternalStore } from 'react';

const KEY = 'kkumnuri-sound';
const listeners = new Set<() => void>();
let soundOn = localStorage.getItem(KEY) !== 'off';

export function setSoundOn(on: boolean) {
  soundOn = on;
  localStorage.setItem(KEY, on ? 'on' : 'off');
  if (!on) window.speechSynthesis?.cancel();
  listeners.forEach((l) => l());
}

export function useSoundOn(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => soundOn,
  );
}

let ctx: AudioContext | null = null;

function tone(freq: number, startAt: number, dur: number, type: OscillatorType = 'sine', gain = 0.16) {
  if (!soundOn) return;
  ctx ??= new AudioContext();
  const t0 = ctx.currentTime + startAt;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** 맞았을 때: 올라가는 두 음 */
export function playCorrect() {
  tone(784, 0, 0.18, 'triangle');
  tone(1175, 0.12, 0.3, 'triangle');
}

/** 틀렸을 때: 부드럽고 낮은 음 (겁주지 않게) */
export function playWrong() {
  tone(330, 0, 0.22, 'sine', 0.12);
  tone(262, 0.15, 0.3, 'sine', 0.1);
}

/** 모두 끝냈을 때: 짧은 축하 음계 */
export function playComplete() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle'));
}

/** 책 캡슐 던질 때: 휙 올라가는 소리 */
export function playThrow() {
  [440, 560, 700, 880].forEach((f, i) => tone(f, i * 0.04, 0.12, 'triangle', 0.08));
}

/** 캡슐이 흔들릴 때: 딸깍 */
export function playTick() {
  tone(620, 0, 0.08, 'square', 0.05);
}

/** 빗나갔을 때: 통 튀는 소리 */
export function playBounce() {
  tone(300, 0, 0.12, 'sine', 0.1);
  tone(240, 0.12, 0.14, 'sine', 0.08);
}

/** 새 몬스터 친구를 만났을 때: 반짝이는 높은 음 */
export function playMeet() {
  [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => tone(f, i * 0.08, 0.25, 'sine', 0.12));
}

/**
 * 앱을 시작할 때 안내 음성(public/audio/intro.wav)을 한 번 들려줍니다.
 * - 창(탭)을 새로 열 때마다 한 번만 (화면을 옮겨 다녀도 다시 나오지 않음)
 * - 소리를 꺼 두었으면 나오지 않음
 * - 브라우저가 터치 전 소리를 막으면, 화면을 처음 누르는 순간 들려줌
 */
const INTRO_KEY = 'kkumnuri-intro-played';
let introStarted = false;

export function playIntroOnce() {
  if (introStarted || sessionStorage.getItem(INTRO_KEY) || !soundOn) return;
  introStarted = true;
  const audio = new Audio(`${import.meta.env.BASE_URL}audio/intro.wav`);
  const done = () => sessionStorage.setItem(INTRO_KEY, '1');

  audio
    .play()
    .then(done)
    .catch(() => {
      // 자동 재생이 막힘 → 첫 터치·클릭·키 입력 때 재생
      const onFirst = () => {
        window.removeEventListener('pointerdown', onFirst);
        window.removeEventListener('keydown', onFirst);
        if (!soundOn) return;
        audio.play().then(done).catch(() => {});
      };
      window.addEventListener('pointerdown', onFirst);
      window.addEventListener('keydown', onFirst);
    });
}

/** 안내 문장 읽어 주기 (브라우저 음성 합성) */
export function speak(text: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.9;
  synth.speak(u);
}
