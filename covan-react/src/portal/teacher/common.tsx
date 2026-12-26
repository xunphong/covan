import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/motion/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faClipboardList, faFileLines, faMagnifyingGlass, faUsers } from "@fortawesome/free-solid-svg-icons";
import { Fa, faIcon, type IconComponent } from "@/portal/fa";
import { SolidAlertsIcon } from "@/components/icons/solid/alerts";
import { SolidMessagesIcon } from "@/components/icons/solid/messages";
import { StatusBadge } from "@/portal/ui";
import { Donut } from "@/components/motion/donut";
import { fmtDateVN, type DB, type Notice } from "@/lib/core";
import * as Ops from "@/lib/ops";

type Ui = { onNew: () => void; onEdit: (id: string) => void; onDelete: (id: string) => void };

export function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return <div className="relative max-w-md">
    <Fa icon={faMagnifyingGlass} size={15} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#5f6368]" />
    <Input className="pill-field pill-field-sm pill-search w-full" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>;
}

export function PageHead({ eyebrow, title, desc, children }: { eyebrow: string; title: string; desc: string; children?: React.ReactNode }) {
  return (
    <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><div className="eyebrow">{eyebrow}</div><h1 className="text-2xl font-semibold">{title}</h1><p className="text-sm text-muted-foreground">{desc}</p></div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

const STAT_TONES = {
  green: "bg-[#e6f4ea] text-[#188038]",
  rose: "bg-[#fce8e6] text-[#c5221f]",
  sky: "bg-[#e8f0fe] text-[#1a73e8]",
  amber: "bg-[#fef7e0] text-[#8d5b00]",
} as const;

const UsersIcon = faIcon(faUsers);
const PollIcon = faIcon(faClipboardList);
export function Stat({ label, note, value, icon: Icon, tone }: { label: string; note: string; value: number; icon: IconComponent; tone: keyof typeof STAT_TONES }) {
  return <Card size="compact" className="p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <CardDescription className="text-xs font-semibold uppercase tracking-wide">{label}</CardDescription>
        <CardTitle className="mt-1 text-3xl font-extrabold tabular-nums">{value}</CardTitle>
      </div>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${STAT_TONES[tone]}`}><Icon size={20} /></span>
    </div>
    <small className="mt-2 block text-xs text-muted-foreground">{note}</small>
  </Card>;
}

export function HomeView({ db, onView }: { db: DB; onView: (v: "notices") => void }) {
  const polls = db.notices.filter((n) => n.type === "poll" && n.status === "sent");
  const openNotices = db.notices.filter((n) => n.status === "sent").length;
  const today = Ops.todayISO();
  const todayResponses = db.responses.filter((r) => r.submittedAt.slice(0, 10) === today).length;
  return <>
    <PageHead eyebrow="TRUNG TÂM QUẢN LÝ LỚP" title={`Quản lý lớp ${db.className}`} desc="Tạo thông báo, lấy ý kiến phụ huynh và theo dõi học sinh trên cùng một màn hình." />
    <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Học sinh" note="Trong danh sách lớp" value={db.students.length} icon={UsersIcon} tone="green" />
      <Stat label="Thông báo đang mở" note="Đã gửi tới phụ huynh" value={openNotices} icon={SolidAlertsIcon} tone="rose" />
      <Stat label="Phản hồi hôm nay" note="Phụ huynh gửi trong ngày" value={todayResponses} icon={SolidMessagesIcon} tone="sky" />
      <Stat label="Phiếu lấy ý kiến" note="Đang chờ phản hồi" value={polls.length} icon={PollIcon} tone="amber" />
    </section>
    <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
      <Card><CardHeader><div className="flex items-center justify-between"><div><CardTitle as="h2">Thông báo gần đây</CardTitle><CardDescription>Theo dõi nội dung và phản hồi</CardDescription></div><Button variant="link" onClick={() => onView("notices")}>Xem tất cả →</Button></div></CardHeader>
        <CardContent className="grid gap-2">{db.notices.slice(0, 5).map((n) => <NoticeRowMini key={n.id} db={db} n={n} />)}{!db.notices.length && <p className="text-sm text-muted-foreground">Chưa có thông báo.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle as="h2">Tiến độ phản hồi</CardTitle></CardHeader><CardContent className="grid gap-4">{polls.slice(0, 4).map((n) => <PollSummary key={n.id} db={db} n={n} />)}{!polls.length && <p className="text-sm text-muted-foreground">Chưa có phiếu hỏi nào.</p>}</CardContent></Card>
    </div>
  </>;
}

function NoticeRowMini({ db, n }: { db: DB; n: Notice }) {
  const s = n.type === "poll" ? Ops.noticeStats(db, n.id) : null;
  return <div className="flex items-start gap-3 rounded-xl border p-3"><div className="grid size-9 place-items-center rounded-lg bg-[#e8f0fe] text-[#1a73e8]">{n.type === "poll" ? <Fa icon={faClipboardList} size={18} /> : <Fa icon={faFileLines} size={18} />}</div><div className="min-w-0 flex-1"><b className="block truncate">{n.title}</b><p className="line-clamp-2 text-sm text-muted-foreground">{n.content}</p><div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><StatusBadge tone={n.type === "poll" ? "blue" : "gray"}>{n.type === "poll" ? "Lấy ý kiến" : "Thông báo"}</StatusBadge><StatusBadge tone={n.status === "draft" ? "amber" : "green"} dot>{n.status === "draft" ? "Bản nháp" : "Đang mở"}</StatusBadge><span>{fmtDateVN(n.createdAt.slice(0, 10))}</span>{s && <span>{s.responded}/{s.total} đã phản hồi</span>}</div></div></div>;
}

const POLL_ROWS = [
  { key: "agree", label: "Đồng ý", color: "#188038", dot: "bg-[#188038]", text: "text-[#137333]" },
  { key: "disagree", label: "Không đồng ý", color: "#d93025", dot: "bg-[#d93025]", text: "text-[#a50e0e]" },
  { key: "other", label: "Có ý kiến", color: "#e37400", dot: "bg-[#e37400]", text: "text-[#8d5b00]" },
] as const;

export function PollSummary({ db, n }: { db: DB; n: Notice }) {
  const s = Ops.noticeStats(db, n.id);
  const counts = { agree: s.agree, disagree: s.disagree, other: s.other };
  return <div>
    <b className="block text-sm">{n.title}</b>
    <div className="mt-3 flex items-center gap-4">
      <Donut
        size={104}
        thickness={12}
        gap={3}
        total={s.total}
        segments={POLL_ROWS.map((r) => ({ key: r.key, value: counts[r.key], color: r.color, label: r.label }))}
        onSelect={() => {}}
      >
        {(sel) => sel === null
          ? <div className="text-center"><b className="block text-lg leading-none tabular-nums">{s.responded}/{s.total}</b><span className="mt-1 block text-[10px] text-muted-foreground">đã trả lời</span></div>
          : <div className="text-center"><b className="block text-lg leading-none tabular-nums">{counts[POLL_ROWS[sel].key]}</b><span className="mt-1 block max-w-16 truncate text-[10px] text-muted-foreground">{POLL_ROWS[sel].label}</span></div>}
      </Donut>
      <div className="grid min-w-0 flex-1 gap-1.5 text-xs">
        {POLL_ROWS.map((r) => <span key={r.key} className="inline-flex items-center gap-1.5"><span className={`size-2 shrink-0 rounded-full ${r.dot}`} /><b className={r.text}>{counts[r.key]}</b> {r.label}</span>)}
        <span className="text-muted-foreground"><b>{s.pending}</b> chưa trả lời</span>
      </div>
    </div>
  </div>;
}

