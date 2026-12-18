/** 책 캡슐: 몬스터를 담는 통통한 마법 책 (이 앱만의 디자인) */
export default function BookCapsule() {
  return (
    <svg viewBox="0 0 64 64" className="book-capsule-svg" aria-hidden="true">
      {/* 책장(종이) 옆면 */}
      <rect x="14" y="10" width="40" height="46" rx="6" fill="#fffaf0" stroke="#2f3a35" strokeWidth="3" />
      <path d="M50 16v34M46 16v34" stroke="#e3d6bd" strokeWidth="2" />
      {/* 앞표지 */}
      <rect x="9" y="6" width="38" height="48" rx="7" fill="#7b5cd6" stroke="#2f3a35" strokeWidth="3" />
      {/* 책등 쪽 띠 */}
      <rect x="9" y="6" width="9" height="48" rx="4" fill="#5d40b8" stroke="#2f3a35" strokeWidth="3" />
      {/* 표지의 별 */}
      <path
        d="M32 17l3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2z"
        fill="#ffd34d"
        stroke="#2f3a35"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* 책갈피 끈 */}
      <path d="M38 52v9l3-2.5 3 2.5v-9" fill="#ff7a59" stroke="#2f3a35" strokeWidth="2" strokeLinejoin="round" />
      {/* 반짝 */}
      <ellipse cx="25" cy="13" rx="5" ry="2.2" fill="#fff" opacity="0.5" />
    </svg>
  );
}
