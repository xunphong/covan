import { createClient } from "@supabase/supabase-js";

// Biến môi trường Vite (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) được ưu tiên.
// Nếu chưa đặt, dùng project co-van-tieu-hoc. Khóa anon là khóa công khai, an toàn khi nằm trong mã trình duyệt.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://senumolysexdfoluaefi.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlbnVtb2x5c2V4ZGZvbHVhZWZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4MTU3NzUsImV4cCI6MjExMzM5MTc3NX0.xyVsu0oPohpbQViQI9AcC7_Owlb4IzGs44sr8WgNuOw";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Lấy session giáo viên hiện tại (nếu đã đăng nhập Supabase Auth)
export const getTeacherSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
};

// Đăng xuất giáo viên
export const signOutTeacher = async () => {
  await supabase.auth.signOut();
};
