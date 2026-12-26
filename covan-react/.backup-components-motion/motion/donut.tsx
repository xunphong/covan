import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// Bản web của Donut theo beUI (bản gốc dùng React Native). Vòng chia đoạn có
// đầu bo tròn, quét vào từ phía trên theo chiều kim đồng hồ. Bấm một đoạn để
// nhấc nó lên; truyền `total` để thành vòng tiến độ, phần còn lại là nền.

export type DonutSegment = {
  key?: string;
  value: number;
  /** Màu đoạn. Bỏ trống thì lấy màu kế tiếp trong bảng màu. */
  color?: string;
  /** Tên đoạn, dùng cho chú thích và nội dung giữa vòng. */
  label?: string;
};

const PALETTE = [
  "var(--color-primary)",
  "var(--color-success)",
  "var(--color-warning)",
  "var(--color-destructive)",
  "var(--color-muted)",
];

const LIFT = 4;

const SWEEP = { duration: 0.9, ease: [0.16, 1, 0.3, 1] } as const;
const SHIFT = { duration: 0.52, ease: [0.16, 1, 0.3, 1] } as const;
const INSTANT = { duration: 0 } as const;

export type DonutProps = {
  segments: DonutSegment[];
  /** Vòng chứa được bao nhiêu. Bỏ trống thì các đoạn lấp đầy vòng. */
  total?: number;
  /** Rộng và cao, tính bằng px. Mặc định 160. */
  size?: number;
  /** Độ dày vòng, tính bằng px. Mặc định 16. */
  thickness?: number;
  /** Khoảng cách giữa các đoạn, tính bằng px. Mặc định 4. */
  gap?: number;
  /** Vòng nền mờ phía sau. Mặc định bật. */
  track?: boolean;
  /** Đoạn đang chọn, khi cần điều khiển từ ngoài. */
  selected?: number | null;
  /** Gọi khi bấm một đoạn, hoặc bỏ chọn. */
  onSelect?: (index: number | null) => void;
  /** Nội dung giữa vòng; hàm nhận đoạn đang chọn. */
  children?: ReactNode | ((selected: number | null) => ReactNode);
  disableAnimation?: boolean;
  className?: string;
};

export function Donut({
  segments,
  total,
  size = 160,
  thickness = 16,
  gap = 4,
  track = true,
  selected: selectedProp,
  onSelect,
  children,
  disableAnimation = false,
  className,
}: DonutProps) {
  const reduce = useReducedMotion();
  const animate = !reduce && !disableAnimation;
  const [internal, setInternal] = useState<number | null>(null);
  const selected = selectedProp === undefined ? internal : selectedProp;

  const radius = (size - thickness - (onSelect ? LIFT : 0)) / 2;
  const around = 2 * Math.PI * radius;
  const sum = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);
  const whole = Math.max(total ?? sum, sum) || 1;
  // Chỉ một đoạn thì là cung tiến độ: không có khe, đầu vòng nối liền.
  const split = segments.filter((s) => s.value > 0).length > 1;
  const trim = split ? gap + thickness : 0;

  let at = 0;
  const arcs = segments.map((segment, i) => {
    const share = Math.max(0, segment.value) / whole;
    const start = at * around + (split ? trim / 2 : 0);
    at += share;
    return {
      key: segment.key ?? String(i),
      start,
      length: Math.max(0, share * around - trim),
      color: segment.color ?? PALETTE[i % PALETTE.length],
      percent: Math.round(share * 100),
    };
  });

  const choose = (next: number | null) => {
    if (next === selected) return;
    if (selectedProp === undefined) setInternal(next);
    onSelect?.(next);
  };

  const center = typeof children === "function" ? children(selected) : children;
  const summary = segments.map((s, i) => `${s.label ?? `Đoạn ${i + 1}`}: ${Math.round((Math.max(0, s.value) / whole) * 100)}%`).join(", ");

  return (
    <div
      role="img"
      aria-label={summary}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block overflow-visible">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {track && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-foreground)"
              strokeOpacity={0.08}
              strokeWidth={thickness}
            />
          )}
          {arcs.map((arc, i) => {
            const on = selected === i;
            const dim = selected !== null && !on;
            const width = thickness + (on ? LIFT : 0);
            const opacity = dim ? 0.35 : arc.length < 0.5 ? 0 : 1;
            const target = {
              strokeDasharray: `${arc.length} ${around * 2}`,
              strokeDashoffset: -arc.start,
              strokeWidth: width,
              strokeOpacity: opacity,
            };
            return (
              <motion.circle
                key={arc.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={arc.color}
                strokeLinecap="round"
                initial={animate ? { ...target, strokeDasharray: `0 ${around * 2}` } : target}
                animate={target}
                transition={animate ? (arc.length < 0.5 ? INSTANT : SHIFT) : INSTANT}
                onClick={onSelect ? () => choose(on ? null : i) : undefined}
                style={onSelect ? { cursor: "pointer", pointerEvents: "stroke" } : undefined}
              />
            );
          })}
        </g>
      </svg>
      {center ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">{center}</div>
      ) : null}
    </div>
  );
}
