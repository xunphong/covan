import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { loadDB, saveDB } from "@/lib/db";
import type { DB, Homework, Notice } from "@/lib/core";
import * as Ops from "@/lib/ops";
import { RoleChooser, TeacherLogin } from "@/portal/Login";
import ParentPortal from "@/portal/ParentPortal";
import { HomeView } from "@/portal/teacher/common";
import { NoticesView, StudentsView } from "@/portal/teacher/views";
import { HomeworkView, ParentsView } from "@/portal/teacher/views2";
import { NoticeForm, StudentForm } from "@/portal/forms";
import { HomeworkForm } from "@/portal/homework-form";
import { QRShare, Report, HomeworkShareCard } from "@/portal/share";
import { exportStudents } from "@/portal/teacher/tools";
import ImportCSV from "@/portal/import-csv";
import { ConfirmDialog } from "@/portal/confirm-dialog";
import { Shell, type View } from "@/portal/shell";

type Modal = { kind: "notice" | "student" | "homework" | "homework-preview" | "report" | "qr" | "import" | null; id?: string };

export default function Portal() {
  const [db, setDb] = useState<DB | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<View>("home");
  const [filter, setFilter] = useState("");
  const [noticeType, setNoticeType] = useState<"poll" | "info">("poll");
  const [modal, setModal] = useState<Modal>({ kind: null });
  const [toast, setToast] = useState("");
  const [teacher, setTeacher] = useState(() => sessionStorage.getItem("cv_teacher_session") === "1");
  const [role, setRole] = useState<"" | "teacher" | "parent">("");
  const [publicToken] = useState(() => new URLSearchParams(location.search).get("p") || "");
  const [previewHomework, setPreviewHomework] = useState<Homework | null>(null);
  const [confirmBox, setConfirmBox] = useState<{ title: string; description: string; confirmLabel: string; tone: "danger" | "warning"; onConfirm: () => void } | null>(null);
  useEffect(() => { if (toast) { const id = window.setTimeout(() => setToast(""), 2400); return () => window.clearTimeout(id); } }, [toast]);
  const notify = (s: string) => setToast(s);
  useEffect(() => {
    let mounted = true;
    loadDB().then((d) => { if (mounted) { setDb(d); setIsLoading(false); } }).catch(() => { if (mounted) { setIsLoading(false); } });
    return () => { mounted = false; };
  }, []);
  const commit = (fn: (d: DB) => void) => { if (!db) return; const draft = structuredClone(db); fn(draft); setDb(draft); void saveDB(draft); };
  const open = (kind: NonNullable<Modal["kind"]>, id?: string) => { if (kind === "notice") setNoticeType(id ? Ops.noticeById(db!, id)?.type ?? "poll" : "poll"); setModal({ kind, id }); };
  const close = () => setModal({ kind: null });
  const logout = () => { sessionStorage.removeItem("cv_teacher_session"); setTeacher(false); setRole(""); setView("home"); };

  if (isLoading || !db) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background">
        <p className="text-muted-foreground">Đang tải cổng lớp…</p>
      </main>
    );
  }
  if (publicToken) return <ParentPortal db={db} token={publicToken} commit={commit} notify={notify} />;
  if (!teacher) {
    if (role === "teacher") return <TeacherLogin onBack={() => setRole("")} onSuccess={() => { sessionStorage.setItem("cv_teacher_session", "1"); setTeacher(true); }} />;
    if (role === "parent") return <ParentPortal db={db} token="" commit={commit} notify={notify} />;
    return <RoleChooser onPick={setRole} />;
  }
  const f = filter.toLowerCase();
  const remove = (type: "student" | "notice" | "homework", id: string) => {
    const title = type === "student" ? "Xóa học sinh?" : type === "notice" ? "Xóa thông báo?" : "Xóa phiếu bài tập?";
    const description = type === "student" ? "Học sinh và phản hồi của học sinh này sẽ bị xóa." : type === "notice" ? "Thông báo và toàn bộ phản hồi liên quan sẽ bị xóa." : "Phiếu bài tập này sẽ bị xóa.";
    setConfirmBox({ title, description, confirmLabel: "Xóa", tone: "danger", onConfirm: () => {
      commit((d) => { if (type === "student") Ops.deleteStudent(d, id); else if (type === "notice") Ops.deleteNotice(d, id); else Ops.deleteHomework(d, id); });
      notify("Đã xóa");
    } });
  };

  const dialogTitle = modal.kind === "notice" ? `${modal.id ? "Sửa thông báo" : "Tạo thông báo"}${noticeType === "poll" ? " / Lấy ý kiến" : ""}` : modal.kind === "student" ? (modal.id ? "Cập nhật học sinh" : "Thêm học sinh") : modal.kind === "homework" ? (modal.id ? "Sửa phiếu bài tập" : "Tạo phiếu bài tập") : modal.kind === "homework-preview" ? "Xem trước bài tập" : modal.kind === "report" ? "Báo cáo kết quả" : modal.kind === "qr" ? "Mã QR phụ huynh" : "Nhập danh sách học sinh (CSV)";
  return <>
    <Shell db={db} view={view} onView={(v) => { setView(v); setFilter(""); }} onLogout={logout} onCreate={(kind) => open(kind)}>
      {view === "home" && <HomeView db={db} onView={() => setView("notices")} />}
      {view === "notices" && <NoticesView db={db} notices={db.notices.filter((n) => `${n.title} ${n.content}`.toLowerCase().includes(f))} filter={filter} setFilter={setFilter} onEdit={(id) => open("notice", id)} onReport={(id) => open("report", id)} onQR={(id) => open("qr", id)} onDelete={(id) => remove("notice", id)} />}
      {view === "students" && <StudentsView db={db} students={db.students.filter((s) => `${s.fullName} ${s.code} ${s.role}`.toLowerCase().includes(f))} filter={filter} setFilter={setFilter} onEdit={(id) => open("student", id)} onDelete={(id) => remove("student", id)} onExport={() => exportStudents(db)} onImport={() => open("import")} />}
      {view === "parents" && <ParentsView db={db} filter={filter} setFilter={setFilter} />}
      {view === "homework" && <HomeworkView homework={db.homework.filter((h) => `${h.title} ${h.items.map((i) => i.subject + " " + i.content).join(" ")}`.toLowerCase().includes(f))} filter={filter} setFilter={setFilter} onEdit={(id) => open("homework", id)} onDelete={(id) => remove("homework", id)} onImage={(h) => { setPreviewHomework(h); setModal({ kind: "homework-preview", id: h.id }); }} />}
    </Shell>
    <Dialog open={!!modal.kind} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className={modal.kind === "homework-preview" ? "max-h-[92vh] overflow-y-auto rounded-3xl bg-transparent p-0 shadow-none ring-0 sm:max-w-md [&>[data-slot=dialog-close]]:top-3.5 [&>[data-slot=dialog-close]]:right-3.5" : `max-h-[92vh] overflow-y-auto rounded-2xl p-5 sm:p-6 ${modal.kind === "homework" ? "sm:max-w-3xl" : "sm:max-w-2xl"}`}>
        <DialogHeader className={modal.kind === "homework-preview" ? "sr-only" : undefined}><DialogTitle>{dialogTitle}</DialogTitle><DialogDescription>Lớp {db.className}</DialogDescription></DialogHeader>
        {modal.kind === "notice" && <NoticeForm initial={modal.id ? Ops.noticeById(db, modal.id) : null} onCancel={close} onTypeChange={setNoticeType} onSave={(x) => { let made: Notice | null = null; commit((d) => { made = modal.id ? Ops.updateNotice(d, modal.id!, x) : Ops.createNotice(d, x); }); close(); notify("Đã lưu thông báo"); if (made && !modal.id) open("qr", (made as Notice).id); }} />}
        {modal.kind === "student" && <StudentForm initial={modal.id ? Ops.studentById(db, modal.id) : null} db={db} onCancel={close} onSave={(x) => {
          const save = () => { commit((d) => { if (modal.id) Ops.updateStudent(d, modal.id, x); else Ops.createStudent(d, x); }); close(); notify("Đã lưu học sinh"); };
          const dup = Ops.findDuplicates(db, x, modal.id);
          if (dup.length) {
            setConfirmBox({ title: "Có học sinh trùng thông tin", description: "Trùng: " + dup.map((d) => `${d.student.fullName} (${d.reasons.join(", ")})`).join("; ") + ". Vẫn lưu học sinh này?", confirmLabel: "Vẫn lưu", tone: "warning", onConfirm: save });
            return;
          }
          save();
        }} />}
        {modal.kind === "homework" && <HomeworkForm initial={modal.id ? db.homework.find((h) => h.id === modal.id) : null} className={db.className} notify={notify} onCancel={close} onSave={(x) => { let made: Homework | null = null; commit((d) => { made = modal.id ? Ops.updateHomework(d, modal.id!, x) : Ops.createHomework(d, x); }); close(); notify("Đã lưu phiếu bài tập"); if (made && !modal.id) { setPreviewHomework(made); setModal({ kind: "homework-preview", id: (made as Homework).id }); } }} />}
        {modal.kind === "homework-preview" && <HomeworkShareCard homework={previewHomework ?? null} className={db.className} notify={notify} />}
        {modal.kind === "report" && <Report db={db} notice={Ops.noticeById(db, modal.id || "")} />}
        {modal.kind === "qr" && <QRShare notice={Ops.noticeById(db, modal.id || "")} notify={notify} />}
        {modal.kind === "import" && <ImportCSV db={db} commit={commit} notify={notify} />}
      </DialogContent>
    </Dialog>
    <ConfirmDialog open={!!confirmBox} onOpenChange={(o) => { if (!o) setConfirmBox(null); }} title={confirmBox?.title ?? ""} description={confirmBox?.description} confirmLabel={confirmBox?.confirmLabel} tone={confirmBox?.tone} onConfirm={() => { const c = confirmBox; setConfirmBox(null); c?.onConfirm(); }} />
    {toast && <div className="toast show" role="status">{toast}</div>}
  </>;
}
