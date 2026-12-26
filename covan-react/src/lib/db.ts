// Lưu trữ và thao tác dữ liệu — adapter Supabase thay cho localStorage.
// Giữ nguyên API (loadDB, saveDB, commit, ensureDB, resetDB) nhưng chuyển sang async.
// Nếu Supabase chưa cấu hình hoặc lỗi, fallback về localStorage/demo để app vẫn chạy được.
import { seedDB } from "@/lib/seed";
export { seedDB } from "@/lib/seed";
import type { DB, Student, Parent, Notice, Response, Homework } from "@/lib/core";
import { supabase, getTeacherSession, signOutTeacher } from "@/lib/supabase";

export const KEY = "co_van_2c1_v2";
export const uid = (p: string) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const SUPABASE_READY = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
);
// ---------- Helper: map snake_case DB row → camelCase model ----------

const toStudent = (row: any): Student => ({
  id: row.id,
  code: row.code,
  fullName: row.full_name,
  gender: row.gender ?? "",
  dob: row.dob ?? "",
  role: row.role ?? "Học sinh",
  photo: row.photo ?? "",
});

const toParent = (row: any): Parent => ({
  id: row.id,
  studentId: row.student_id,
  relation: row.relation,
  fullName: row.full_name,
  phone: row.phone,
});

const toNotice = (row: any): Notice => ({
  id: row.id,
  publicToken: row.public_token,
  title: row.title,
  content: row.content,
  type: row.type,
  agreeLabel: row.agree_label,
  disagreeLabel: row.disagree_label,
  allowOther: row.allow_other ?? true,
  audience: row.audience,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  dueDate: row.due_date ?? "",
});

const toResponse = (row: any): Response => ({
  id: row.id,
  noticeId: row.notice_id,
  studentId: row.student_id,
  choice: row.choice,
  comment: row.comment ?? "",
  submittedAt: row.submitted_at,
  changeRequest: row.change_request ?? null,
});

const toHomework = (row: any): Homework => ({
  id: row.id,
  title: row.title,
  assignedDate: row.assigned_date,
  dueDate: row.due_date,
  items: row.items ?? [],
  reminder: row.reminder ?? "",
  createdAt: row.created_at,
});

// ---------- Helper: map camelCase model → snake_case row ----------

const studentRow = (s: Student) => ({ id: s.id, code: s.code, full_name: s.fullName, gender: s.gender, dob: s.dob, role: s.role, photo: s.photo });
const parentRow = (p: Parent) => ({ id: p.id, student_id: p.studentId, relation: p.relation, full_name: p.fullName, phone: p.phone });
const noticeRow = (n: Notice) => ({ id: n.id, public_token: n.publicToken, title: n.title, content: n.content, type: n.type, agree_label: n.agreeLabel, disagree_label: n.disagreeLabel, allow_other: n.allowOther, audience: n.audience, status: n.status, created_at: n.createdAt, updated_at: n.updatedAt, due_date: n.dueDate });
const responseRow = (r: Response) => ({ id: r.id, notice_id: r.noticeId, student_id: r.studentId, choice: r.choice, comment: r.comment, submitted_at: r.submittedAt, change_request: r.changeRequest ?? null });
const homeworkRow = (h: Homework) => ({ id: h.id, title: h.title, assigned_date: h.assignedDate, due_date: h.dueDate, items: h.items, reminder: h.reminder, created_at: h.createdAt });

// Bản chụp dữ liệu gần nhất khớp với Supabase. Dùng để chỉ gửi phần thay đổi.
let cloudSnapshot: DB | null = null;

