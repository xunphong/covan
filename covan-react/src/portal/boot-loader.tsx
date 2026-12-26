import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Loader } from "@/components/motion/loader";

// Màn chờ lúc mở trang: hiện một nhịp ngắn để không chớp, rồi mờ dần đi.
const MIN_MS = 500;
const FADE_MS = 250;

type Phase = "show" | "fade" | "gone";

export function PageLoader() {
  const [phase, setPhase] = useState<Phase>("show");

  useEffect(() => {
    const fade = window.setTimeout(() => setPhase("fade"), MIN_MS);
    const gone = window.setTimeout(() => setPhase("gone"), MIN_MS + FADE_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(gone);
    };
  }, []);

  if (phase === "gone") return null;
  const fading = phase === "fade";

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-background"
      initial={{ opacity: 1 }}
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: FADE_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: fading ? "none" : "auto" }}
      aria-hidden={fading || undefined}
    >
      <div className="flex flex-col items-center gap-3">
        <Loader size={40} speed={0.9} label="Đang tải cổng lớp" className="text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải cổng lớp…</p>
      </div>
    </motion.div>
  );
}
