import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { HW_SUBJECTS, toISODate, type Homework } from "@/lib/core";
import { CopyImageButton, copyImageAndNotify } from "@/portal/share";
import { LoaderButton, useBusy } from "@/portal/loader-button";
import { RichEditor } from "@/portal/rich-editor";
import { DateInput } from "@/portal/date-input";

const inputCls = "pill-field pill-field-sm";
const textareaCls = "pill-area min-h-14 resize-none";
const hwSection = "rounded-3xl border-2 border-[#5f6368]/25 bg-[#f1f3f4]/40 p-4 md:p-5";

type DraftItem = { key: string; subject: string; content: string };

const newKey = () => Math.random().toString(36).slice(2);
const toDraft = (items?: { subject: string; content: string }[]): DraftItem[] =>
  items?.length ? items.map((i) => ({ ...i, key: newKey() })) : [{ key: newKey(), subject: "", content: "" }];

export function HomeworkForm({ initial, className, onCancel, onSave, notify }: { initial: Homework | null | undefined; className: string; onCancel: () => void; onSave: (x: Partial<Homework>) => void; notify: (s: string) => void }) {
  const today = toISODate(new Date());
  const [title, setTitle] = useState(initial?.title ?? "");
  const [assigned, setAssigned] = useState(initial?.assignedDate ?? today);
  const [due, setDue] = useState(initial?.dueDate ?? today);
  const [reminder, setReminder] = useState(initial?.reminder ?? "");
  const [items, setItems] = useState<DraftItem[]>(() => toDraft(initial?.items));
  const setItem = (i: number, k: "subject" | "content", val: string) =>
    setItems((prev) => prev.map((x, idx) => (idx === i ? { ...x, [k]: val } : x)));
  const addItem = () => setItems((prev) => [...prev, { key: newKey(), subject: "", content: "" }]);
  const removeItem = (i: number) =>
    setItems((prev) => {
      const next = prev.filter((_, idx) => idx !== i);
      return next.length ? next : [{ key: newKey(), subject: "", content: "" }];
    });
  const { busy, run } = useBusy(420);

  const payload = () => ({
    id: initial?.id ?? "",
    title,
    assignedDate: assigned,
    dueDate: due,
    reminder,
    items: items.map(({ subject, content }) => ({ subject, content })),
    createdAt: initial?.createdAt ?? "",
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return notify("Vui lòng nhập tiêu đề phiếu");
    if (!items.some((i) => i.subject.trim() || i.content.trim())) return notify("Nhập ít nhất một môn hoặc nội dung bài tập");
    if (assigned && due && due < assigned) return notify("Hạn nộp phải sau ngày giao");
    const { items: clean } = payload();
    void run(() => onSave({ title, assignedDate: assigned, dueDate: due, reminder, items: clean }));
  };

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <section className={hwSection}>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <label className="grid content-start gap-1.5 text-sm font-medium">
            <span>Tiêu đề phiếu <span className="text-[#d93025]">*</span></span>
            <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Phiếu bài tập cuối tuần" className={`${inputCls} font-medium`} required />
          </label>
          <div className="grid content-start gap-1.5 text-sm font-medium"><span>Ngày giao</span><DateInput value={assigned} onChange={setAssigned} className="pill-date-sm" /></div>
          <div className="grid content-start gap-1.5 text-sm font-medium"><span>Hạn nộp</span><DateInput value={due} onChange={setDue} className="pill-date-sm" /></div>
        </div>
      </section>

      <section className={hwSection}>
        <div className="grid gap-2">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-[#5f6368]">Các môn & nội dung</span>
            <Button type="button" variant="outline" size="sm" className="h-8 rounded-full px-3.5" onClick={addItem}>
              <Fa icon={faPlus} size={13} /> Thêm môn
            </Button>
          </div>
          <div className="grid gap-2">
            {items.map((it, i) => (
              <div key={it.key} className="grid gap-2.5 rounded-3xl border-2 border-[#5f6368]/20 bg-card p-3 sm:grid-cols-[minmax(0,170px)_minmax(0,1fr)_auto]">
                <label className="grid content-start gap-1.5 text-sm font-medium">
                  <span>Môn {i + 1}</span>
                  <Input list="hw-subjects" placeholder="VD: Toán" value={it.subject} onChange={(e) => setItem(i, "subject", e.target.value)} className={inputCls} />
                </label>
                <div className="grid content-start gap-1.5">
                  <span className="text-sm font-medium">Nội dung bài tập</span>
                  <RichEditor value={it.content} onChange={(v) => setItem(i, "content", v)} ariaLabel={`Nội dung bài tập môn ${i + 1}`} />
                </div>
                <button
                  type="button"
                  aria-label={`Xóa môn ${i + 1}`}
                  className="grid size-8 place-items-center justify-self-end rounded-full text-muted-foreground transition hover:bg-[#fce8e6] hover:text-[#a50e0e] sm:mt-6"
                  onClick={() => removeItem(i)}
                >
                  <Fa icon={faTrashCan} size={15} />
                </button>
              </div>
            ))}
          </div>
          <datalist id="hw-subjects">{HW_SUBJECTS.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
      </section>

      <section className="rounded-3xl border-2 border-[#ceead6] bg-[#e6f4ea]/60 p-4 md:p-5">
        <label className="grid gap-1.5 text-sm font-medium">
          <span className="text-[#137333]">Nhắc nhở thêm <span className="text-xs font-normal text-muted-foreground">(không bắt buộc)</span></span>
          <Textarea rows={2} placeholder="VD: Phụ huynh nhắc con kiểm tra lại vở" value={reminder} onChange={(e) => setReminder(e.target.value)} className={textareaCls} />
        </label>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="outline" className="h-10 rounded-full px-5" onClick={onCancel}>Hủy</Button>
        <CopyImageButton
          variant="secondary"
          onCopy={() => {
            if (!title.trim()) { notify("Nhập tiêu đề phiếu trước khi copy ảnh"); return false; }
            copyImageAndNotify(payload(), className, notify);
          }}
        />
        <LoaderButton type="submit" busy={busy} busyLabel={initial ? "Đang lưu..." : "Đang tạo phiếu..."} className="h-10 rounded-full px-5">{initial ? "Lưu cập nhật" : "Tạo phiếu"}</LoaderButton>
      </div>
    </form>
  );
}
