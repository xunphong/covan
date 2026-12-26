import { useState } from "react";
import { addStudent, findDuplicates } from "@/lib/ops";
import { toISODate, norm, type DB } from "@/lib/core";
import { SolidUploadIcon } from "@/components/icons/solid/upload";
import { ConfirmDialog } from "@/portal/confirm-dialog";

// Nhập CSV: tự nhận cột Họ và tên, Ngày sinh, Giới tính, bố/mẹ; bỏ qua dòng trùng. Giữ hành vi như js/excel.js.
type Props = { db: DB; commit: (fn: (d: DB) => void) => void; notify: (s: string) => void };

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export default function ImportCSV({ db, commit, notify }: Props) {
  const [result, setResult] = useState("");
  const [replace, setReplace] = useState(true);
  const [fileName, setFileName] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const onFile = (file: File) => { if (replace) setPendingFile(file); else void doImport(file); };

  const doImport = async (file: File) => {
    setFileName(file.name);
    const text = await file.text();
    const rows = parseCsv(text);
    const key = (v: string) => norm(v).replace(/ /g, "");
    const hi = rows.findIndex((r) => r.some((c) => ["hoten", "hovaten", "tenhocsinh"].includes(key(c))));
    if (hi < 0) { notify("Không tìm thấy cột Họ và tên trong file."); return; }
    const head = rows[hi].map(key);
    const ix = (...names: string[]) => head.findIndex((h) => names.includes(h));
    const col = { name: ix("hoten", "hovaten", "tenhocsinh"), code: ix("mahs"), gender: ix("gioitinh"), dob: ix("ngaysinh"), role: ix("chucvu"), fn: ix("tenbo", "hotenbo"), fp: ix("sdtbo", "sodtbo"), mn: ix("tenme", "hotenme"), mp: ix("sdtme", "sodtme") };
    const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const phoneFix = (v: string) => { const d = v.replace(/\D/g, ""); return /^[1-9]\d{8}$/.test(d) ? "0" + d : d; };
    let added = 0, skipped = 0;
    commit((d) => {
      if (replace) { d.students = []; d.parents = []; d.responses = []; }
      rows.slice(hi + 1).forEach((r) => {
        const name = get(r, col.name).replace(/\s+/g, " ");
        if (!name) { skipped++; return; }
        const x = { fullName: name, code: get(r, col.code), gender: get(r, col.gender), dob: toISODate(get(r, col.dob)), role: get(r, col.role) || "Học sinh", fatherName: get(r, col.fn), fatherPhone: phoneFix(get(r, col.fp)), motherName: get(r, col.mn), motherPhone: phoneFix(get(r, col.mp)) };
        if (findDuplicates(d, x).length) { skipped++; return; }
        addStudent(d, x);
        added++;
      });
    });
    setResult(`Đã thêm ${added} học sinh; bỏ qua ${skipped} dòng.`);
  };

  return <div className="grid gap-3 text-sm">
    <p>Chọn file danh sách học sinh (CSV, mã UTF-8). Hệ thống tự nhận các cột <b>Họ và tên</b>, <b>Ngày sinh</b>, <b>Giới tính</b>, <b>Họ tên bố</b>, <b>Số ĐT bố</b>, <b>Họ tên mẹ</b>, <b>Số ĐT mẹ</b>.</p>
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
      className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-[#1a73e8]/40 bg-[#e8f0fe]/60 px-4 py-6 text-center transition hover:border-[#1a73e8] hover:bg-[#e8f0fe] active:scale-[.99]"
    >
      <span className="grid size-12 place-items-center rounded-full bg-[#1a73e8] text-white shadow-sm transition group-hover:scale-105">
        <SolidUploadIcon size={24} className="text-white" />
      </span>
      <b className="text-base text-[#174ea6]">{fileName ? "Bấm để chọn file khác" : "Bấm để tải file CSV lên"}</b>
      <span className="max-w-full truncate text-xs text-[#5f6368]">{fileName || "Hoặc kéo thả file vào đây (.csv, mã UTF-8)"}</span>
      <input
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onFile(f); }}
      />
    </label>
    <label className="flex items-center gap-2"><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />Xóa danh sách hiện có trước khi nhập</label>
    {result && <p className="rounded-lg bg-muted p-3">{result}</p>}
    <ConfirmDialog
      open={!!pendingFile}
      onOpenChange={(o) => { if (!o) setPendingFile(null); }}
      title="Xóa danh sách hiện có?"
      description="Toàn bộ học sinh, phụ huynh và phản hồi hiện có sẽ bị xóa rồi nhập file này."
      confirmLabel="Xóa và nhập"
      tone="danger"
      onConfirm={() => { const f = pendingFile; setPendingFile(null); if (f) void doImport(f); }}
    />
  </div>;
}
