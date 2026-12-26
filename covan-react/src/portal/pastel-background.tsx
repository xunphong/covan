import { ShaderBackground } from "@/components/motion/shader-background";

// Nền pastel dùng chung cho màn hình đăng nhập và cổng phụ huynh.
// Màu lấy từ bảng mint của cổng: mint nhạt, hồng phấn, xanh sương, kem.
const PASTEL_COLORS = ["#d8f3e6", "#fde2ea", "#dbe9fb", "#fdf3d9"];

export function PastelBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <ShaderBackground
        variant="mesh-gradient"
        colors={PASTEL_COLORS}
        distortion={0.6}
        swirl={0.15}
        speed={0.25}
        grainOverlay={0.04}
        className="h-full w-full"
      />
      <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px]" />
    </div>
  );
}
