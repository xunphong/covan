import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/motion/loader";
import { cn } from "@/lib/utils";

// Nút có trạng thái chờ: hiện Loader nhỏ ngay trong nút và chặn bấm lặp.
// Việc lưu trên máy chạy ngay, nên chờ một nhịp ngắn để người dùng thấy mượt.

export function useBusy(wait = 420) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const run = async (action: () => void | Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    await new Promise((resolve) => window.setTimeout(resolve, wait));
    try {
      await action();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return { busy, run };
}

type LoaderButtonProps = ComponentProps<typeof Button> & {
  /** Đang xử lý: hiện Loader, khóa nút và đổi nhãn. */
  busy?: boolean;
  /** Nhãn lúc đang xử lý. Bỏ trống thì giữ nhãn cũ. */
  busyLabel?: ReactNode;
};

export function LoaderButton({ busy = false, busyLabel, children, disabled, className, ...props }: LoaderButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn("gap-2", className)}
    >
      {busy && <Loader size={16} speed={0.8} label="Đang xử lý" />}
      {busy ? (busyLabel ?? children) : children}
    </Button>
  );
}
