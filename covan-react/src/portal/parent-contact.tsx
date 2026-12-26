import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { SolidPhoneIcon } from "@/components/icons/solid/phone";
import { CardTitle } from "@/components/motion/card";
import { normPhone, type DB, type Parent, type Student } from "@/lib/core";
import * as Ops from "@/lib/ops";
import { Avatar } from "@/portal/ui";

// Hiển thị một phụ huynh đại diện. Bấm vào để xem số của bố và mẹ.
export function ParentContact({ db, student }: { db: DB; student: Student }) {
  const parents: Parent[] = Ops.parentsOfStudent(db, student.id);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const reduce = useReducedMotion();
  const representative = parents[0];

  if (!representative) {
    return (
      <div className="flex-1">
        <CardTitle as="h2">{student.fullName}</CardTitle>
        <p className="text-xs text-muted-foreground">Chưa có số điện thoại phụ huynh. Vui lòng liên hệ giáo viên.</p>
      </div>
    );
  }

  const label = (p: Parent) => (p.relation === "father" ? "Bố" : "Mẹ");

  return (
    <div className="flex-1 min-w-0">
      <CardTitle as="h2">{student.fullName}</CardTitle>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="mt-1.5 inline-flex max-w-full items-center gap-2.5 rounded-full py-1 pr-3 pl-1 text-left transition hover:bg-muted"
      >
        <Avatar name={representative.fullName} size="sm" />
        <span className="min-w-0 truncate text-sm">
          <span className="hidden text-muted-foreground sm:inline">Phụ huynh đại diện · </span>
          <b className="font-semibold">{representative.fullName}</b>
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="grid size-4 shrink-0 place-items-center text-muted-foreground"
        >
          <Fa icon={faChevronDown} size={12} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <ul className="mt-2 grid gap-2">
              {parents.map((p) => (
                <li key={p.id} className="flex flex-col gap-2 rounded-xl border bg-card px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{label(p)}</div>
                    <div className="truncate text-sm font-medium">{p.fullName}</div>
                  </div>
                  <a
                    href={`tel:${normPhone(p.phone)}`}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:w-auto"
                  >
                    <SolidPhoneIcon size={16} className="text-white" />
                    {p.phone}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
