import { useEffect, useState } from "react";
import { faCheck, faCopy } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { AnimatedQrCode } from "@/components/motion/qr-code";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { fmtDateVN, fmtDateTimeVN, hwStatus, type DB, type Homework, type Notice } from "@/lib/core";
import { contentToHtml, plainText } from "@/lib/rich-text";
import * as Ops from "@/lib/ops";
import { StatusBadge } from "@/portal/ui";

// Link phụ huynh dựa trên URL hiện tại, giữ nguyên tham số ?p=<token> như bản gốc (js/qr.js).
export function parentLink(token: string) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("p", token);
  return u.toString();
}

export function QRShare({ notice, notify }: { notice: Notice | null; notify: (s: string) => void }) {
  const url = notice ? parentLink(notice.publicToken) : "";
  const [shown, setShown] = useState(true);
  if (!notice) return <p>Không tìm thấy thông báo.</p>;
  return <div className="grid justify-items-center gap-3 text-center">
    <p className="text-sm text-muted-foreground">Phụ huynh quét mã để mở <b>{notice.title}</b>.</p>
    <button type="button" className="rounded-xl border p-2 hover:bg-muted transition-colors" onClick={() => setShown((s) => !s)} aria-pressed={shown}>
      {shown && <AnimatedQrCode value={url} shown={true} variant="swarm" size={220} />}
    </button>
    <div className="flex w-full gap-2"><Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} /><Button variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(url); notify("Đã sao chép link"); } catch { notify("Không sao chép được, hãy chọn và copy thủ công"); } }}>Sao chép</Button></div>
    <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">Lưu ý: link chỉ mở được trên trang đã deploy. Dữ liệu hiện lưu trên thiết bị này.</p>
  </div>;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of String(text || "").split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(""); continue; }
    let line = words[0];
    for (const w of words.slice(1)) {
      const t = line + " " + w;
      if (ctx.measureText(t).width > maxW) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out.length ? out : [""];
}

/** Vẽ ảnh phiếu bài tập (PNG) để giáo viên gửi phụ huynh. */
export function renderHomeworkImage(homework: Homework, className: string): HTMLCanvasElement {
  const W = 900, PAD = 56, SCALE = 2;
  const innerW = W - PAD * 2;
  const FONT = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif';
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const setFont = (px: number, weight: number) => { ctx.font = `${weight} ${px}px ${FONT}`; };
  const labelW = Math.round(innerW * 0.36);
  const valueW = innerW - labelW - 24;
  const rows = homework.items.map((i) => ({ label: i.subject || "Nội dung khác", value: plainText(i.content) || "—" }));
  setFont(30, 700);
  const titleLines = wrapText(ctx, homework.title, innerW);
  const layout = rows.map((r) => {
    setFont(19, 600);
    const labelLines = wrapText(ctx, r.label, labelW);
    setFont(19, 400);
    const valueLines = wrapText(ctx, r.value, valueW);
    return { labelLines, valueLines, h: Math.max(labelLines.length, valueLines.length, 1) * 28 + 30 };
  });
  setFont(19, 400);
  const reminderLines = homework.reminder ? wrapText(ctx, homework.reminder, innerW - 48) : [];
  const titleH = titleLines.length * 40;
  const rowsH = layout.reduce((n, r) => n + r.h, 0);
  const reminderH = reminderLines.length ? 16 + 48 + 12 + reminderLines.length * 28 + 28 : 0;
  const H = PAD + titleH + 4 + 26 + 22 + rowsH + reminderH + PAD;
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  ctx.scale(SCALE, SCALE);
  ctx.beginPath();
  ctx.roundRect(1, 1, W - 2, H - 2, 32);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#dadce0";
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = PAD;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "#202124";
  setFont(30, 400);
  for (const line of titleLines) { ctx.fillText(line, PAD, y + 30); y += 40; }
  y += 4;
  ctx.fillStyle = "#5f6368";
  setFont(18, 400);
  ctx.fillText(`Lớp ${className}`, PAD, y + 18);
  y += 26 + 22;
  for (const r of layout) {
    ctx.strokeStyle = "#dadce0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(W - PAD, y);
    ctx.stroke();
    ctx.fillStyle = "#202124";
    setFont(19, 500);
    ctx.textAlign = "left";
    r.labelLines.forEach((line, i) => ctx.fillText(line, PAD, y + 35 + i * 28));
    ctx.fillStyle = "#3c4043";
    setFont(19, 400);
    ctx.textAlign = "right";
    r.valueLines.forEach((line, i) => ctx.fillText(line, W - PAD, y + 35 + i * 28));
    y += r.h;
  }
  if (reminderLines.length) {
    y += 16;
    const boxH = 48 + 12 + reminderLines.length * 28 + 28;
    ctx.beginPath();
    ctx.roundRect(PAD, y, innerW, boxH, 20);
    ctx.fillStyle = "#e6f4ea";
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#188038";
    setFont(14, 500);
    ctx.fillText("NHẮC NHỞ", PAD + 24, y + 34);
    ctx.fillStyle = "#202124";
    setFont(19, 400);
    reminderLines.forEach((line, i) => ctx.fillText(line, PAD + 24, y + 68 + i * 28));
    y += boxH;
  }
  return canvas;
}

