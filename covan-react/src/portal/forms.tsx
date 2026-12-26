import { useEffect, useState, type FormEvent } from "react";
import { faBullhorn, faChevronDown, faClipboardList } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { Checkbox } from "@/components/motion/checkbox";
import { DateInput } from "@/portal/date-input";
import { DEFAULT_ROLES, type DB, type Notice, type Student } from "@/lib/core";
import * as Ops from "@/lib/ops";
import { LoaderButton, useBusy } from "@/portal/loader-button";

const field = "grid gap-1.5 text-sm font-medium";
const pillInput = "pill-field";
const pillInputSm = "pill-field pill-field-sm";
const selectCls = "pill-select";
const textareaCls = "pill-area min-h-24 resize-none";
const caption = "text-sm font-semibold tracking-wide text-[#1a73e8] uppercase";
const hint = "text-xs font-normal text-muted-foreground";
const formSection = "rounded-3xl border-2 border-[#5f6368]/25 bg-[#f1f3f4]/40 p-4 md:p-6";
const sectionTitle = "mb-4 text-sm font-semibold uppercase tracking-wider text-[#5f6368]";

function Select({ value, onChange, children }: { value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode }) {
  return <span className="relative block">
    <select className={selectCls} value={value} onChange={onChange}>{children}</select>
    <Fa icon={faChevronDown} size={12} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#5f6368]" />
  </span>;
}

export function NoticeForm({ initial, onCancel, onSave, onTypeChange }: { initial: Notice | null; onCancel: () => void; onSave: (x: Partial<Notice>) => void; onTypeChange?: (t: "poll" | "info") => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [type, setType] = useState<"poll" | "info">(initial?.type ?? "poll");
  const [agree, setAgree] = useState(initial?.agreeLabel ?? "Có");
  const [disagree, setDisagree] = useState(initial?.disagreeLabel ?? "Không");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [allowOther, setAllowOther] = useState(initial ? initial.allowOther : true);
  const { busy, run } = useBusy(420);
  const poll = type === "poll";
  useEffect(() => { onTypeChange?.(type); }, [type, onTypeChange]);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!title.trim() || !content.trim()) return; void run(() => onSave({ title, content, type, agreeLabel: agree, disagreeLabel: disagree, dueDate: poll ? dueDate : "", allowOther: poll ? allowOther : false })); };
  return <form className="grid gap-5" onSubmit={submit}>
    <label className={field}>
      <span>Tiêu đề <span className="text-[#d93025]">*</span></span>
      <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Họp phụ huynh cuối học kỳ I" className={`${pillInput} font-medium`} required />
    </label>

    <div className="grid gap-2">
      <span className="text-sm font-medium">Loại</span>
      <Tabs value={type} onValueChange={(v) => setType(v as "poll" | "info")} variant="pill" icons="selected" className="w-fit">
        <TabsList className="rounded-full border border-border bg-muted/40 p-1">
          <TabsTrigger value="poll" icon={<Fa icon={faClipboardList} size={13} />}>Lấy ý kiến</TabsTrigger>
          <TabsTrigger value="info" icon={<Fa icon={faBullhorn} size={13} />}>Thông báo</TabsTrigger>
        </TabsList>
      </Tabs>
      <p className={hint}>{poll ? "Phụ huynh chọn đồng ý / không đồng ý và gửi phản hồi." : "Chỉ gửi nội dung để phụ huynh nắm thông tin, không cần trả lời."} Gửi tới tất cả phụ huynh trong lớp.</p>
    </div>

    <label className={field}>
      <span>Nội dung <span className="text-[#d93025]">*</span></span>
      <Textarea rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Nhập nội dung thông báo..." className={textareaCls} required />
    </label>

    {poll && <div className="grid gap-4 rounded-3xl border-2 border-[#5f6368]/25 bg-[#f1f3f4]/40 p-4 md:p-6">
      <span className={caption}>Lựa chọn phụ huynh</span>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={field}><span>Nhãn lựa chọn A</span><Input value={agree} onChange={(e) => setAgree(e.target.value)} className={pillInput} /></label>
        <label className={field}><span>Nhãn lựa chọn B</span><Input value={disagree} onChange={(e) => setDisagree(e.target.value)} className={pillInput} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={field}><span>Hạn trả lời <span className={hint}>(không bắt buộc)</span></span><DateInput value={dueDate} onChange={setDueDate} /></label>
      </div>
      <Checkbox checked={allowOther} onCheckedChange={setAllowOther} label="Cho phép phụ huynh ghi ý kiến khác" className="text-sm" />
    </div>}

    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
      <Button type="button" variant="outline" className="h-10 rounded-full px-5" disabled={busy} onClick={onCancel}>Hủy</Button>
      <LoaderButton type="submit" busy={busy} busyLabel={initial ? "Đang lưu..." : "Đang gửi..."} className="h-10 rounded-full px-5">{initial ? "Lưu cập nhật" : poll ? "Gửi phiếu lấy ý kiến" : "Gửi thông báo"}</LoaderButton>
    </div>
  </form>;
}

