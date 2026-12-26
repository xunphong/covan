import { createClient } from "@supabase/supabase-js";

// Đọc biến môi trường từ Vite (bắt đầu bằng VITE_).
// Trên Vercel hãy thêm: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase env vars chưa cấu hình. Dữ liệu sẽ không lưu lên cloud.\n" +
    "Thêm VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY vào .env hoặc Vercel project settings."
  );
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

// Lấy session giáo viên hiện tại (nếu đã đăng nhập Supabase Auth)
export const getTeacherSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
};

// Đăng xuất giáo viên
export const signOutTeacher = async () => {
  await supabase.auth.signOut();
};