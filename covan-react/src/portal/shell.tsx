import type { ReactNode } from "react";
import { faBookOpen, faGraduationCap, faRightFromBracket, faUsers } from "@fortawesome/free-solid-svg-icons";
import { Fa, faIcon, type IconComponent } from "@/portal/fa";
import { SolidHomeIcon } from "@/components/icons/solid/home";
import { SolidMessagesIcon } from "@/components/icons/solid/messages";
import { SolidAddIcon } from "@/components/icons/solid/add";
import { SolidUploadIcon } from "@/components/icons/solid/upload";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { BloomMenu } from "@/components/motion/bloom-menu";
import type { DB } from "@/lib/core";

export type View = "home" | "notices" | "homework" | "students" | "parents";
export const NAV: { id: View; label: string; icon: IconComponent; color: string; bg: string }[] = [
  { id: "home", label: "Tổng quan", icon: SolidHomeIcon, color: "#1a73e8", bg: "#e8f0fe" },
  { id: "notices", label: "Thông báo", icon: SolidMessagesIcon, color: "#34a853", bg: "#e8f5e9" },
  { id: "homework", label: "Bài tập", icon: faIcon(faBookOpen), color: "#f29900", bg: "#fef7e0" },
  { id: "students", label: "Học sinh", icon: faIcon(faGraduationCap), color: "#ea4335", bg: "#fce8e6" },
  { id: "parents", label: "Phụ huynh", icon: faIcon(faUsers), color: "#a142ec", bg: "#f3e8ff" },
];

export function Shell({ db, view, onView, onLogout, onCreate, children }: { db: DB; view: View; onView: (v: View) => void; onLogout: () => void; onCreate: (kind: "notice" | "student" | "homework") => void; children: ReactNode }) {
  const title = NAV.find((x) => x.id === view)?.label ?? "Tổng quan";
  const createItems = [
    { label: "Tạo thông báo", icon: SolidMessagesIcon },
    { label: "Thêm học sinh", icon: SolidAddIcon },
    { label: "Tạo phiếu bài tập", icon: SolidUploadIcon },
  ];
  return <div className="app-shell teacher-shell">
    <main className="main">
      <header className="topbar teacher-topbar">
        <div className="brand topbar-brand"><div className="brand-mark" aria-hidden="true"><SolidHomeIcon size={18} /></div><div><strong>Cổng giáo viên</strong><small>{db.teacherName} · Lớp {db.className}</small></div></div>
        <div className="topbar-actions">
          <Button variant="outline" size="sm" onClick={onLogout}><Fa icon={faRightFromBracket} size={15} /> Đăng xuất</Button>
        </div>
      </header>
      <div className="teacher-tabbar">
        <div className="teacher-nav">
          <Tabs<View>
            value={view}
            onValueChange={onView}
            variant="pill"
            icons="always"
            className="teacher-tabs"
          >
            <TabsList wrapperClassName="teacher-tabs-list" className="teacher-tabs-inner">
              {NAV.map(({ id, label, icon: Icon, color }) => (
                <TabsTrigger key={id} value={id} icon={<span className="inline-flex items-center" style={{ color }}><Icon size={20} /></span>} className="border-transparent">{label}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="teacher-create-slot">
            <BloomMenu className="teacher-bloom" items={createItems} labels={{ create: "Tạo mới", close: "Đóng menu" }} onSelect={(label) => {
              if (label === "Tạo thông báo") onCreate("notice");
              else if (label === "Thêm học sinh") onCreate("student");
              else if (label === "Tạo phiếu bài tập") onCreate("homework");
            }} />
          </div>
        </div>
      </div>
      <div className="mobile-page-title">{title}</div>
      <div className="mainbody">
        <div className="teacher-class-note">
          <b>Lớp {db.className}</b>
          <span className="teacher-student-count">{db.students.length} học sinh</span>
        </div>
        {children}
      </div>
      <nav className="teacher-mobile-nav" aria-label="Menu chính">
        {NAV.map(({ id, label, icon: Icon, color, bg }) => <button key={id} type="button" className={view === id ? "active" : ""} aria-current={view === id ? "page" : undefined} style={{ color, backgroundColor: view === id ? bg : "transparent" }} onClick={() => onView(id)}><span className="inline-flex" style={{ color }}><Icon size={26} /></span><span style={{ fontWeight: "600", fontSize: "12.5px", lineHeight: "1.2" }}>{label}</span></button>)}
      </nav>
    </main>
  </div>;
}
