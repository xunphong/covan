// Các thao tác dữ liệu thuần, tương ứng với nghiệp vụ trong js/core.js.
import { fmtDateTimeVN, norm, normPhone, placeholderPhoto, toISODate, token, type Choice, type DB, type Homework, type Notice, type Parent, type Response, type Student } from "@/lib/core";
import { seedDB } from "@/lib/seed";
import { saveDB } from "@/lib/db";

const uid = (p: string) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const parentsOfStudent = (d: DB, id: string) => d.parents.filter((p) => p.studentId === id);
export const getParent = (d: DB, id: string, r: "father" | "mother") => d.parents.find((p) => p.studentId === id && p.relation === r) ?? null;
export const studentById = (d: DB, id: string) => d.students.find((s) => s.id === id) ?? null;
export const noticeById = (d: DB, id: string) => d.notices.find((n) => n.id === id) ?? null;
export const noticeByToken = (d: DB, t: string) => d.notices.find((n) => n.publicToken === t) ?? null;

export const responseOf = (d: DB, nid: string, sid: string) => d.responses.filter((r) => r.noticeId === nid && r.studentId === sid).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0] ?? null;
export function noticeStats(d: DB, id: string) {
  const latest = new Map<string, Response>();
  d.responses.filter((r) => r.noticeId === id).forEach((r) => { const old = latest.get(r.studentId); if (!old || r.submittedAt > old.submittedAt) latest.set(r.studentId, r); });
  const responses = d.students.map((student) => ({ student, response: latest.get(student.id) })).filter((x): x is { student: Student; response: Response } => !!x.response);
  return { notice: noticeById(d, id), total: d.students.length, responded: responses.length,
    agree: responses.filter((x) => x.response.choice === "agree").length,
    disagree: responses.filter((x) => x.response.choice === "disagree").length,
    other: responses.filter((x) => x.response.choice === "other").length,
    pending: Math.max(0, d.students.length - responses.length), responses,
    changeRequests: responses.filter((x) => x.response.changeRequest && !x.response.changeRequest.resolved) };
}

export function findStudentForParents(d: DB, fatherPhone: string, motherPhone: string) {
  const phones = [normPhone(fatherPhone), normPhone(motherPhone)].filter(Boolean);
  if (!phones.length) return { ok: false as const, message: "Vui lòng nhập số điện thoại của bố hoặc mẹ." };
  const found = d.students.filter((s) => parentsOfStudent(d, s.id).some((p) => normPhone(p.phone) && phones.includes(normPhone(p.phone))));
  if (found.length === 1) return { ok: true as const, student: found[0], parents: parentsOfStudent(d, found[0].id) };
  return { ok: false as const, message: found.length ? "Số điện thoại khớp nhiều học sinh. Vui lòng liên hệ giáo viên." : "Không tìm thấy số điện thoại trong danh sách lớp. Vui lòng kiểm tra lại." };
}

export function createStudent(d: DB, x: Partial<Student> & { fatherName?: string; fatherPhone?: string; motherName?: string; motherPhone?: string }) {
  const max = d.students.reduce((n, s) => { const m = /^HS(\d+)$/i.exec(s.code || ""); return m ? Math.max(n, +m[1]) : n; }, 0);
  const s: Student = { id: uid("hs"), code: (x.code || "").trim() || "HS" + String(max + 1).padStart(3, "0"), fullName: (x.fullName || "").trim(), gender: x.gender || "", dob: x.dob || "", role: x.role || "Học sinh", photo: x.photo || placeholderPhoto(x.fullName || "", d.students.length) };
  d.students.push(s);
  setParent(d, s.id, "father", x.fatherName || "", x.fatherPhone || "");
  setParent(d, s.id, "mother", x.motherName || "", x.motherPhone || "");
  return s;
}

export function setParent(d: DB, id: string, relation: "father" | "mother", fullName: string, phone: string) {
  const p = getParent(d, id, relation);
  if (!fullName.trim() && !phone.trim()) { if (p) d.parents = d.parents.filter((x) => x.id !== p.id); return; }
  if (p) { p.fullName = fullName.trim(); p.phone = phone.trim(); return; }
  d.parents.push({ id: uid("ph"), studentId: id, relation, fullName: fullName.trim(), phone: phone.trim() });
}

export function updateStudent(d: DB, id: string, x: Partial<Student> & { fatherName?: string; fatherPhone?: string; motherName?: string; motherPhone?: string }) {
  const s = studentById(d, id); if (!s) return null;
  for (const k of ["code", "fullName", "gender", "dob", "role"] as const) if (x[k] !== undefined) (s as any)[k] = x[k];
  if (x.photo) s.photo = x.photo;
  const f = getParent(d, id, "father"), m = getParent(d, id, "mother");
  setParent(d, id, "father", x.fatherName ?? f?.fullName ?? "", x.fatherPhone ?? f?.phone ?? "");
  setParent(d, id, "mother", x.motherName ?? m?.fullName ?? "", x.motherPhone ?? m?.phone ?? "");
  return s;
}

export function addStudent(d: DB, x: Partial<Student> & { fatherName?: string; fatherPhone?: string; motherName?: string; motherPhone?: string }) { return createStudent(d, x); }

export function deleteStudent(d: DB, id: string) {
  d.students = d.students.filter((s) => s.id !== id);
  d.parents = d.parents.filter((p) => p.studentId !== id);
  d.responses = d.responses.filter((r) => r.studentId !== id);
}

