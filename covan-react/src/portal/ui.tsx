import { useState } from "react";
import { norm } from "@/lib/core";

// Các thành phần giao diện nhỏ dùng chung cho cổng giáo viên và cổng phụ huynh.

const TONES = {
  green: "border-[#ceead6] bg-[#e6f4ea] text-[#137333]",
  amber: "border-[#fde293] bg-[#fef7e0] text-[#8d5b00]",
  red: "border-[#f6aea9] bg-[#fce8e6] text-[#a50e0e]",
  blue: "border-[#d2e3fc] bg-[#e8f0fe] text-[#1967d2]",
  pink: "border-[#f6d7e0] bg-[#fce8ee] text-[#a3405c]",
  gray: "border-[#dadce0] bg-[#f1f3f4] text-[#5f6368]",
} as const;

export type Tone = keyof typeof TONES;

export function StatusBadge({ tone = "gray", dot, children }: { tone?: Tone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${TONES[tone]}`}>
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

const AVATAR_SIZES = {
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-12 text-sm",
  xl: "size-16 text-lg",
} as const;

const AVATAR_COLORS = ["bg-[#1a73e8]", "bg-[#0b57d0]", "bg-[#188038]", "bg-[#b06000]", "bg-[#8e24aa]", "bg-[#0097a7]", "bg-[#3949ab]", "bg-[#c5221f]"];

// Ảnh đại diện tròn. Nếu chưa có ảnh hoặc ảnh lỗi, hiện chữ cái đầu của tên.
export function Avatar({ name, photo, size = "md" }: { name: string; photo?: string; size?: keyof typeof AVATAR_SIZES }) {
  const [broken, setBroken] = useState(false);
  const parts = norm(name).split(" ").filter(Boolean);
  const initials = (parts.slice(-2).map((x) => x[0].toUpperCase()).join("") || "?").slice(0, 2);
  const color = AVATAR_COLORS[Math.abs(parts.join("").split("").reduce((n, c) => n + c.charCodeAt(0), 0)) % AVATAR_COLORS.length];
  const base = `grid shrink-0 place-items-center rounded-full font-bold ring-2 ring-white shadow-sm ${AVATAR_SIZES[size]}`;
  if (photo && photo.trim() && !broken) {
    return <img src={photo} alt="" className={`${base} object-cover`} onError={() => setBroken(true)} />;
  }
  return <span className={`${base} ${color} text-white`} aria-hidden="true">{initials}</span>;
}

// Thanh số liệu ba màu: Đồng ý | Không đồng ý | Có ý kiến.
export function PollBar({ agree, disagree, other, responded }: { agree: number; disagree: number; other: number; responded: number }) {
  const total = Math.max(1, responded);
  const pct = (n: number) => `${(n / total) * 100}%`;
  return (
    <div className="grid gap-2">
      <div className="flex h-3.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${agree} đồng ý, ${disagree} không đồng ý, ${other} có ý kiến`}>
        {agree > 0 && <span className="bg-[#188038]" style={{ width: pct(agree) }} />}
        {disagree > 0 && <span className="bg-[#d93025]" style={{ width: pct(disagree) }} />}
        {other > 0 && <span className="bg-[#e37400]" style={{ width: pct(other) }} />}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#188038]" /><b className="text-[#137333]">{agree}</b> Đồng ý</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#d93025]" /><b className="text-[#a50e0e]">{disagree}</b> Không đồng ý</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#e37400]" /><b className="text-[#8d5b00]">{other}</b> Có ý kiến</span>
      </div>
    </div>
  );
}
