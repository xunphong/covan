import { useEffect, useMemo, useRef, useState } from "react";
import { faCalendarDays, faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { fmtDateVN, toISODate } from "@/lib/core";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");

// Ô chọn ngày dạng viên thuốc, có biểu tượng lịch và lịch tháng tiếng Việt.
export function DateInput({ value, onChange, className = "" }: { value: string; onChange: (v: string) => void; className?: string }) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [ym, setYm] = useState(() => {
    const base = ISO.test(value) ? value : toISODate(new Date());
    return { y: +base.slice(0, 4), m: +base.slice(5, 7) };
  });

  const toggle = () => {
    if (open) { setOpen(false); return; }
    const base = ISO.test(value) ? value : toISODate(new Date());
    setYm({ y: +base.slice(0, 4), m: +base.slice(5, 7) });
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect) setUp(window.innerHeight - rect.bottom < 360 && rect.top > 400);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const days = useMemo(() => {
    const first = new Date(ym.y, ym.m - 1, 1);
    return { lead: (first.getDay() + 6) % 7, count: new Date(ym.y, ym.m, 0).getDate() };
  }, [ym]);

  const move = (delta: number) => setYm(({ y, m }) => { const d = new Date(y, m - 1 + delta, 1); return { y: d.getFullYear(), m: d.getMonth() + 1 }; });
  const pick = (day: number) => { onChange(`${ym.y}-${pad(ym.m)}-${pad(day)}`); setOpen(false); };
  const today = toISODate(new Date());

  return (
    <span ref={wrapRef} className="pill-date-wrap" onClick={(e) => e.stopPropagation()}>
      <span
        className={`pill-date ${className}`}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Chọn ngày"
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
      >
        <Fa icon={faCalendarDays} size={15} className="pill-date-icon" />
        <span className="pill-date-value" data-empty={value ? undefined : "true"}>{value ? fmtDateVN(value) : "dd/mm/yyyy"}</span>
      </span>
      {open && (
        <div className="pill-date-pop" data-up={up || undefined} role="dialog" aria-label="Chọn ngày" onClick={(e) => e.stopPropagation()}>
          <div className="pill-date-head">
            <button type="button" className="pill-date-nav" aria-label="Tháng trước" onClick={() => move(-1)}><Fa icon={faChevronLeft} size={13} /></button>
            <b>Tháng {ym.m}, {ym.y}</b>
            <button type="button" className="pill-date-nav" aria-label="Tháng sau" onClick={() => move(1)}><Fa icon={faChevronRight} size={13} /></button>
          </div>
          <div className="pill-date-grid">
            {WEEKDAYS.map((w) => <span key={w} className="pill-date-wd">{w}</span>)}
            {Array.from({ length: days.lead }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: days.count }, (_, i) => {
              const d = i + 1;
              const iso = `${ym.y}-${pad(ym.m)}-${pad(d)}`;
              return <button key={d} type="button" className="pill-date-day" data-today={iso === today || undefined} data-selected={iso === value || undefined} aria-pressed={iso === value} onClick={() => pick(d)}>{d}</button>;
            })}
          </div>
          <div className="pill-date-foot">
            <button type="button" className="pill-date-link" onClick={() => { onChange(""); setOpen(false); }}>Xóa</button>
            <button type="button" className="pill-date-link" onClick={() => { onChange(today); setOpen(false); }}>Hôm nay</button>
          </div>
        </div>
      )}
    </span>
  );
}
