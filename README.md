# Cổng lớp học — Cô Vân

Ứng dụng web tĩnh (HTML/CSS/JS thuần) giúp giáo viên chủ nhiệm tạo thông báo/phiếu lấy ý kiến phụ huynh, quản lý học sinh, phụ huynh và xem báo cáo phản hồi.

- **Frontend:** static site, không cần build.
- **Backend (kế hoạch):** Supabase — Postgres + Auth + RPC.
- **Hosting:** Vercel.

## Cấu trúc

```
index.html                 Điểm vào ứng dụng
css/styles.css             Giao diện
js/core.js                 Nghiệp vụ thuần (chạy được cả trong Node để test)
js/qr.js                   Sinh link công khai + ảnh QR cho từng thông báo
js/vendor/qrcode.js        Thư viện qrcode-generator 1.4.4 (MIT), chạy offline
js/excel.js                Nhập/xuất CSV học sinh
js/report.js               Xuất báo cáo PNG / in PDF
js/teacher.js              Giao diện giáo viên
js/parent.js               Cổng phụ huynh
js/app.js                  Khởi động
supabase/migrations/       Migration SQL (idempotent)
requestformteacher.md      Yêu cầu nghiệp vụ ban đầu
TIEP_TUC_NGAY_MAI.md       Ghi chú tiến độ / việc tiếp theo
```

## Chạy thử tại máy

Mở trực tiếp `index.html` bằng trình duyệt, hoặc:

```powershell
npx serve .
```

Hiện dữ liệu đang lưu ở `localStorage` (bản demo, chưa đồng bộ giữa các thiết bị).

## Deploy lên Vercel

Dự án là site tĩnh nên **không cần build command**. Trên Vercel:

1. Add New → Project → Import repo `xunphong/covan`.
2. Framework Preset: **Other**.
3. Build Command: để trống. Output Directory: `./`. (Đã khai báo trong `vercel.json`.)
4. Environment Variables (chỉ khi nối Supabase):
   - `SUPABASE_URL` — dạng `https://<project-ref>.supabase.co`
   - `SUPABASE_ANON_KEY` — chỉ dùng **anon/publishable key**, KHÔNG bao giờ dùng `service_role` / `sb_secret`.

Lưu ý: app hiện là JS thuần, đọc `window.location` / `localStorage`; muốn dùng biến môi trường của Vercel thì cần một bước build nhỏ (hoặc thêm file `config.js` sinh lúc deploy). Không đặt secret nào trong repo.

## Ghi chú an toàn dữ liệu

- Không commit `.env`, file backup JSON, ảnh học sinh.
- Supabase: bật RLS cho mọi bảng; phụ huynh chỉ thao tác qua RPC giới hạn.
- Dữ liệu cá nhân trẻ em: cân nhắc mã hóa file lịch sử trước khi lưu ngoài.