export function StudentForm({ initial, db, onCancel, onSave }: { initial: Student | null; db: DB; onCancel: () => void; onSave: (x: any) => void }) {
  const f = initial ? Ops.getParent(db, initial.id, "father") : null, m = initial ? Ops.getParent(db, initial.id, "mother") : null;
  const [v, setV] = useState({ fullName: initial?.fullName ?? "", code: initial?.code ?? "", dob: initial?.dob ?? "", gender: initial?.gender ?? "", role: initial?.role ?? "Học sinh", fatherName: f?.fullName ?? "", fatherPhone: f?.phone ?? "", motherName: m?.fullName ?? "", motherPhone: m?.phone ?? "" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const { busy, run } = useBusy(420);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!v.fullName.trim()) return; void run(() => onSave(v)); };
  return <form className="grid gap-4" onSubmit={submit}>
    <section className={formSection}>
      <h3 className={sectionTitle}>Thông tin học sinh</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`${field} sm:col-span-2`}><span>Họ và tên <span className="text-[#d93025]">*</span></span><Input value={v.fullName} onChange={set("fullName")} placeholder="VD: Nguyễn Văn An" className={`${pillInputSm} font-medium`} required /></label>
        <label className={field}>Mã học sinh<Input value={v.code} onChange={set("code")} placeholder="VD: HS009" className={pillInputSm} /></label>
        <label className={field}>Ngày sinh<DateInput value={v.dob} onChange={(dob) => setV({ ...v, dob })} className="pill-date-sm" /></label>
        <label className={field}>Giới tính<Select value={v.gender} onChange={set("gender")}><option value="">Chưa chọn</option><option>Nam</option><option>Nữ</option></Select></label>
        <label className={field}>Chức vụ<Select value={v.role} onChange={set("role")}>{DEFAULT_ROLES.map((r) => <option key={r}>{r}</option>)}</Select></label>
      </div>
    </section>
    <section className={formSection}>
      <h3 className={sectionTitle}>Phụ huynh</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={field}>Tên bố<Input value={v.fatherName} onChange={set("fatherName")} placeholder="Họ tên bố" className={pillInputSm} /></label>
        <label className={field}>SĐT bố<Input type="tel" value={v.fatherPhone} onChange={set("fatherPhone")} placeholder="09xx xxx xxx" className={pillInputSm} /></label>
        <label className={field}>Tên mẹ<Input value={v.motherName} onChange={set("motherName")} placeholder="Họ tên mẹ" className={pillInputSm} /></label>
        <label className={field}>SĐT mẹ<Input type="tel" value={v.motherPhone} onChange={set("motherPhone")} placeholder="09xx xxx xxx" className={pillInputSm} /></label>
      </div>
    </section>
    <p className="rounded-full bg-muted px-4 py-2 text-xs text-muted-foreground">Ứng dụng sẽ cảnh báo nếu mã/tên học sinh hoặc số điện thoại phụ huynh bị trùng.</p>
    <div className="flex justify-end gap-2 border-t border-border pt-3">
      <Button type="button" variant="outline" className="h-10 rounded-full px-5" disabled={busy} onClick={onCancel}>Hủy</Button>
      <LoaderButton type="submit" className="h-10 rounded-full px-5" busy={busy} busyLabel={initial ? "Đang lưu..." : "Đang thêm..."}>{initial ? "Lưu cập nhật" : "Thêm học sinh"}</LoaderButton>
    </div>
  </form>;
}
