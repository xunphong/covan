import { Card, CardContent, CardHeader } from "@/components/motion/card";
import { Button } from "@/components/ui/button";
import { fmtDateVN, hwStatus, type DB, type Homework } from "@/lib/core";
import { plainText } from "@/lib/rich-text";
import * as Ops from "@/lib/ops";
import { Search, PageHead } from "@/portal/teacher/common";
import { faEye, faFileLines, faPenToSquare, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { Avatar, StatusBadge } from "@/portal/ui";
import { ParentContact } from "@/portal/parent-contact";

export function ParentsView({ db, filter, setFilter }: { db: DB; filter: string; setFilter: (v: string) => void }) {
  const q = filter.toLowerCase();
  const rows = db.students.filter((s) => {
    const parentText = Ops.parentsOfStudent(db, s.id).map((p) => `${p.fullName} ${p.phone}`).join(" ");
    return `${s.fullName} ${s.code} ${s.role} ${parentText}`.toLowerCase().includes(q);
  });
  return <>
    <PageHead eyebrow="DANH BẠ PHỤ HUYNH" title={`Phụ huynh lớp ${db.className}`} desc="Mỗi học sinh có một phụ huynh đại diện. Bấm để xem số của bố và mẹ." />
    <Card><CardHeader><Search value={filter} onChange={setFilter} placeholder="Tìm học sinh, phụ huynh, số điện thoại..." /></CardHeader><CardContent className="grid gap-3">
      {rows.map((s) => <div key={s.id} className="flex items-start gap-3 rounded-2xl border bg-card p-4">
        <Avatar name={s.fullName} photo={s.photo} size="md" />
        <div className="min-w-0 flex-1"><ParentContact db={db} student={s} /></div>
        <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{s.role || "—"}</span>
      </div>)}
      {!rows.length && <p className="p-6 text-center text-sm text-muted-foreground">Không có phụ huynh nào khớp với tìm kiếm.</p>}
    </CardContent></Card>
  </>;
}


type HwProps = { homework: Homework[]; filter: string; setFilter: (v: string) => void; onEdit: (id: string) => void; onDelete: (id: string) => void; onImage: (h: Homework) => void };

export function HomeworkView({ homework, filter, setFilter, onEdit, onDelete, onImage }: HwProps) {
  return <>
    <PageHead eyebrow="BÀI TẬP VỀ NHÀ" title="Phiếu bài tập" desc="Danh sách phiếu giao bài cho học sinh và phụ huynh theo dõi trực quan." />
    <Card><CardHeader><Search value={filter} onChange={setFilter} placeholder="Tìm theo tiêu đề, tên môn hoặc nội dung..." /></CardHeader><CardContent>
      {/* Điện thoại: danh sách thẻ gọn, không phải kéo ngang. */}
      <div className="grid gap-2.5 sm:hidden">
        {homework.map((h) => { const st = hwStatus(h); const subjects = h.items.map((i) => i.subject).filter(Boolean).join(" · "); return <article key={h.id} className="rounded-2xl border p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0"><b className="block break-words">{h.title}</b><small className="mt-0.5 block text-xs text-muted-foreground">{h.items.length} môn{subjects ? ` · ${subjects}` : ""}</small></div>
            <StatusBadge tone={st.cls === "green" ? "green" : st.cls === "amber" ? "amber" : st.cls === "red" ? "red" : "gray"} dot>{st.label}</StatusBadge>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Hạn nộp: <b className="font-medium text-foreground">{fmtDateVN(h.dueDate) || "—"}</b></p>
          <div className="mt-2.5 flex flex-wrap gap-1.5"><Button size="sm" variant="outline" className="rounded-full" onClick={() => onImage(h)}><Fa icon={faEye} size={15} /> Xem thẻ</Button><Button size="sm" variant="secondary" className="rounded-full" onClick={() => onEdit(h.id)}><Fa icon={faPenToSquare} size={15} /> Sửa</Button><Button size="sm" variant="destructive" className="rounded-full" onClick={() => onDelete(h.id)}><Fa icon={faTrashCan} size={15} /> Xóa</Button></div>
        </article>; })}
        {!homework.length && <p className="p-6 text-center text-sm text-muted-foreground">Chưa có phiếu bài tập nào.</p>}
      </div>
      <div className="hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[880px] table-fixed border-collapse text-sm">
        <colgroup><col className="w-[190px]" /><col /><col className="w-[110px]" /><col className="w-[120px]" /><col className="w-[230px]" /></colgroup>
        <thead><tr className="border-b text-left text-xs text-muted-foreground uppercase"><th className="p-3 font-semibold">Bài tập</th><th className="p-3 font-semibold">Môn & nội dung</th><th className="p-3 font-semibold">Hạn nộp</th><th className="p-3 font-semibold">Trạng thái</th><th className="p-3 font-semibold">Thao tác</th></tr></thead><tbody>
        {homework.map((h) => { const st = hwStatus(h); return <tr key={h.id} className="border-b align-top transition last:border-b-0 hover:bg-muted/40">
          <td className="p-3"><div className="flex items-start gap-2.5"><Fa icon={faFileLines} size={18} className="mt-0.5 shrink-0 text-muted-foreground" /><div className="min-w-0"><b className="block break-words">{h.title}</b><small className="mt-0.5 block text-muted-foreground">{h.items.length} môn</small></div></div></td>
          <td className="p-3"><div className="flex flex-col gap-1.5">{h.items.map((i, idx) => <div key={idx} className="text-sm leading-snug"><b>{i.subject || "—"}</b> <span className="text-muted-foreground line-clamp-2 whitespace-pre-line">{plainText(i.content)}</span></div>)}</div></td>
          <td className="p-3"><span className="font-medium whitespace-nowrap">{fmtDateVN(h.dueDate) || "—"}</span></td>
          <td className="p-3"><StatusBadge tone={st.cls === "green" ? "green" : st.cls === "amber" ? "amber" : st.cls === "red" ? "red" : "gray"} dot>{st.label}</StatusBadge></td>
          <td className="p-3"><div className="flex flex-nowrap items-center gap-1.5"><Button size="sm" variant="outline" className="rounded-full" onClick={() => onImage(h)}><Fa icon={faEye} size={15} /> Xem thẻ</Button><Button size="sm" variant="secondary" className="rounded-full" onClick={() => onEdit(h.id)}><Fa icon={faPenToSquare} size={15} /> Sửa</Button><Button size="sm" variant="destructive" className="rounded-full" onClick={() => onDelete(h.id)}><Fa icon={faTrashCan} size={15} /> Xóa</Button></div></td>
        </tr>; })}
        {!homework.length && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Chưa có phiếu bài tập nào.</td></tr>}
      </tbody></table>
      </div>
    </CardContent></Card>
  </>;
}
