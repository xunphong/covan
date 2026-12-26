import { createContext, useContext, useState, type ReactNode } from "react";
import { faDeleteLeft } from "@fortawesome/free-solid-svg-icons";
import { Fa } from "@/portal/fa";
import { cn } from "@/lib/utils";

// Bản web của Keypad theo beUI (bản gốc dùng React Native). Cùng bố cục, cùng
// kiểu phím: phím phẳng sáng nền khi bấm, hoặc phím tròn lún xuống nhẹ.

export type KeypadVariant = "plain" | "circle";
export type KeypadSize = "sm" | "md";
export type KeypadLayout = "number" | "pin" | "decimal";

type KeypadContextValue = {
  onKeyPress?: (key: string) => void;
  variant: KeypadVariant;
  size: KeypadSize;
  disabled: boolean;
};

const KeypadContext = createContext<KeypadContextValue | null>(null);

const DIMS: Record<KeypadVariant, Record<KeypadSize, { key: string; label: string }>> = {
  plain: {
    sm: { key: "h-12", label: "text-xl" },
    md: { key: "h-14", label: "text-2xl" },
  },
  circle: {
    sm: { key: "size-16", label: "text-2xl" },
    md: { key: "size-[72px]", label: "text-3xl" },
  },
};

const DIGITS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

const LETTERS = ["", "", "ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"];

export type KeypadKeyProps = {
  value: string;
  children?: ReactNode;
  sublabel?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  onPress?: () => void;
};

/** Một phím. Bấm gửi `value` cho `onKeyPress` của Keypad. */
export function KeypadKey({ value, children, sublabel, ariaLabel, className, disabled: keyDisabled, onPress }: KeypadKeyProps) {
  const ctx = useContext(KeypadContext);
  if (!ctx) throw new Error("Keypad parts must be inside <Keypad>.");
  const disabled = ctx.disabled || !!keyDisabled;
  const circle = ctx.variant === "circle";
  const dims = DIMS[ctx.variant][ctx.size];
  const [down, setDown] = useState(false);

  return (
    <button
      type="button"
      aria-label={ariaLabel ?? value}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        if (onPress) onPress();
        else ctx.onKeyPress?.(value);
      }}
      onPointerDown={() => setDown(true)}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      onPointerCancel={() => setDown(false)}
      className={cn(
        "grid select-none place-items-center outline-none transition-[background-color,transform,color] focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-40",
        circle
          ? "rounded-full border border-border bg-card text-foreground shadow-sm hover:border-foreground/20"
          : "w-full rounded-xl bg-transparent text-foreground hover:bg-muted/50",
        circle && down && "scale-[0.92] border-foreground/20 bg-muted",
        !circle && down && "bg-muted",
        dims.key,
        className,
      )}
      style={{ transitionDuration: down ? "60ms" : circle ? "160ms" : "220ms" }}
    >
      <span className="flex flex-col items-center leading-none">
        <span className={cn("font-medium", dims.label)}>{children ?? value}</span>
        {sublabel && <span className="mt-1 text-[10px] font-medium tracking-widest text-muted-foreground">{sublabel}</span>}
      </span>
    </button>
  );
}

function KeypadDelete({ iconSize = 26, onLongPress }: { iconSize?: number; onLongPress?: () => void }) {
  return (
    <KeypadKey
      value="delete"
      ariaLabel="Xóa một số"
      onPress={onLongPress}
    >
      <Fa icon={faDeleteLeft} size={iconSize} />
    </KeypadKey>
  );
}

export type KeypadProps = {
  /** Nhận giá trị của phím, ví dụ "7", "." hoặc "delete". */
  onKeyPress?: (key: string) => void;
  /** Phím phẳng sáng nền khi bấm, hoặc phím tròn kiểu mật mã. Mặc định "plain". */
  variant?: KeypadVariant;
  size?: KeypadSize;
  /** Dùng khi không truyền children: "number" chỉ có số, "pin" có chữ dưới số, "decimal" thêm dấu chấm. */
  layout?: KeypadLayout;
  /** Giữ phím xóa để xóa hết. */
  onDeleteLongPress?: () => void;
  showDelete?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Bàn phím số dùng ngay, hoặc tự ghép từng phím bằng KeypadKey. */
export function Keypad({
  onKeyPress,
  variant = "plain",
  size = "md",
  layout = "number",
  onDeleteLongPress,
  showDelete = true,
  disabled = false,
  className,
}: KeypadProps) {
  const circle = variant === "circle";
  const pin = layout === "pin";
  return (
    <KeypadContext.Provider value={{ onKeyPress, variant, size, disabled }}>
      <div
        className={cn(
          circle ? "mx-auto grid w-fit grid-cols-3 justify-items-center gap-x-5 gap-y-3" : "grid w-full grid-cols-3 gap-x-2 gap-y-1.5",
          className,
        )}
      >
        {DIGITS.flat().map((d) => (
          <KeypadKey key={d} value={d} sublabel={pin ? LETTERS[Number(d)] : undefined} />
        ))}
        {layout === "decimal" ? <KeypadKey value="." ariaLabel="Dấu chấm" /> : <span aria-hidden="true" />}
        <KeypadKey value="0" sublabel={pin ? "+" : undefined} />
        {showDelete ? <KeypadDelete onLongPress={onDeleteLongPress} /> : <span aria-hidden="true" />}
      </div>
    </KeypadContext.Provider>
  );
}