export function createNotice(d: DB, x: Partial<Notice>) {
  const now = new Date().toISOString();
  const n: Notice = { id: uid("tb"), publicToken: token(), title: (x.title || "").trim(), content: (x.content || "").trim(), type: x.type === "poll" ? "poll" : "info", agreeLabel: (x.agreeLabel || "").trim() || "Có", disagreeLabel: (x.disagreeLabel || "").trim() || "Không", allowOther: x.allowOther !== false, audience: x.audience || "all", status: x.status === "draft" ? "draft" : "sent", createdAt: now, updatedAt: now, dueDate: x.dueDate || "" };
  d.notices.unshift(n);
  return n;
}

export function updateNotice(d: DB, id: string, x: Partial<Notice>) {
  const n = noticeById(d, id); if (!n) return null;
  for (const k of ["title", "content", "agreeLabel", "disagreeLabel", "audience", "dueDate"] as const) if (x[k] !== undefined) (n as any)[k] = x[k];
  if (x.type !== undefined) n.type = x.type === "poll" ? "poll" : "info";
  if (x.allowOther !== undefined) n.allowOther = x.allowOther !== false;
  if (x.status !== undefined) n.status = x.status === "draft" ? "draft" : "sent";
  n.updatedAt = new Date().toISOString();
  return n;
}

export function deleteNotice(d: DB, id: string) {
  d.notices = d.notices.filter((n) => n.id !== id);
  d.responses = d.responses.filter((r) => r.noticeId !== id);
}

export function saveResponse(d: DB, n: Notice, s: Student, choice: Choice, comment: string) {
  if (responseOf(d, n.id, s.id)) return { ok: false as const, reason: "LOCKED" };
  const r: Response = { id: uid("pl"), noticeId: n.id, studentId: s.id, choice, comment: String(comment || "").trim(), submittedAt: new Date().toISOString(), changeRequest: null };
  d.responses.push(r);
  return { ok: true as const, response: r };
}

export function requestChange(d: DB, nid: string, sid: string, reason: string) {
  const r = responseOf(d, nid, sid);
  if (!r) return { ok: false as const, message: "Chưa có phản hồi." };
  if (r.changeRequest && !r.changeRequest.resolved) return { ok: false as const, message: "Yêu cầu trước đó đang chờ xử lý." };
  r.changeRequest = { reason: String(reason || "").trim() || "Phụ huynh muốn điều chỉnh.", requestedAt: new Date().toISOString(), resolved: false };
  return { ok: true as const, response: r };
}

export function resetResponse(d: DB, nid: string, sid: string) {
  const r = responseOf(d, nid, sid); if (!r) return false;
  d.responses = d.responses.filter((x) => x.id !== r.id);
  return true;
}

export const responseChoiceLabel = (n: Notice, c: Choice) => (c === "agree" ? n.agreeLabel || "Có" : c === "disagree" ? n.disagreeLabel || "Không" : "Ý kiến khác");

export function createHomework(d: DB, x: Partial<Homework>) {
  const h: Homework = { id: uid("bt"), title: String(x.title || "").trim(), assignedDate: x.assignedDate || "", dueDate: x.dueDate || "", items: (x.items || []).filter((i) => String(i.subject || "").trim() || String(i.content || "").trim()).map((i) => ({ subject: String(i.subject || "").trim(), content: String(i.content || "").trim() })), reminder: String(x.reminder || "").trim(), createdAt: new Date().toISOString() };
  d.homework.unshift(h);
  return h;
}

export function updateHomework(d: DB, id: string, x: Partial<Homework>) {
  const h = d.homework.find((z) => z.id === id); if (!h) return null;
  h.title = String(x.title || "").trim();
  h.assignedDate = x.assignedDate || "";
  h.dueDate = x.dueDate || "";
  h.items = (x.items || []).filter((i) => String(i.subject || "").trim() || String(i.content || "").trim()).map((i) => ({ subject: String(i.subject || "").trim(), content: String(i.content || "").trim() }));
  h.reminder = String(x.reminder || "").trim();
  return h;
}

export function deleteHomework(d: DB, id: string) {
  const n = d.homework.length;
  d.homework = d.homework.filter((h) => h.id !== id);
  return d.homework.length !== n;
}

export const save = saveDB;

export const nextCode = (d: DB) => {
  const max = d.students.reduce((n, s) => { const m = /^HS(\d+)$/i.exec(s.code || ""); return m ? Math.max(n, +m[1]) : n; }, 0);
  return "HS" + String(max + 1).padStart(3, "0");
};

export const todayISO = () => toISODate(new Date());

export function findDuplicates(d: DB, c: { code: string; fullName: string; dob: string; fatherPhone: string; motherPhone: string }, ignore?: string) {
  const out: { student: Student; reasons: string[] }[] = [];
  const name = norm(c.fullName), code = norm(c.code), phones = [normPhone(c.fatherPhone), normPhone(c.motherPhone)].filter(Boolean);
  d.students.forEach((s) => {
    if (ignore && s.id === ignore) return;
    const reasons: string[] = [];
    if (code && norm(s.code) === code) reasons.push("Trùng mã học sinh");
    if (name && norm(s.fullName) === name) reasons.push(c.dob && s.dob === c.dob ? "Trùng họ tên và ngày sinh" : "Trùng họ tên");
    if (phones.some((x) => parentsOfStudent(d, s.id).some((p) => normPhone(p.phone) === x))) reasons.push("Trùng số điện thoại phụ huynh");
    if (reasons.length) out.push({ student: s, reasons });
  });
  return out;
}