// Gửi lên Supabase đúng các dòng thêm/sửa/xóa. Không xóa sạch bảng để tránh ghi đè dữ liệu của thiết bị khác.
async function pushDiffToSupabase(prev: DB, next: DB): Promise<void> {
  const tables: { name: string; prev: any[]; next: any[]; toRow: (x: any) => any }[] = [
    { name: "students", prev: prev.students, next: next.students, toRow: studentRow },
    { name: "parents", prev: prev.parents, next: next.parents, toRow: parentRow },
    { name: "notices", prev: prev.notices, next: next.notices, toRow: noticeRow },
    { name: "responses", prev: prev.responses, next: next.responses, toRow: responseRow },
    { name: "homework", prev: prev.homework, next: next.homework, toRow: homeworkRow },
  ];
  // Xóa theo thứ tự con trước cha.
  for (const t of [...tables].reverse()) {
    const keep = new Set(t.next.map((x) => x.id));
    const ids = t.prev.filter((x) => !keep.has(x.id)).map((x) => x.id);
    if (!ids.length) continue;
    const { error } = await supabase.from(t.name).delete().in("id", ids);
    if (error) throw new Error(`delete ${t.name}: ${error.message}`);
  }
  // Thêm/sửa theo thứ tự cha trước con.
  for (const t of tables) {
    const old = new Map(t.prev.map((x) => [x.id, x]));
    const rows = t.next.filter((x) => { const p = old.get(x.id); return !p || JSON.stringify(p) !== JSON.stringify(x); }).map(t.toRow);
    if (!rows.length) continue;
    const { error } = await supabase.from(t.name).upsert(rows);
    if (error) throw new Error(`upsert ${t.name}: ${error.message}`);
  }
}

// ---------- localStorage fallback (giữ nguyên từ bản cũ) ----------

export function saveDBLocal(d: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {
    console.warn("Không lưu được dữ liệu", e);
  }
}

export function loadDBLocal(): DB {
  try {
    const s = localStorage.getItem(KEY);
    if (s) {
      const d = ensureDB(JSON.parse(s));
      saveDBLocal(d);
      return d;
    }
  } catch (e) {
    console.warn("Không đọc được dữ liệu; dùng dữ liệu demo.", e);
  }
  const d = seedDB();
  saveDBLocal(d);
  return d;
}

export const loadDBSync = loadDBLocal;

export function ensureDB(raw: Partial<DB>): DB {
  const d = { ...seedDB(), ...raw } as DB;
  d.version = 2;
  d.className = d.className && d.className !== "8A2" ? d.className : "2C1";
  d.teacherName = d.teacherName || "Cô Vân";
  (["students", "parents", "notices", "responses", "homework"] as const).forEach((k) => {
    if (!Array.isArray(d[k])) (d as any)[k] = [];
  });
  d.students.forEach((s) => {
    delete (s as { grades?: unknown }).grades;
  });
  return d;
}

// ---------- Supabase: load toàn bộ DB từ cloud ----------

export async function loadDBSupabase(): Promise<DB> {
  if (!SUPABASE_READY) throw new Error("Supabase chưa cấu hình");

  const [studentsRes, parentsRes, noticesRes, responsesRes, homeworkRes] =
    await Promise.all([
      supabase.from("students").select("*"),
      supabase.from("parents").select("*"),
      supabase.from("notices").select("*").order("created_at", { ascending: false }),
      supabase.from("responses").select("*"),
      supabase.from("homework").select("*").order("created_at", { ascending: false }),
    ]);

  const check = (name: string, r: any) => {
    if (r.error) throw new Error(`${name}: ${r.error.message}`);
  };
  check("students", studentsRes);
  check("parents", parentsRes);
  check("notices", noticesRes);
  check("responses", responsesRes);
  check("homework", homeworkRes);

  const db: DB = {
    version: 2,
    className: "2C1",
    teacherName: "Cô Vân",
    students: (studentsRes.data || []).map(toStudent),
    parents: (parentsRes.data || []).map(toParent),
    notices: (noticesRes.data || []).map(toNotice),
    responses: (responsesRes.data || []).map(toResponse),
    homework: (homeworkRes.data || []).map(toHomework),
  };
  return ensureDB(db);
}

// ---------- Supabase: upsert toàn bộ DB lên cloud (dùng cho commit) ----------

