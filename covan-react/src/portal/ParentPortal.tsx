import { useEffect, useState, type FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/motion/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { fmtDateVN, fmtDateTimeVN, toISODate, type Choice, type DB, type Homework, type Notice, type Response, type Student } from "@/lib/core";
import * as Ops from "@/lib/ops";
import { contentToHtml } from "@/lib/rich-text";
import { faBell, faCircleCheck, faClipboardList, faClockRotateLeft, faEye, faPenToSquare, faUsers, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { Fa } from "@/portal/fa";
import { SolidInfoIcon } from "@/components/icons/solid/info";
import { SolidSecureIcon } from "@/components/icons/solid/secure";
import { SolidVerifiedIcon } from "@/components/icons/solid/verified";
import { Avatar, StatusBadge } from "@/portal/ui";
import { Keypad } from "@/components/motion/keypad";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LoaderButton, useBusy } from "@/portal/loader-button";
import { ParentContact } from "@/portal/parent-contact";

type Props = { db: DB; token: string; commit: (fn: (d: DB) => void) => void; notify: (s: string) => void };

// Thẻ trắng và viền xám mảnh theo theme Google for Education.
const panel = "parent-google-panel border";
const PARENT_KEY = "co_van_2c1_parent";

// Cổng phụ huynh: mở bằng link ?p=<token>, xác minh bằng SĐT bố hoặc mẹ rồi gửi phản hồi một lần.
export default function ParentPortal({ db, token, commit, notify }: Props) {
  const target = token ? Ops.noticeByToken(db, token) : null;
  // Đã xác minh trên thiết bị này thì giữ lại, không phải nhập lại số điện thoại.
  const [student, setStudent] = useState<Student | null>(() => {
    try { const id = localStorage.getItem(PARENT_KEY); return id ? db.students.find((s) => s.id === id) ?? null : null; } catch { return null; }
  });
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);
  const [viewHw, setViewHw] = useState<Homework | null>(null);
  const [view, setView] = useState<"notices" | "homework" | "hw-history" | "history">("notices");
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [choice, setChoice] = useState<Record<string, Choice | "">>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [confirmNotice, setConfirmNotice] = useState<Notice | null>(null);
  const [doneNotice, setDoneNotice] = useState<Notice | null>(null);
  const [changeNotice, setChangeNotice] = useState<Notice | null>(null);
  const [reason, setReason] = useState("");
  const verifyBusy = useBusy(360);
  const sendBusy = useBusy(480);
  const changeBusy = useBusy(420);

  if (token && !target) {
    return <main className="parent-portal"><div className="parent-wrap"><Card><CardHeader><CardTitle as="h2">Link không còn hiệu lực</CardTitle><CardDescription>Thông báo này không tồn tại hoặc đã bị thu hồi. Vui lòng liên hệ giáo viên chủ nhiệm để nhận lại mã QR.</CardDescription></CardHeader></Card></div></main>;
  }

  const sentPolls = db.notices.filter((n) => n.status === "sent" && n.type === "poll" && (!token || n.id === target?.id));
  const pending = student ? sentPolls.filter((n) => !Ops.responseOf(db, n.id, student.id)) : [];
  const history = student ? sentPolls.map((n) => ({ n, r: Ops.responseOf(db, n.id, student.id) })).filter((x): x is { n: Notice; r: Response } => !!x.r).sort((a, b) => b.r.submittedAt.localeCompare(a.r.submittedAt)) : [];
  const today = toISODate(new Date());
  const hwDay = (h: Homework) => h.assignedDate || h.createdAt.slice(0, 10);
  const hwToday = db.homework.filter((h) => hwDay(h) === today).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const hwHistory = db.homework.filter((h) => hwDay(h) < today).sort((a, b) => hwDay(b).localeCompare(hwDay(a)));
  // Chia lịch sử bài tập theo mốc thời gian: Hôm qua, Tuần này, Tuần trước, Tháng này, Tháng trước, rồi từng tháng cũ.
  const todayDate = new Date(today + "T00:00:00");
  const weekStart = new Date(todayDate);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const prevWeekStart = new Date(weekStart);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  const prevMonth = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);
  const bucketOf = (day: string): { key: string; label: string } => {
    const d = new Date(day + "T00:00:00");
    const diff = Math.round((todayDate.getTime() - d.getTime()) / 86400000);
    if (diff === 1) return { key: "yesterday", label: "Hôm qua" };
    if (d >= weekStart) return { key: "this-week", label: "Tuần này" };
    if (d >= prevWeekStart) return { key: "last-week", label: "Tuần trước" };
    if (d.getFullYear() === todayDate.getFullYear() && d.getMonth() === todayDate.getMonth()) return { key: "this-month", label: "Tháng này" };
    if (d.getFullYear() === prevMonth.getFullYear() && d.getMonth() === prevMonth.getMonth()) return { key: "last-month", label: "Tháng trước" };
    return { key: "m-" + day.slice(0, 7), label: `Tháng ${+day.slice(5, 7)}, ${day.slice(0, 4)}` };
  };
  const hwGroups: { key: string; label: string; items: Homework[] }[] = [];
  const hwGroupIndex = new Map<string, number>();
  for (const h of hwHistory) {
    const day = hwDay(h);
    const { key, label } = bucketOf(day);
    if (!hwGroupIndex.has(key)) { hwGroupIndex.set(key, hwGroups.length); hwGroups.push({ key, label, items: [] }); }
    hwGroups[hwGroupIndex.get(key)!].items.push(h);
  }
  // Lịch sử phản hồi cũng chia theo cùng các mốc thời gian.
  const responseGroups: { key: string; label: string; items: { n: Notice; r: Response }[] }[] = [];
  const responseGroupIndex = new Map<string, number>();
  for (const item of history) {
    const d = new Date(item.r.submittedAt);
    const day = Number.isNaN(d.getTime()) ? today : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const { key, label } = bucketOf(day);
    if (!responseGroupIndex.has(key)) { responseGroupIndex.set(key, responseGroups.length); responseGroups.push({ key, label, items: [] }); }
    responseGroups[responseGroupIndex.get(key)!].items.push(item);
  }

  useEffect(() => {
    try { if (student) localStorage.setItem(PARENT_KEY, student.id); else localStorage.removeItem(PARENT_KEY); } catch { /* Trình duyệt chặn lưu trữ. */ }
  }, [student]);

  const viewResponse = viewNotice && student ? Ops.responseOf(db, viewNotice.id, student.id) : null;
  const formatPhone = (p: string) => [p.slice(0, 4), p.slice(4, 7), p.slice(7)].filter(Boolean).join(" ");
  const pressKey = (k: string) => {
    setError("");
    if (k === "delete") { setPhone((p) => p.slice(0, -1)); return; }
    if (!/^[0-9]$/.test(k)) return;
    setPhone((p) => (p.length >= 11 ? p : p + k));
  };

  const verify = (e: FormEvent) => {
    e.preventDefault();
    void verifyBusy.run(() => {
      const r = Ops.findStudentForParents(db, phone, "");
      if (r.ok) { setStudent(r.student); setError(""); } else setError(r.message);
    });
  };

  // Gõ số bằng bàn phím máy tính, phím Backspace để xóa; giữ nút bấm trên màn hình cho điện thoại.
  useEffect(() => {
    if (student) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 && e.key >= "0" && e.key <= "9") { e.preventDefault(); pressKey(e.key); return; }
      if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); pressKey("delete"); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [student]);

  const send = (n: Notice) => {
    const c = choice[n.id];
    const comment = (comments[n.id] || "").trim();
    if (!c || !student) { notify("Chọn một trong ba lựa chọn trước khi gửi"); return; }
    if (c === "other" && !comment) { notify("Nhập ý kiến của bạn trước khi gửi"); return; }
    setViewNotice(null);
    setConfirmNotice(n);
  };

  // Bấm "Gửi phản hồi" trong hộp thoại xác nhận.
  const confirmSend = () => {
    if (!confirmNotice || !student) return;
    const target = confirmNotice;
    const c = choice[target.id];
    if (!c) return;
    const comment = (comments[target.id] || "").trim();
    const who = student;
    void sendBusy.run(() => {
      commit((d) => { Ops.saveResponse(d, target, who, c, comment); });
      setChoice((x) => ({ ...x, [target.id]: "" }));
      setComments((x) => ({ ...x, [target.id]: "" }));
      setConfirmNotice(null);
      setDoneNotice(target);
      notify("Đã hoàn thành phản hồi");
    });
  };

  const requestChange = (n: Notice) => {
    if (!student) return;
    setReason("");
    setChangeNotice(n);
  };

  const confirmChange = () => {
    if (!changeNotice || !student) return;
    const r = reason.trim();
    if (!r) { notify("Nhập lý do cần chỉnh sửa"); return; }
    const target = changeNotice;
    const who = student;
    void changeBusy.run(() => {
      let ok = false;
      commit((d) => { ok = Ops.requestChange(d, target.id, who.id, r).ok; });
      setChangeNotice(null);
      notify(ok ? "Đã gửi yêu cầu" : "Yêu cầu không gửi được");
    });
  };

  const confirmChoice = confirmNotice ? choice[confirmNotice.id] : "";
  const confirmComment = confirmNotice ? (comments[confirmNotice.id] || "").trim() : "";

  return (
    <main className="parent-google">
      <div className="parent-google-wrap">
      <section className="text-center">
        <span className="parent-google-badge"><Fa icon={faUsers} size={15} /> Cổng phụ huynh · Lớp {db.className}</span>
        <h1 className="parent-google-title">Phản hồi thông báo</h1>
        <p className="parent-google-description">{student ? `Xin chào phụ huynh của ${student.fullName}.` : "Nhập số điện thoại của bố hoặc mẹ đã đăng ký với giáo viên."}</p>
      </section>
      <div className="mt-9">
      {!student ? (
        <Card className={`mb-4 ${panel}`}><CardHeader><div className="flex items-center gap-3"><SolidSecureIcon size={24} className="text-[#1a73e8]" /><CardTitle as="h2">Xác minh phụ huynh</CardTitle></div></CardHeader><CardContent>
          <form className="grid gap-4" onSubmit={verify}>
            <div className="grid gap-2 text-sm font-medium">
              <span>Số điện thoại bố hoặc mẹ <span className="text-[#d93025]">*</span></span>
              <div aria-live="polite" className="parent-google-phone flex h-16 items-center justify-center px-4 text-2xl font-medium tracking-wider tabular-nums transition">
                <input
                  value={phone ? formatPhone(phone) : ""}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                    setError("");
                    setPhone(digits);
                  }}
                  inputMode="numeric"
                  autoComplete="tel"
                  aria-label="Số điện thoại bố hoặc mẹ"
                  placeholder="Bấm số hoặc gõ bằng bàn phím"
                  className="w-full bg-transparent text-center font-medium tracking-wider outline-none placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-muted-foreground"
                />
              </div>
            </div>
            <Keypad layout="number" variant="circle" size="sm" onKeyPress={pressKey} onDeleteLongPress={() => { setPhone(""); setError(""); }} className="py-1" />
            <p className="parent-google-hint flex items-start gap-2 p-3.5 text-xs"><SolidInfoIcon size={16} className="mt-0.5 shrink-0 text-[#5f6368]" /><span>{error || "Bấm số trên bàn phím hoặc gõ trực tiếp bằng bàn phím máy tính. Chỉ cần số của bố hoặc mẹ khớp với danh sách lớp."}</span></p>
            <LoaderButton type="submit" busy={verifyBusy.busy} busyLabel="Đang kiểm tra..." className="parent-google-button h-12 text-base">Xác nhận</LoaderButton>
          </form>
        </CardContent></Card>
      ) : (
        <Card className={`mb-4 ${panel}`}><CardContent className="flex items-center gap-3">
          <Avatar name={student.fullName} photo={student.photo} size="xl" />
          <ParentContact db={db} student={student} />
        </CardContent></Card>
      )}
      {student && <div className="parent-tabs">
        <Tabs<"notices" | "homework" | "hw-history" | "history"> value={view} onValueChange={setView} variant="pill" icons="always" className="teacher-tabs">
          <TabsList wrapperClassName="teacher-tabs-list" className="teacher-tabs-inner parent-tabs-inner">
            <TabsTrigger value="notices" icon={<span className="inline-flex items-center" style={{ color: "#188038" }}><Fa icon={faBell} size={20} /></span>} className="border-transparent">Thông báo</TabsTrigger>
            <TabsTrigger value="homework" icon={<span className="inline-flex items-center" style={{ color: "#f29900" }}><Fa icon={faPenToSquare} size={20} /></span>} className="border-transparent">Bài tập hôm nay</TabsTrigger>
            <TabsTrigger value="hw-history" icon={<span className="inline-flex items-center" style={{ color: "#8430ce" }}><Fa icon={faClipboardList} size={20} /></span>} className="border-transparent">Lịch sử bài tập</TabsTrigger>
            <TabsTrigger value="history" icon={<span className="inline-flex items-center" style={{ color: "#1a73e8" }}><Fa icon={faClockRotateLeft} size={20} /></span>} className="border-transparent">Lịch sử phản hồi</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>}
      {student && view === "notices" && doneNotice && <Card className={`mb-4 ${panel}`}><CardContent className="flex items-start gap-3">
        <Fa icon={faCircleCheck} size={24} className="mt-0.5 shrink-0 text-[#188038]" />
        <div className="grid flex-1 gap-1">
          <b className="text-base text-[#137333]">Đã hoàn thành</b>
          <p className="text-sm text-muted-foreground">Cảm ơn bố/mẹ đã phản hồi thông báo “{doneNotice.title}”. Phản hồi được lưu trong mục Lịch sử phản hồi.</p>
        </div>
        <button type="button" aria-label="Đóng thông báo" onClick={() => setDoneNotice(null)} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"><Fa icon={faXmark} size={15} /></button>
      </CardContent></Card>}
      {student && view === "notices" && pending.map((n) => <Card key={n.id} className={`mb-3 ${panel}`}><CardContent className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e8f0fe] text-[#1a73e8]"><Fa icon={faClipboardList} size={18} /></span>
        <div className="min-w-0 flex-1">
          <b className="block break-words">{n.title}</b>
          <span className="text-xs text-muted-foreground">Lấy ý kiến{n.dueDate ? ` · Hạn ${fmtDateVN(n.dueDate)}` : ""}</span>
        </div>
        <Button variant="outline" size="sm" className="h-9 rounded-full px-4" onClick={() => setViewNotice(n)}><Fa icon={faEye} size={14} /> Xem</Button>
      </CardContent></Card>)}
      {student && view === "notices" && !pending.length && <Card className={`mb-4 ${panel}`}><CardContent className="grid justify-items-center gap-2 py-4 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-[#e6f4ea] text-[#188038]"><Fa icon={faCircleCheck} size={24} /></span>
        <b className="text-base">Hiện tại chưa có thông báo nào cần phản hồi</b>
        <p className="max-w-sm text-sm text-muted-foreground">{history.length ? "Bố/mẹ đã hoàn thành tất cả thông báo. Xem lại các phản hồi đã gửi trong mục Lịch sử phản hồi." : "Khi cô giáo gửi phiếu lấy ý kiến mới, thông báo sẽ hiện ở đây."}</p>
      </CardContent></Card>}
      {student && view === "homework" && <>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Fa icon={faPenToSquare} size={16} className="text-[#b06000]" />
          <h2 className="text-lg font-semibold">Hôm nay</h2>
          <span className="text-xs text-muted-foreground">· {fmtDateVN(today)}</span>
        </div>
        {hwToday.map((h) => <HomeworkCard key={h.id} h={h} />)}
        {!hwToday.length && <Card className={`mb-4 ${panel}`}><CardContent className="grid justify-items-center gap-2 py-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-[#fef7e0] text-[#b06000]"><Fa icon={faPenToSquare} size={22} /></span>
          <b className="text-base">Hôm nay chưa có bài tập nào</b>
          <p className="max-w-sm text-sm text-muted-foreground">Khi cô giáo giao phiếu bài tập hôm nay, bài tập sẽ hiện ở đây. Sang ngày khác, bài tập tự chuyển vào mục Lịch sử bài tập.</p>
        </CardContent></Card>}
      </>}
      {student && view === "hw-history" && <>
        {hwGroups.map((g) => <section key={g.key} className="mb-6">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Fa icon={faClipboardList} size={15} className="text-[#8430ce]" />
            <h2 className="text-base font-semibold">{g.label}</h2>
            <span className="text-xs text-muted-foreground">· {g.items.length} bài</span>
          </div>
          <div className="overflow-hidden rounded-2xl border">
            <table className="w-full table-fixed border-collapse text-sm">
              <thead><tr className="border-b bg-muted/40 text-left text-[11px] uppercase text-muted-foreground">
                <th className="w-[32px] px-1.5 py-2 text-center font-semibold">STT</th>
                <th className="hidden w-[82px] px-2 py-2 font-semibold sm:table-cell">Ngày giao</th>
                <th className="px-2 py-2 font-semibold">Bài tập</th>
                <th className="w-[88px] px-2 py-2 font-semibold">Hạn nộp</th>
                <th className="w-[72px] px-1.5 py-2 font-semibold">Xem</th>
              </tr></thead>
              <tbody>
                {g.items.map((h, idx) => <tr key={h.id} className="border-b align-middle last:border-b-0">
                  <td className="px-1.5 py-1.5 text-center text-xs text-muted-foreground tabular-nums">{idx + 1}</td>
                  <td className="hidden px-2 py-1.5 text-xs font-medium whitespace-nowrap tabular-nums sm:table-cell">{fmtDateVN(h.assignedDate) || "—"}</td>
                  <td className="px-2 py-1.5"><b className="block truncate" title={h.title}>{h.title}</b></td>
                  <td className="px-2 py-1.5">{fmtDateVN(h.dueDate) ? <span className="inline-block rounded-full bg-[#fce8e6] px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#a50e0e] tabular-nums">{fmtDateVN(h.dueDate)}</span> : <span className="text-xs text-muted-foreground">—</span>}</td>
                  <td className="px-1.5 py-1.5"><Button variant="outline" size="sm" className="h-7 rounded-full px-2 text-xs" onClick={() => setViewHw(h)}><Fa icon={faEye} size={11} /> Xem</Button></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>)}
        {!hwGroups.length && <Card className={`mb-4 ${panel}`}><CardContent className="grid justify-items-center gap-2 py-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-[#f3e8ff] text-[#8430ce]"><Fa icon={faClipboardList} size={22} /></span>
          <b className="text-base">Chưa có lịch sử bài tập</b>
          <p className="max-w-sm text-sm text-muted-foreground">Bài tập của hôm nay sẽ tự chuyển vào đây sau khi hết ngày.</p>
        </CardContent></Card>}
      </>}
      {student && view === "history" && !history.length && <Card className={`mb-4 ${panel}`}><CardContent className="grid justify-items-center gap-2 py-4 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-[#e8f0fe] text-[#1a73e8]"><Fa icon={faClockRotateLeft} size={22} /></span>
        <b className="text-base">Chưa có phản hồi nào</b>
        <p className="max-w-sm text-sm text-muted-foreground">Sau khi bố/mẹ gửi phản hồi, thông báo đã hoàn thành sẽ hiện ở đây.</p>
      </CardContent></Card>}
      {student && view === "history" && responseGroups.length > 0 && <>
        {responseGroups.map((g) => <section key={g.key} className="mb-6">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Fa icon={faClockRotateLeft} size={15} className="text-[#1a73e8]" />
            <h2 className="text-base font-semibold">{g.label}</h2>
            <span className="text-xs text-muted-foreground">· {g.items.length} phản hồi</span>
          </div>
          <div className="overflow-hidden rounded-2xl border">
            <table className="w-full table-fixed border-collapse text-sm">
              <thead><tr className="border-b bg-muted/40 text-left text-[11px] uppercase text-muted-foreground">
                <th className="w-[32px] px-1.5 py-2 text-center font-semibold">STT</th>
                <th className="w-[78px] px-2 py-2 font-semibold">Ngày</th>
                <th className="px-2 py-2 font-semibold">Thông báo</th>
                <th className="hidden w-[62px] px-2 py-2 font-semibold sm:table-cell">Trả lời</th>
                <th className="w-[72px] px-1.5 py-2 font-semibold">Xem</th>
              </tr></thead>
              <tbody>
                {g.items.map(({ n, r }, idx) => {
                  const [date, time] = fmtDateTimeVN(r.submittedAt).split(" ");
                  return <tr key={n.id} className="border-b align-middle last:border-b-0">
                    <td className="px-1.5 py-1.5 text-center text-xs text-muted-foreground tabular-nums">{idx + 1}</td>
                    <td className="px-2 py-1.5"><span className="block text-xs font-medium whitespace-nowrap tabular-nums">{date}</span><span className="block text-[11px] whitespace-nowrap text-muted-foreground tabular-nums">{time}</span></td>
                    <td className="px-2 py-1.5"><b className="block truncate" title={n.title}>{n.title}</b>{r.changeRequest && !r.changeRequest.resolved && <StatusBadge tone="amber">Chờ xử lý</StatusBadge>}</td>
                    <td className="hidden px-2 py-1.5 text-xs font-medium whitespace-nowrap sm:table-cell">{Ops.responseChoiceLabel(n, r.choice)}</td>
                    <td className="px-1.5 py-1.5"><Button variant="outline" size="sm" className="h-7 rounded-full px-2 text-xs" onClick={() => setViewNotice(n)}><Fa icon={faEye} size={11} /> Xem</Button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>)}
        <p className="-mt-2 mb-4 text-xs text-muted-foreground">Đã gửi thì không tự sửa được. Cần đổi thì bấm Xem rồi chọn Yêu cầu sửa để gửi lời nhắn cho cô giáo.</p>
      </>}
      <p className="mt-6 text-center text-xs text-[#5f6368]">Bản demo lưu trên thiết bị này, không dùng dữ liệu cá nhân thật.</p>
      </div>

      <Dialog open={!!viewHw} onOpenChange={(o) => { if (!o) setViewHw(null); }}>
        <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto rounded-3xl p-5 sm:max-w-lg">
          <DialogHeader className="gap-1.5 pr-8">
            <Badge className="w-fit">BÀI TẬP</Badge>
            <DialogTitle className="text-lg leading-snug font-medium">{viewHw?.title}</DialogTitle>
            <DialogDescription>Giao: {viewHw ? fmtDateVN(viewHw.assignedDate) || "—" : ""}{viewHw?.dueDate ? ` · Hạn nộp: ${fmtDateVN(viewHw.dueDate)}` : ""}</DialogDescription>
          </DialogHeader>
          {viewHw && <HomeworkDetail h={viewHw} />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewNotice} onOpenChange={(o) => { if (!o && !sendBusy.busy) setViewNotice(null); }}>
        <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto rounded-3xl p-5 sm:max-w-lg">
          <DialogHeader className="gap-1.5 pr-8">
            <Badge className="w-fit">LẤY Ý KIẾN</Badge>
            <DialogTitle className="text-lg leading-snug font-medium">{viewNotice?.title}</DialogTitle>
            <DialogDescription className="whitespace-pre-line">{viewNotice?.content}</DialogDescription>
          </DialogHeader>
          {viewNotice && (viewResponse ? (
            <div className="grid gap-2 rounded-2xl border bg-muted/50 p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2"><StatusBadge tone="green" dot>Đã hoàn thành</StatusBadge><span className="text-xs text-muted-foreground">{fmtDateTimeVN(viewResponse.submittedAt)}</span></div>
              <b className="text-base">{Ops.responseChoiceLabel(viewNotice, viewResponse.choice)}</b>
              {viewResponse.comment && <p className="whitespace-pre-line">{viewResponse.comment}</p>}
              <Button variant="outline" size="sm" className="mt-1 w-fit rounded-full" onClick={() => { const nn = viewNotice; setViewNotice(null); requestChange(nn); }}>Yêu cầu sửa</Button>
            </div>
          ) : (
            <>
              <div className="grid gap-2.5">
                {([
                  { key: "agree" as Choice, tag: "A", label: viewNotice.agreeLabel },
                  { key: "disagree" as Choice, tag: "B", label: viewNotice.disagreeLabel },
                  ...(viewNotice.allowOther ? [{ key: "other" as Choice, tag: "C", label: "Ý kiến khác" }] : []),
                ]).map((o) => {
                  const on = choice[viewNotice.id] === o.key;
                  return <button key={o.key} type="button" aria-pressed={on} onClick={() => setChoice((x) => ({ ...x, [viewNotice.id]: o.key }))}
                    className="parent-google-choice flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left text-base transition active:scale-[.99]"
                    data-selected={on || undefined}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-medium ${on ? "bg-[#e8f0fe] text-[#174ea6]" : "bg-[#f1f3f4] text-[#5f6368]"}`}>{o.tag}</span>
                    <span className="flex-1">{o.label}</span>
                    {on && <Fa icon={faCircleCheck} size={22} />}
                  </button>;
                })}
              </div>
              {viewNotice.allowOther && choice[viewNotice.id] === "other" && <Textarea rows={3} placeholder="Nhập ý kiến của bạn..." value={comments[viewNotice.id] || ""} onChange={(e) => setComments((x) => ({ ...x, [viewNotice.id]: e.target.value }))} />}
              <Button className="parent-google-button h-12 w-full text-base font-medium" onClick={() => send(viewNotice)}>Xem lại và gửi</Button>
            </>
          ))}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmNotice} onOpenChange={(o) => { if (!o && !sendBusy.busy) setConfirmNotice(null); }}>
        <DialogContent className="gap-4 rounded-3xl p-5 sm:max-w-md">
          <DialogHeader className="gap-1.5">
            <DialogTitle className="flex items-center gap-2.5 text-lg leading-snug font-medium"><SolidVerifiedIcon size={22} className="text-[#1a73e8]" /> Gửi phản hồi cho {student?.fullName}?</DialogTitle>
            <DialogDescription>Kiểm tra lại trước khi gửi. Sau khi gửi sẽ không tự sửa được.</DialogDescription>
          </DialogHeader>
          {confirmNotice && confirmChoice && <div className="grid gap-1 rounded-2xl border bg-muted/50 p-3.5 text-sm">
            <span className="text-xs text-muted-foreground">{confirmNotice.title}</span>
            <b className="text-base">{Ops.responseChoiceLabel(confirmNotice, confirmChoice as Choice)}</b>
            {confirmComment && <p>{confirmComment}</p>}
          </div>}
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" className="h-12 rounded-2xl text-base" disabled={sendBusy.busy} onClick={() => setConfirmNotice(null)}>Hủy</Button>
            <LoaderButton busy={sendBusy.busy} busyLabel="Đang gửi..." className="h-12 rounded-2xl text-base font-semibold" onClick={confirmSend}>Gửi phản hồi</LoaderButton>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!changeNotice} onOpenChange={(o) => { if (!o && !changeBusy.busy) setChangeNotice(null); }}>
        <DialogContent className="gap-4 rounded-3xl p-5 sm:max-w-md">
          <DialogHeader className="gap-1.5">
            <DialogTitle className="text-lg leading-snug font-medium">Yêu cầu chỉnh sửa phản hồi</DialogTitle>
            <DialogDescription>Cho cô giáo biết lý do cần đổi. Cô sẽ xem và cập nhật lại.</DialogDescription>
          </DialogHeader>
          <Textarea rows={4} autoFocus placeholder="Ví dụ: Con bị ốm nên không tham gia được..." value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" className="h-12 rounded-2xl text-base" disabled={changeBusy.busy} onClick={() => setChangeNotice(null)}>Hủy</Button>
            <LoaderButton busy={changeBusy.busy} busyLabel="Đang gửi..." className="h-12 rounded-2xl text-base font-semibold" onClick={confirmChange}>Gửi yêu cầu</LoaderButton>
          </div>
        </DialogContent>
      </Dialog>
    </div></main>
  );
}

// Nội dung chi tiết bài tập: các môn, nội dung và nhắc nhở.
function HomeworkDetail({ h }: { h: Homework }) {
  return <div className="grid gap-3">
    {h.items.map((i, idx) => <div key={idx} className="grid gap-1 border-b pb-3 text-sm last:border-b-0 last:pb-0">
      <b className="text-[#1a73e8]">{i.subject || "Nội dung khác"}</b>
      <div className="hw-rich" dangerouslySetInnerHTML={{ __html: contentToHtml(i.content) }} />
    </div>)}
    {h.reminder && <div className="rounded-2xl border border-[#ceead6] bg-[#e6f4ea] p-3.5">
      <p className="text-xs font-semibold tracking-wide text-[#137333] uppercase">Nhắc nhở</p>
      <p className="mt-1 text-sm whitespace-pre-wrap">{h.reminder}</p>
    </div>}
  </div>;
}

// Thẻ bài tập dành cho phụ huynh: đủ các môn, nội dung và nhắc nhở.
function HomeworkCard({ h }: { h: Homework }) {
  return <Card className={`mb-3 ${panel}`}>
    <CardHeader className="gap-1">
      <CardTitle as="h3">{h.title}</CardTitle>
      <CardDescription>Giao: {fmtDateVN(h.assignedDate) || "—"}{h.dueDate ? ` · Hạn nộp: ${fmtDateVN(h.dueDate)}` : ""}</CardDescription>
    </CardHeader>
    <CardContent><HomeworkDetail h={h} /></CardContent>
  </Card>;
}
