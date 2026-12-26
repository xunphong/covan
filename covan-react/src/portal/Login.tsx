import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { faArrowLeft, faArrowRight, faEye, faEyeSlash, faGraduationCap, faHandshake, faUser } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { Fa } from "@/portal/fa";
import { SolidLockIcon } from "@/components/icons/solid/lock";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/motion/animated-toast-stack";
import { LoaderButton, useBusy } from "@/portal/loader-button";

// Thông tin đăng nhập giáo viên giữ nguyên như bản gốc (js/app.js). Đây là kiểm tra phía client, không phải bảo mật thật.
const TEACHER_USER = "adminvan";
const TEACHER_PASS = "1234567890";

const roles: { key: "teacher" | "parent"; title: string; desc: string; Icon: IconDefinition }[] = [
  { key: "teacher", title: "Giáo viên", desc: "Quản lý lớp, học sinh và thông báo", Icon: faGraduationCap },
  { key: "parent", title: "Phụ huynh", desc: "Xem thông báo và gửi phản hồi", Icon: faHandshake },
];

export function RoleChooser({ onPick }: { onPick: (r: "teacher" | "parent") => void }) {
  return (
    <main className="login-google">
      <motion.section className="login-google-inner" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}>
        <div className="text-center">
          <h1 className="login-google-heading">Xin chào!<br />Bạn vào cổng nào?</h1>
          <p className="login-google-subtitle">Chọn vai trò để tiếp tục.</p>
        </div>
        <div className="login-google-cards">
          {roles.map((r) => (
            <button key={r.key} type="button" onClick={() => onPick(r.key)} className="login-google-card group">
              <span className="login-google-icon"><Fa icon={r.Icon} size={22} /></span>
              <span className="flex items-end justify-between gap-4">
                <span className="grid gap-1">
                  <span className="login-google-card-title">{r.title}</span>
                  <span className="login-google-card-desc">{r.desc}</span>
                </span>
                <span className="login-google-arrow transition-colors group-hover:bg-[#e8f0fe]"><Fa icon={faArrowRight} size={17} /></span>
              </span>
            </button>
          ))}
        </div>
      </motion.section>
    </main>
  );
}

const fieldCls = "login-google-input";
const fieldIcon = "pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#34a853]";

export function TeacherLogin({ onBack, onSuccess }: { onBack: () => void; onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const { busy, run } = useBusy(600);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(() => {
      if (user.trim() !== TEACHER_USER || pass !== TEACHER_PASS) {
        const message = "Tài khoản hoặc mật khẩu chưa đúng.";
        setError(message);
        toast.error(message);
        return;
      }
      setError("");
      toast.success("Chào mừng Cô Vân trở lại!");
      onSuccess();
    });
  };
  return (
    <main className="login-google">
      <motion.section className="login-google-form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
        <button type="button" onClick={onBack} className="login-google-back">
          <Fa icon={faArrowLeft} size={15} /> Chọn vai trò khác
        </button>
        <div className="mb-8 grid gap-2">
          <span className="text-[12px] font-medium tracking-[.035em] text-[#5f6368] uppercase">Cổng giáo viên</span>
          <h1 className="text-3xl font-normal tracking-tight text-[#202124]">Đăng nhập</h1>
          <p className="text-sm text-[#5f6368]">Chào mừng Cô Vân trở lại.</p>
        </div>
        <form className="grid gap-5" autoComplete="off" onSubmit={submit}>
          <div className="grid gap-2">
            <Label htmlFor="tu" className="login-google-label">Tài khoản</Label>
            <div className="relative">
              <Fa icon={faUser} size={16} className={fieldIcon} />
              <Input id="tu" name="cv-tai-khoan" autoComplete="off" placeholder="Nhập tài khoản" value={user} onChange={(e) => { setUser(e.target.value); setError(""); }} className={fieldCls} required />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tp" className="login-google-label">Mật khẩu</Label>
            <div className="relative">
              <SolidLockIcon size={16} className={fieldIcon} />
              <Input id="tp" name="cv-mat-khau" type={show ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" value={pass} onChange={(e) => { setPass(e.target.value); setError(""); }} className={fieldCls} required />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={show} className="absolute top-1/2 right-2.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
                {show ? <Fa icon={faEyeSlash} size={16} /> : <Fa icon={faEye} size={16} />}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-2xl border border-[#f6aea9] bg-[#fce8e6] px-4 py-2.5 text-sm text-[#a50e0e]">{error}</p>
          )}
          <LoaderButton type="submit" busy={busy} busyLabel="Đang đăng nhập..." className="login-google-submit mt-1 h-12 text-base font-medium">Vào trang quản lý</LoaderButton>
        </form>
      </motion.section>
    </main>
  );
}
