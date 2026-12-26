import { Card, CardContent, CardHeader } from "@/components/motion/card";
import { Button } from "@/components/ui/button";
import { fmtDateVN, type DB, type Notice, type Student } from "@/lib/core";
import * as Ops from "@/lib/ops";
import { Search, PageHead } from "@/portal/teacher/common";
import { faClipboardList, faEnvelope, faPenToSquare, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { SolidUploadIcon } from "@/components/icons/solid/upload";
import { SolidDownloadIcon } from "@/components/icons/solid/download";
import { Avatar, PollBar, StatusBadge } from "@/portal/ui";

type NoticeProps = { db: DB; notices: Notice[]; filter: string; setFilter: (v: string) => void; onEdit: (id: string) => void; onReport: (id: string) => void; onQR: (id: string) => void; onDelete: (id: string) => void };

export function NoticesView({ db, notices, filter, setFilter, onEdit, onReport, onQR, onDelete }: NoticeProps) {
  return <>
    <PageHead eyebrow="THÔNG BÁO & PHIẾU HỎI" title={`Thông báo lớp ${db.className}`} desc="Tạo, sửa, xóa và xem thống kê phản hồi của phụ huynh." />
    <Card><CardHeader><Search value={filter} onChange={setFilter} placeholder="Tìm theo tiêu đề hoặc nội dung" /></CardHeader><CardContent className="grid gap-2">
      {notices.map((n) => <NoticeRow key={n.id} db={db} n={n} onEdit={onEdit} onReport={onReport} onQR={onQR} onDelete={onDelete} />)}
      {!notices.length && <p className="py-8 text-center text-sm text-muted-foreground">Chưa có thông báo.</p>}
    </CardContent></Card>
  </>;
}

function NoticeRow({ db, n, onEdit, onReport, onQR, onDelete }: Omit<NoticeProps, "notices" | "filter" | "setFilter" | "onNew"> & { n: Notice }) {
  const s = n.type === "poll" ? Ops.noticeStats(db, n.id) : null;
  return <div className="rounded-xl border p-4 transition hover:border-primary/40 hover:bg-muted/30">
    <div className="flex flex-wrap items-start gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e8f0fe] text-[#1a73e8]">{n.type === "poll" ? <Fa icon={faClipboardList} size={20} /> : <Fa icon={faEnvelope} size={20} />}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><b className="text-base">{n.title}</b><StatusBadge tone={n.status === "draft" ? "amber" : "green"} dot>{n.status === "draft" ? "Bản nháp" : "Đang mở"}</StatusBadge><StatusBadge tone={n.type === "poll" ? "blue" : "gray"}>{n.type === "poll" ? "Lấy ý kiến" : "Thông báo"}</StatusBadge></div>
        <p className="mt-1 text-sm text-muted-foreground">{n.content}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{fmtDateVN(n.createdAt.slice(0, 10))}</span>{n.dueDate && <span>· Hạn {fmtDateVN(n.dueDate)}</span>}{s && <span>· {s.responded}/{s.total} đã phản hồi</span>}</div>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap"><Button size="sm" variant="secondary" onClick={() => onQR(n.id)}>QR / link</Button>{n.type === "poll" && <Button size="sm" variant="secondary" onClick={() => onReport(n.id)}>Kết quả</Button>}<Button size="sm" variant="secondary" onClick={() => onEdit(n.id)}><Fa icon={faPenToSquare} size={15} /> Sửa</Button><Button size="sm" variant="destructive" onClick={() => onDelete(n.id)}><Fa icon={faTrashCan} size={15} /> Xóa</Button></div>
    </div>
    {s && <div className="mt-3 border-t pt-3"><PollBar agree={s.agree} disagree={s.disagree} other={s.other} responded={s.responded} /></div>}
  </div>;
}

type StudentProps = { db: DB; students: Student[]; filter: string; setFilter: (v: string) => void; onEdit: (id: string) => void; onDelete: (id: string) => void; onExport: () => void; onImport: () => void };

export function StudentsView({ db, students, filter, setFilter, onEdit, onDelete, onExport, onImport }: StudentProps) {
  return <>
    <PageHead eyebrow="DANH SÁCH LỚP" title={`Học sinh lớp ${db.className}`} desc="Thông tin, chức vụ và liên hệ phụ huynh."><Button variant="secondary" onClick={onImport}><SolidUploadIcon size={16} className="text-emerald-700" /> Nhập CSV</Button><Button variant="secondary" onClick={onExport}><SolidDownloadIcon size={16} className="text-slate-600" /> Xuất CSV</Button></PageHead>
    <Card><CardHeader><Search value={filter} onChange={setFilter} placeholder="Tìm tên, mã, chức vụ..." /></CardHeader><CardContent>
      {/* Điện thoại: danh sách thẻ gọn, không phải kéo ngang. */}
      <div className="grid gap-2.5 sm:hidden">
        {students.map((s) => { const f = Ops.getParent(db, s.id, "father"), m = Ops.getParent(db, s.id, "mother"); return <div key={s.id} className="rounded-2xl border p-3.5">
          <div className="flex items-start gap-3">
            <Avatar name={s.fullName} photo={s.photo} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><b className="break-words">{s.fullName}</b><StatusBadge tone={s.role && s.role !== "Học sinh" ? "pink" : "gray"}>{s.role || "Học sinh"}</StatusBadge></div>
              <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted-foreground"><span>{s.code || "—"}</span>{fmtDateVN(s.dob) && <span>· Sinh {fmtDateVN(s.dob)}</span>}</div>
              <p className="mt-1.5 text-xs text-muted-foreground"><span>Bố: <b className="font-medium text-foreground">{f?.fullName || "—"}</b></span> · <span>Mẹ: <b className="font-medium text-foreground">{m?.fullName || "—"}</b></span></p>
              <div className="mt-2.5 flex gap-2"><Button size="sm" variant="secondary" onClick={() => onEdit(s.id)}>Sửa</Button><Button size="sm" variant="destructive" onClick={() => onDelete(s.id)}>Xóa</Button></div>
            </div>
          </div>
        </div>; })}
        {!students.length && <p className="p-6 text-center text-sm text-muted-foreground">Không tìm thấy học sinh.</p>}
      </div>
      <div className="hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[600px] border-collapse text-sm"><thead><tr className="border-b text-left text-xs uppercase text-muted-foreground"><th className="p-2">Học sinh</th><th>Ngày sinh</th><th>Chức vụ</th><th>Phụ huynh</th><th>Thao tác</th></tr></thead><tbody>
        {students.map((s) => { const f = Ops.getParent(db, s.id, "father"), m = Ops.getParent(db, s.id, "mother"); return <tr key={s.id} className="border-b transition hover:bg-muted/40">
          <td className="p-2"><div className="flex items-center gap-2.5"><Avatar name={s.fullName} photo={s.photo} size="md" /><div><b>{s.fullName}</b><small className="block text-muted-foreground">{s.code}</small></div></div></td>
          <td>{fmtDateVN(s.dob) || "—"}</td><td><StatusBadge tone={s.role && s.role !== "Học sinh" ? "pink" : "gray"}>{s.role || "Học sinh"}</StatusBadge></td><td>{f?.fullName || "—"} · {m?.fullName || "—"}</td>
          <td className="flex flex-wrap gap-2 p-2"><Button size="sm" variant="secondary" onClick={() => onEdit(s.id)}>Sửa</Button><Button size="sm" variant="destructive" onClick={() => onDelete(s.id)}>Xóa</Button></td></tr>; })}
        {!students.length && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Không tìm thấy học sinh.</td></tr>}
      </tbody></table>
      </div>
    </CardContent></Card>
  </>;
}
