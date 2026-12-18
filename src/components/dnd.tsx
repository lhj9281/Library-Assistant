/**
 * 마우스·손가락 공용 끌어다 놓기 (Pointer Events).
 * - 끌기: 책을 누른 채 움직여 놓을 곳에 가까이 가면 테두리가 표시됩니다.
 * - 누르기: 책을 한 번 누르고(선택) 놓을 곳을 누르면 옮겨집니다. (손 움직임이 어려운 학생용)
 * - 키보드: 책에서 Enter/스페이스로 선택, 놓을 곳에서 Enter.
 * onDrop 이 'correct' 가 아니면 책은 원래 자리로 부드럽게 돌아갑니다.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';

export type DropResult = 'correct' | 'wrong' | 'ignore';

interface ZoneReg {
  el: HTMLElement;
  reach: number;
}

interface Selected {
  id: string;
  drop: (zoneId: string) => DropResult;
}

interface DndCtx {
  zones: RefObject<Map<string, ZoneReg>>;
  hover: string | null;
  setHover: (id: string | null) => void;
  selected: Selected | null;
  setSelected: (s: Selected | null) => void;
}

const Ctx = createContext<DndCtx | null>(null);

function useDnd(): DndCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('DndProvider 안에서 사용하세요.');
  return c;
}

/** 손가락 위치에서 가장 가까운 놓을 곳 (reach 만큼 바깥쪽도 인정) */
function findZone(zones: Map<string, ZoneReg>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  zones.forEach((z, id) => {
    const r = z.el.getBoundingClientRect();
    if (x < r.left - z.reach || x > r.right + z.reach || y < r.top - z.reach || y > r.bottom + z.reach) return;
    const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
    if (d < bestDist) {
      bestDist = d;
      best = id;
    }
  });
  return best;
}

export function DndProvider({ children }: { children: ReactNode }) {
  const zones = useRef(new Map<string, ZoneReg>());
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  const value = useMemo(() => ({ zones, hover, setHover, selected, setSelected }), [hover, selected]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

interface DraggableProps {
  id: string;
  /** 화면 낭독용 이름, 예: '813.6 김78ㅅ 책' */
  label: string;
  onDrop: (zoneId: string) => DropResult;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function Draggable({ id, label, onDrop, disabled, className, children }: DraggableProps) {
  const { zones, setHover, selected, setSelected } = useDnd();
  const dropRef = useRef(onDrop);
  dropRef.current = onDrop;

  const start = useRef<{ x: number; y: number; sy: number; moved: boolean } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [returning, setReturning] = useState(false);
  const isSelected = selected?.id === id;

  const toggleSelect = () => {
    setSelected(isSelected ? null : { id, drop: (z) => dropRef.current(z) });
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button > 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 일부 환경에서는 포인터 캡처가 안 될 수 있음 */
    }
    start.current = { x: e.clientX, y: e.clientY, sy: window.scrollY, moved: false };
    setReturning(false);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return;
    if (!s.moved) {
      s.moved = true;
      setDragging(true);
      setSelected(null);
    }
    // 화면 위·아래 끝에 가까우면 자동으로 스크롤
    const edge = 70;
    if (e.clientY > window.innerHeight - edge) window.scrollBy(0, 14);
    else if (e.clientY < edge) window.scrollBy(0, -14);
    setOffset({ x: e.clientX - s.x, y: e.clientY - s.y + (window.scrollY - s.sy) });
    setHover(findZone(zones.current, e.clientX, e.clientY));
  };

  const finish = (e: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    setHover(null);
    if (!s.moved) {
      if (!cancelled) toggleSelect();
      return;
    }
    setDragging(false);
    const zone = cancelled ? null : findZone(zones.current, e.clientX, e.clientY);
    const result = zone ? dropRef.current(zone) : 'ignore';
    setReturning(result !== 'correct');
    setOffset({ x: 0, y: 0 });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleSelect();
    }
  };

  const style: CSSProperties = {
    transform: `translate(${offset.x}px, ${offset.y}px)${dragging ? ' scale(1.06)' : ''}`,
    transition: dragging ? 'none' : returning ? 'transform 0.35s cubic-bezier(.3,1.4,.6,1)' : undefined,
  };

  return (
    <button
      type="button"
      className={['draggable', className, dragging && 'is-dragging', isSelected && 'is-selected']
        .filter(Boolean)
        .join(' ')}
      style={style}
      aria-label={label}
      aria-pressed={isSelected}
      disabled={disabled}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, false)}
      onPointerCancel={(e) => finish(e, true)}
      onKeyDown={onKeyDown}
    >
      {children}
    </button>
  );
}

interface DropZoneProps {
  id: string;
  label: string;
  /** 놓을 곳 바깥으로 몇 px 까지 '가까움'으로 볼지 */
  reach?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function DropZone({ id, label, reach = 28, className, style, children }: DropZoneProps) {
  const { zones, hover, selected, setSelected } = useDnd();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = zones.current;
    if (ref.current) map.set(id, { el: ref.current, reach });
    return () => {
      map.delete(id);
    };
  }, [id, reach, zones]);

  const dropSelected = useCallback(() => {
    if (!selected) return;
    selected.drop(id);
    setSelected(null);
  }, [id, selected, setSelected]);

  const canTap = !!selected;

  return (
    <div
      ref={ref}
      style={style}
      className={['dropzone', className, hover === id && 'is-hover', canTap && 'is-target'].filter(Boolean).join(' ')}
      role={canTap ? 'button' : undefined}
      tabIndex={canTap ? 0 : undefined}
      aria-label={label}
      onClick={dropSelected}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dropSelected();
        }
      }}
    >
      {children}
    </div>
  );
}
