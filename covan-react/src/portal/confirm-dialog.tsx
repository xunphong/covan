import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoaderButton } from "@/portal/loader-button";
import { Fa } from "@/portal/fa";
import { faTrashCan, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";

type Tone = "danger" | "warning";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: Tone;
  busy?: boolean;
  onConfirm: () => void;
};

// Hộp thoại xác nhận thay cho popup mặc định của trình duyệt.
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = "Xác nhận", cancelLabel = "Hủy", tone = "danger", busy = false, onConfirm }: Props) {
  return <Dialog open={open} onOpenChange={(o) => { if (!o && !busy) onOpenChange(false); }}>
    <DialogContent className="gap-4 rounded-3xl p-5 sm:max-w-sm">
      <DialogHeader className="gap-2.5 pr-6">
        <span className={`grid size-11 place-items-center rounded-full ${tone === "danger" ? "bg-[#fce8e6] text-[#d93025]" : "bg-[#fef7e0] text-[#b06000]"}`}>
          <Fa icon={tone === "danger" ? faTrashCan : faTriangleExclamation} size={19} />
        </span>
        <DialogTitle className="text-lg leading-snug font-medium">{title}</DialogTitle>
        {description && <DialogDescription className="text-sm leading-relaxed">{description}</DialogDescription>}
      </DialogHeader>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="outline" className="h-11 rounded-2xl text-base" disabled={busy} onClick={() => onOpenChange(false)}>{cancelLabel}</Button>
        <LoaderButton busy={busy} busyLabel="Đang xử lý..." className={`h-11 rounded-2xl text-base font-semibold ${tone === "danger" ? "bg-[#d93025] text-white hover:bg-[#b3261e]" : "bg-[#1a73e8] text-white hover:bg-[#1557b0]"}`} onClick={onConfirm}>{confirmLabel}</LoaderButton>
      </div>
    </DialogContent>
  </Dialog>;
}