export async function saveDBSupabase(d: DB): Promise<void> {
  if (!SUPABASE_READY) throw new Error("Supabase chưa cấu hình");

  await supabase.from("responses").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("homework").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("notices").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("parents").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("students").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  const insert = async (table: string, rows: any[]) => {
    if (!rows.length) return;
    const { error } = await supabase.from(table).insert(rows);
    if (error) throw new Error(`insert ${table}: ${error.message}`);
  };

  await insert(
    "students",
    d.students.map((s) => ({
      id: s.id,
      code: s.code,
      full_name: s.fullName,
      gender: s.gender,
      dob: s.dob,
      role: s.role,
      photo: s.photo,
    }))
  );
  await insert(
    "parents",
    d.parents.map((p) => ({
      id: p.id,
      student_id: p.studentId,
      relation: p.relation,
      full_name: p.fullName,
      phone: p.phone,
    }))
  );
  await insert(
    "notices",
    d.notices.map((n) => ({
      id: n.id,
      public_token: n.publicToken,
      title: n.title,
      content: n.content,
      type: n.type,
      agree_label: n.agreeLabel,
      disagree_label: n.disagreeLabel,
      allow_other: n.allowOther,
      audience: n.audience,
      status: n.status,
      created_at: n.createdAt,
      updated_at: n.updatedAt,
      due_date: n.dueDate,
    }))
  );
  await insert(
    "responses",
    d.responses.map((r) => ({
      id: r.id,
      notice_id: r.noticeId,
      student_id: r.studentId,
      choice: r.choice,
      comment: r.comment,
      submitted_at: r.submittedAt,
      change_request: r.changeRequest,
    }))
  );
  await insert(
    "homework",
    d.homework.map((h) => ({
      id: h.id,
      title: h.title,
      assigned_date: h.assignedDate,
      due_date: h.dueDate,
      items: h.items,
      reminder: h.reminder,
      created_at: h.createdAt,
    }))
  );
}

// ---------- API chính (async, dùng cho Portal.tsx) ----------

export async function loadDB(): Promise<DB> {
  if (SUPABASE_READY) {
    try {
      const db = await loadDBSupabase();
      const empty = !db.students.length && !db.parents.length && !db.notices.length && !db.responses.length && !db.homework.length;
      if (empty) {
        // Lần đầu kết nối: đẩy dữ liệu đang có trên máy lên Supabase.
        const local = loadDBLocal();
        await saveDBSupabase(local);
        cloudSnapshot = structuredClone(local);
        return local;
      }
      cloudSnapshot = structuredClone(db);
      saveDBLocal(db);
      return db;
    } catch (e) {
      console.warn("Supabase load lỗi, fallback localStorage:", e);
    }
  }
  cloudSnapshot = null;
  return loadDBLocal();
}

export async function saveDB(d: DB): Promise<void> {
  if (SUPABASE_READY) {
    try {
      if (cloudSnapshot) await pushDiffToSupabase(cloudSnapshot, d);
      else await saveDBSupabase(d);
      cloudSnapshot = structuredClone(d);
      saveDBLocal(d);
      return;
    } catch (e) {
      console.warn("Supabase save lỗi, chỉ lưu localStorage:", e);
    }
  }
  saveDBLocal(d);
}

export async function commit(fn: (d: DB) => void): Promise<void> {
  let current: DB;
  try {
    const s = localStorage.getItem(KEY);
    current = s ? ensureDB(JSON.parse(s)) : seedDB();
  } catch {
    current = seedDB();
  }

  const draft = structuredClone(current);
  fn(draft);

  saveDBLocal(draft);

  void saveDB(draft).catch((e) => {
    console.warn("Không đồng bộ được lên Supabase:", e);
  });
}

export async function resetDB(): Promise<DB> {
  const d = seedDB();
  if (SUPABASE_READY) {
    try {
      await saveDBSupabase(d);
    } catch (e) {
      console.warn("Supabase reset lỗi:", e);
    }
  }
  saveDBLocal(d);
  return d;
}

// ---------- Supabase Auth (giáo viên) ----------

export { getTeacherSession, signOutTeacher };