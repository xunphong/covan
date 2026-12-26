import { fmtDateVN, norm, type DB, type Homework } from "@/lib/core";
import { isHtml } from "@/lib/rich-text";
import * as Ops from "@/lib/ops";

const download = (name: string, text: string, type: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// Xuất danh sách học sinh ra CSV, cùng định dạng cột với bản gốc (js/excel.js).
export function exportStudents(db: DB) {
  const cell = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const heads = ["MaHS", "HoTen", "GioiTinh", "NgaySinh", "ChucVu", "TenBo", "SDTBo", "TenMe", "SDTMe"];
  const rows = [heads, ...db.students.map((s) => { const f = Ops.getParent(db, s.id, "father"), m = Ops.getParent(db, s.id, "mother"); return [s.code, s.fullName, s.gender, fmtDateVN(s.dob), s.role, f?.fullName, f?.phone, m?.fullName, m?.phone]; })];
  download(`hoc_sinh_${db.className}.csv`, "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
}

// Xuất phiếu bài tập ra file HTML để in / lưu PDF. Xuất PNG cần thêm thư viện, chưa làm ở bản này.
export function exportHomework(h: Homework, db: DB) {
  const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
  const items = h.items.map((i) => `<div style="margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #dadce0"><b>${esc(i.subject || "Nội dung khác")}</b>${isHtml(i.content) ? `<div>${i.content}</div>` : `<div style="white-space:pre-wrap">${esc(i.content)}</div>`}</div>`).join("");
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(h.title)}</title></head><body style="font-family:Inter,Arial,sans-serif;max-width:720px;margin:24px auto;color:#202124"><h1>${esc(h.title)}</h1><p style="color:#5f6368">Lớp ${esc(db.className)} · Giao: ${fmtDateVN(h.assignedDate) || "—"} · Hạn nộp: ${fmtDateVN(h.dueDate) || "—"}</p>${items}${h.reminder ? `<div style="background:#e6f4ea;padding:16px;border-radius:8px;color:#202124"><b style="color:#137333">Nhắc nhở thêm:</b> ${esc(h.reminder)}</div>` : ""}<p style="color:#5f6368">Giáo viên: ${esc(db.teacherName)}</p></body></html>`;
  download(`phieu-bai-tap-${norm(h.title).replace(/ /g, "-") || "lop"}.html`, html, "text/html;charset=utf-8");
}
