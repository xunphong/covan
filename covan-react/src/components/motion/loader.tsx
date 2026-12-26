import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// Bản web của Loader theo beUI (bản gốc dùng React Native): vòng tròn xoay.
// Máy có giảm chuyển động thì đổi sang nhịp mờ nhẹ, không xoay.

export type LoaderProps = {
  /** Cạnh vuông, tính bằng px. Mặc định 32. */
  size?: number;
  /** Giây cho một vòng xoay. Mặc định 1. */
  speed?: number;
  /** Tên đọc cho trình đọc màn hình. Mặc định "Đang tải". */
  label?: string;
  className?: string;
};

const PULSE_DURATION = 1.4;

export function Loader({ size = 32, speed = 1, label = "Đang tải", className }: LoaderProps) {
  const reduce = Boolean(useReducedMotion());
  const stroke = Math.max(2, size * 0.09);

  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-busy="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      <motion.span
        className="relative inline-block"
        style={{ width: size, height: size }}
        animate={reduce ? { opacity: [1, 0.4, 1], rotate: 45 } : { rotate: [45, 405] }}
        transition={
          reduce
            ? { duration: PULSE_DURATION, ease: "easeInOut", repeat: Infinity }
            : { duration: speed, ease: "linear", repeat: Infinity }
        }
      >
        <span
          className="absolute inset-0 rounded-full border"
          style={{ borderWidth: stroke, borderColor: "currentColor", opacity: 0.2 }}
        />
        <span
          className="absolute inset-0 rounded-full border border-transparent"
          style={{ borderWidth: stroke, borderTopColor: "currentColor" }}
        />
      </motion.span>
    </span>
  );
}
