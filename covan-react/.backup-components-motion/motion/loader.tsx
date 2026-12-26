import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// Bản web của Loader theo beUI (bản gốc dùng React Native). Một kích thước
// `size` cho mọi kiểu; giảm chuyển động thì đổi sang nhịp mờ nhẹ, không xoay.

export type LoaderVariant = "spinner" | "dots" | "bars" | "dot-matrix" | "comet";

export type LoaderProps = {
  variant?: LoaderVariant;
  /** Cạnh vuông cơ sở, tính bằng px. Mặc định 32. */
  size?: number;
  /** Giây cho một vòng chạy. Mặc định 1. */
  speed?: number;
  /** Tên đọc cho trình đọc màn hình. Mặc định "Đang tải". */
  label?: string;
  /** Màu icon. Bỏ trống thì lấy màu chữ hiện tại. */
  color?: string;
  /** Luôn dùng nhịp mờ nhẹ, kể cả khi máy không giảm chuyển động. */
  disableAnimation?: boolean;
  className?: string;
};

const PULSE_DURATION = 1.4;

type PartProps = {
  size: number;
  /** Một vòng chạy, tính bằng giây. */
  cycle: number;
  reduce: boolean;
  color: string;
};

function Spinner({ size, cycle, reduce, color }: PartProps) {
  const stroke = Math.max(2, size * 0.09);
  return (
    <motion.span
      className="relative inline-block"
      style={{ width: size, height: size }}
      animate={reduce ? { opacity: [1, 0.4, 1], rotate: 45 } : { rotate: [45, 405] }}
      transition={
        reduce
          ? { duration: PULSE_DURATION, ease: "easeInOut", repeat: Infinity }
          : { duration: cycle, ease: "linear", repeat: Infinity }
      }
    >
      <span
        className="absolute inset-0 rounded-full border"
        style={{ borderWidth: stroke, borderColor: color, opacity: 0.2 }}
      />
      <span
        className="absolute inset-0 rounded-full border border-transparent"
        style={{ borderWidth: stroke, borderTopColor: color }}
      />
    </motion.span>
  );
}

function Dots({ size, cycle, reduce, color }: PartProps) {
  const dot = size * 0.24;
  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.14 }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block"
          style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: color }}
          animate={reduce ? { opacity: [0.4, 1, 0.4] } : { y: [0, -size * 0.3, 0], opacity: [0.5, 1, 0.5] }}
          transition={{
            duration: cycle,
            delay: i * cycle * 0.16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

function Bars({ size, cycle, reduce, color }: PartProps) {
  const width = size * 0.16;
  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.1, height: size }}>
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="block"
          style={{ width, height: size, borderRadius: width / 2, backgroundColor: color, transformOrigin: "bottom" }}
          animate={reduce ? { opacity: [0.4, 1, 0.4] } : { scaleY: [0.3, 1, 0.3] }}
          transition={{
            duration: cycle,
            delay: i * cycle * 0.12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

function DotMatrix({ size, cycle, reduce, color }: PartProps) {
  const n = 3;
  const gap = size * 0.14;
  const dot = (size - gap * (n - 1)) / n;
  return (
    <span className="inline-grid" style={{ gridTemplateColumns: `repeat(${n}, ${dot}px)`, gap }}>
      {Array.from({ length: n * n }, (_, index) => {
        const x = index % n;
        const y = Math.floor(index / n);
        // Sóng chéo: ô sáng dần theo khoảng cách từ góc trên trái.
        const delay = ((x + y) / (2 * (n - 1))) * cycle;
        return (
          <motion.span
            key={index}
            className="block"
            style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: color }}
            animate={reduce ? { opacity: [0.3, 1, 0.3] } : { opacity: [0.2, 1, 0.2], scale: [0.7, 1, 0.7] }}
            transition={{ duration: cycle, delay, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
    </span>
  );
}

const COMET_TRAIL = [0, 1, 2, 3, 4, 5];

function Comet({ size, cycle, reduce, color }: PartProps) {
  const head = size * 0.2;
  const radius = size / 2 - head / 2;
  return (
    <motion.span
      className="relative inline-block"
      style={{ width: size, height: size }}
      animate={reduce ? { opacity: [1, 0.4, 1] } : { rotate: [0, 360] }}
      transition={
        reduce
          ? { duration: PULSE_DURATION, ease: "easeInOut", repeat: Infinity }
          : { duration: cycle, ease: "linear", repeat: Infinity }
      }
    >
      {COMET_TRAIL.map((index) => {
        const dot = head * (1 - index * 0.13);
        // Đuôi nối tiếp nhau, mỗi đốm lùi 15° về phía sau đầu.
        const angle = ((-index * 15 - 90) * Math.PI) / 180;
        return (
          <span
            key={index}
            className="absolute block"
            style={{
              width: dot,
              height: dot,
              borderRadius: dot,
              backgroundColor: color,
              opacity: 1 - index * 0.16,
              left: size / 2 + Math.cos(angle) * radius - dot / 2,
              top: size / 2 + Math.sin(angle) * radius - dot / 2,
            }}
          />
        );
      })}
    </motion.span>
  );
}

/** Năm kiểu chỉ báo tải, cùng co giãn theo một `size`. */
export function Loader({
  variant = "spinner",
  size = 32,
  speed = 1,
  label = "Đang tải",
  color,
  disableAnimation = false,
  className,
}: LoaderProps) {
  const reduced = useReducedMotion();
  const reduce = Boolean(reduced) || disableAnimation;
  const part: PartProps = { size, cycle: speed, reduce, color: color ?? "currentColor" };

  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-busy="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      {variant === "spinner" && <Spinner {...part} />}
      {variant === "dots" && <Dots {...part} />}
      {variant === "bars" && <Bars {...part} />}
      {variant === "dot-matrix" && <DotMatrix {...part} />}
      {variant === "comet" && <Comet {...part} />}
    </span>
  );
}
