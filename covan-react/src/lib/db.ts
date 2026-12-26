// Lưu trữ và thao tác dữ liệu, port từ js/core.js. Mọi thao tác ghi đều đi qua bản sao (draft) rồi lưu.
import { seedDB } from "@/lib/seed";
export { seedDB } from "@/lib/seed";
import type { DB } from "@/lib/core";

export const KEY = "co_van_2c1_v2";
export const uid = (p: string) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function saveDB(d: DB) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { console.warn("Không lưu được dữ liệu", e); }
}

export function ensureDB(raw: Partial<DB>): DB {
  const d = { ...seedDB(), ...raw } as DB;
  d.version = 2;
  d.className = d.className && d.className !== "8A2" ? d.className : "2C1";
  d.teacherName = d.teacherName || "Cô Vân";
  (["students", "parents", "notices", "responses", "homework"] as const).forEach((k) => { if (!Array.isArray(d[k])) (d as any)[k] = []; });
  // Bỏ bảng điểm khỏi dữ liệu cũ.
  d.students.forEach((s) => { delete (s as { grades?: unknown }).grades; });
  return d;
}

export function loadDB(): DB {
  try {
    const s = localStorage.getItem(KEY);
    if (s) { const d = ensureDB(JSON.parse(s)); saveDB(d); return d; }
  } catch (e) { console.warn("Không đọc được dữ liệu; dùng dữ liệu demo.", e); }
  const d = seedDB();
  saveDB(d);
  return d;
}

export const resetDB = () => { const d = seedDB(); saveDB(d); return d; };