/** Copy ảnh phiếu vào bộ nhớ tạm. Nếu trình duyệt chặn thì tải ảnh về máy. */
export async function copyHomeworkImage(homework: Homework, className: string): Promise<"copied" | "downloaded"> {
  const canvas = renderHomeworkImage(homework, className);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("Không tạo được ảnh");
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return "copied";
  } catch {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `phieu-bai-tap-${homework.title.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return "downloaded";
  }
}

/** Copy ảnh phiếu vào bộ nhớ tạm rồi báo kết quả cho người dùng. */
export function copyImageAndNotify(homework: Homework, className: string, notify: (s: string) => void) {
  copyHomeworkImage(homework, className)
    .then((r) => notify(r === "copied" ? "Đã copy ảnh phiếu bài tập" : "Trình duyệt không cho copy ảnh, đã tải ảnh về máy"))
    .catch(() => notify("Không copy được ảnh phiếu"));
}

/** Nút copy ảnh phiếu: hiện "Đã copy" trong giây lát rồi trở lại. */
export function CopyImageButton({ onCopy, variant = "primary", className }: {
  /** Trả về false thì nút không đổi sang "Đã copy". */
  onCopy: () => boolean | void;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      variant={variant === "primary" ? "default" : "secondary"}
      className={cn("h-10 gap-2 rounded-full px-4 text-sm", className)}
      onClick={() => { if (onCopy() !== false) setCopied(true); }}
    >
      <Fa icon={copied ? faCheck : faCopy} size={15} />
      {copied ? "Đã copy" : "Copy ảnh"}
    </Button>
  );
}

export function Report({ db, notice }: { db: DB; notice: Notice | null }) {
  if (!notice) return <p>Không tìm thấy thông báo.</p>;
  const s = Ops.noticeStats(db, notice.id);
  const pct = (x: number) => (s.total ? (x / s.total) * 100 : 0);
  return <div className="grid gap-3">
    <div className="flex items-start justify-between gap-2"><div><b>{notice.title}</b><p className="text-sm text-muted-foreground">{notice.content}</p></div><span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-bold">{s.responded}/{s.total} phản hồi</span></div>
    <div className="flex h-3 overflow-hidden rounded-full bg-muted"><span className="bg-green-600" style={{ width: `${pct(s.agree)}%` }} /><span className="bg-red-400" style={{ width: `${pct(s.disagree)}%` }} /><span className="bg-amber-400" style={{ width: `${pct(s.other)}%` }} /></div>
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span><b>{s.agree}</b> {notice.agreeLabel}</span><span><b>{s.disagree}</b> {notice.disagreeLabel}</span><span><b>{s.other}</b> Ý kiến khác</span><span><b>{s.pending}</b> Chưa phản hồi</span></div>
    <table className="w-full border-collapse text-sm"><thead><tr className="border-b text-left text-xs uppercase text-muted-foreground"><th className="p-2">Học sinh</th><th>Trả lời</th><th className="hidden p-2 sm:table-cell">Ý kiến</th><th className="hidden p-2 sm:table-cell">Thời gian</th></tr></thead><tbody>
      {s.responses.map((x) => <tr key={x.student.id} className="border-b align-top"><td className="p-2 break-words">{x.student.fullName}</td><td>{Ops.responseChoiceLabel(notice, x.response.choice)}</td><td className="hidden p-2 break-words sm:table-cell">{x.response.comment || "—"}</td><td className="hidden p-2 whitespace-nowrap sm:table-cell">{fmtDateTimeVN(x.response.submittedAt)}</td></tr>)}
    </tbody></table>
  </div>;
}

/** Thẻ preview bài tập: nội dung trực quan, copy được để gửi nhóm. */
export function HomeworkShareCard({ homework, className, notify }: { homework: Homework | null; className: string; notify: (s: string) => void }) {
  if (!homework) return <p>Không tìm thấy bài tập.</p>;
  const st = hwStatus(homework);
  const row = (label: string, value: string, key: string | number, strong = false) => (
    <div key={key} className="flex items-start justify-between gap-4 py-3">
      <dt className={strong ? "shrink-0 text-sm font-semibold text-foreground" : "shrink-0 text-sm text-muted-foreground"}>{label}</dt>
      <dd className="max-w-[65%] min-w-0 text-right text-sm break-words">{value ? <div className="hw-rich" dangerouslySetInnerHTML={{ __html: contentToHtml(value) }} /> : "—"}</dd>
    </div>
  );

  return (
    <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3 pr-8">
        <div className="grid gap-1">
          <h2 className="text-xl font-semibold tracking-tight">{homework.title}</h2>
          <p className="text-sm text-muted-foreground">Lớp {className}</p>
        </div>
        <StatusBadge tone={st.cls === "green" ? "green" : st.cls === "amber" ? "amber" : st.cls === "red" ? "red" : "gray"} dot>{st.label}</StatusBadge>
      </div>
      <dl className="mt-5 divide-y divide-border border-y border-border">
        {homework.items.map((i, idx) => row(i.subject || "Nội dung khác", i.content, idx, true))}
      </dl>
      {homework.reminder && (
        <div className="mt-4 rounded-2xl border border-[#ceead6] bg-[#e6f4ea] p-4">
          <p className="text-xs font-semibold tracking-wide text-[#137333] uppercase">Nhắc nhở</p>
          <p className="mt-1.5 text-left text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">{homework.reminder}</p>
        </div>
      )}
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-xs text-muted-foreground">Bấm Copy để lấy ảnh phiếu gửi phụ huynh.</p>
        <CopyImageButton onCopy={() => { copyImageAndNotify(homework, className, notify); }} />
      </div>
    </div>
  );
}
