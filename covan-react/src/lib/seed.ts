// Dữ liệu mẫu, port từ seedDB() trong js/core.js
import { placeholderPhoto, token, type DB, type Notice, type Parent, type Student } from "@/lib/core";

const uid = (p: string) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const SEED_STUDENTS = [
  ["Nguyễn Văn An", "2012-03-12", "Lớp trưởng", "Nguyễn Văn Bình", "0912345678", "Trần Thị Hoa", "0987654321"],
  ["Trần Thị Bình", "2012-08-05", "Lớp phó học tập", "Trần Văn Cường", "0903123456", "Lê Thị Dung", "0934567890"],
  ["Lê Minh Châu", "2012-11-21", "Lớp phó văn nghệ", "Lê Quốc Hùng", "0977888999", "Phạm Thị Mai", "0966111222"],
  ["Phạm Quốc Dũng", "2012-01-19", "Lớp phó lao động", "Phạm Văn Thắng", "0911222333", "Hoàng Thị Lan", "0944555666"],
  ["Hoàng Thị Hà", "2012-06-30", "Tổ trưởng tổ 1", "Hoàng Văn Sơn", "0922333444", "Nguyễn Thị Thu", "0955666777"],
  ["Vũ Đức Huy", "2012-04-14", "Tổ trưởng tổ 2", "Vũ Văn Nam", "0933444555", "Đỗ Thị Hạnh", "0977889000"],
  ["Đặng Thùy Linh", "2012-09-09", "Tổ trưởng tổ 3", "Đặng Văn Kiên", "0944555000", "Bùi Thị Yến", "0982111333"],
  ["Bùi Quang Minh", "2012-12-02", "Thư ký lớp", "Bùi Văn Lâm", "0909999111", "Trịnh Thị Nga", "0918686868"],
];

export function seedDB(): DB {
  const students: Student[] = SEED_STUDENTS.map((x, i) => ({
    id: uid("hs"),
    code: "HS" + String(i + 1).padStart(3, "0"),
    fullName: x[0],
    dob: x[1],
    role: x[2],
    gender: i % 2 ? "Nữ" : "Nam",
    photo: placeholderPhoto(x[0], i),
  }));
  const parents: Parent[] = [];
  students.forEach((s, i) => {
    parents.push({ id: uid("ph"), studentId: s.id, relation: "father", fullName: SEED_STUDENTS[i][3], phone: SEED_STUDENTS[i][4] });
    parents.push({ id: uid("ph"), studentId: s.id, relation: "mother", fullName: SEED_STUDENTS[i][5], phone: SEED_STUDENTS[i][6] });
  });
  const now = Date.now();
  const mk = (title: string, content: string, type: "poll" | "info", days: number): Notice => ({
    id: uid("tb"), publicToken: token(), title, content, type, agreeLabel: "Có", disagreeLabel: "Không",
    allowOther: type === "poll", audience: "all", status: "sent",
    createdAt: new Date(now - days * 864e5).toISOString(),
    updatedAt: new Date(now - days * 864e5).toISOString(),
    dueDate: type === "poll" ? new Date(now + 5 * 864e5).toISOString().slice(0, 10) : "",
  });
  return {
    version: 2, className: "2C1", teacherName: "Cô Vân", students, parents, responses: [], homework: [],
    notices: [
      mk("Thông báo họp phụ huynh học kỳ I", "Kính mời quý phụ huynh họp lúc 8h00 Chủ nhật tại phòng học lớp 2C1.", "info", 3),
      mk("Xin ý kiến về chuyến tham quan bảo tàng", "Lớp 2C1 dự kiến tổ chức tham quan bảo tàng vào thứ Sáu tuần tới. Con có tham gia được không?", "poll", 1),
      mk("Đăng kí sách giáo khoa lớp 8 năm học 2026 – 2027", "Kính gửi quý phụ huynh, nhà trường tổ chức đăng kí mua sách giáo khoa lớp 8. Vui lòng chọn Có hoặc Không, hoặc ghi ý kiến khác.", "poll", 2),
    ],
  };
}
