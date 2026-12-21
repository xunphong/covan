# Ghi chú tiếp tục — Cổng lớp 2C1

Cập nhật: 21/12/2026

## Mục tiêu đã thống nhất

Đưa ứng dụng thông báo/phiếu hỏi lớp **2C1** lên online với:

- Frontend static deploy trên **Vercel**.
- **Supabase** làm database/backend dùng chung.
- Chỉ có **một tài khoản giáo viên duy nhất, là admin**, đăng nhập bằng tài khoản/mật khẩu riêng (dự kiến Supabase Auth); không cần hỗ trợ nhiều giáo viên.
- Phụ huynh **không cần tạo tài khoản riêng**: mở link của thông báo, nhập mã học sinh và họ tên bố/mẹ để xác minh, xem và gửi phản hồi.
- Phản hồi từ điện thoại phụ huynh phải được lưu trên database chung để giáo viên xem được.

## Việc đã làm trong workspace

Project: `M:\Vs Code\Cô Vân Thông báo`

- Ứng dụng static hiện gồm `index.html`, `css/styles.css` và các file `js/core.js`, `js/excel.js`, `js/report.js`, `js/teacher.js`, `js/parent.js`, `js/app.js`.
- Đã đổi tên lớp mặc định/giao diện từ 8A2 sang 2C1.
- Đã cập nhật thông báo mẫu tham chiếu lớp 2C1.
- Đã đổi localStorage key sang `co_van_2c1_v2` và thêm migrate dữ liệu key cũ `co_van_8a2_v2`; `ensureDB` đổi `className` 8A2 thành 2C1.
- Kiểm tra cú pháp `node --check` cho sáu JS file thành công sau các sửa đổi trước đó.
- Kiểm thử core trước đó đạt: xác thực bố/mẹ, gửi phản hồi và khóa gửi lần hai, thống kê, phát hiện trùng, xử lý bảng điểm.
- (21/12/2026) Tách route theo vai trò giao diện: URL gốc chạy dashboard giáo viên; URL có `?p=<token>` chạy `CVParent.render` trực tiếp trong layout riêng, không dựng shell/menu dashboard giáo viên. Bỏ mục cổng phụ huynh khỏi menu giáo viên.
- (21/12/2026) Sửa lỗi trắng trang: `CVTeacher.render()` còn tham chiếu `parentToken` đã xóa; bỏ tham chiếu cũ. `C.loadDB()` giờ bắt lỗi truy cập `localStorage` và fallback sang DB demo trong phiên (khi mở file `file://` bị browser chặn storage thì thay đổi sẽ không lưu bền).
- Đã kiểm tra `node --check` cho `js/core.js`, `js/app.js`, `js/teacher.js`; giả lập khởi động route gốc và `?p=bad` đều render (root dashboard / parent invalid-token page). Chưa kiểm tra trực quan browser thật.

- Bản hiện vẫn là demo localStorage, chưa có Supabase/Vercel backend; link hiện tại không đồng bộ phản hồi giữa thiết bị.

## Quyết định kỹ thuật cho bản online

- Không để Supabase `service_role` key trong trình duyệt.
- Bật Row Level Security (RLS) cho các bảng.
- Giáo viên xác thực bằng Supabase Auth.
- Phụ huynh không được query thẳng bảng riêng tư; dùng RPC/server-side endpoint giới hạn thao tác: xác minh token + học sinh, lấy dữ liệu cần thiết, submit response (unique per notice/student), gửi request chỉnh sửa.
- Link dự kiến dạng `https://<site>.vercel.app/?p=<public_token>` hoặc route tương đương.
- Cần bảo vệ xác minh phụ huynh cẩn thận: chỉ tên bố/mẹ dễ đoán; ít nhất thêm mã học sinh, rate limit và chỉ trả dữ liệu tối thiểu. Không đưa danh sách lớp/điện thoại đầy đủ ra public.
- Chưa chốt cấu trúc RPC hay schema cuối cùng. Cần thiết kế migration idempotent và kiểm thử RLS trước khi dùng dữ liệu thật.

## Trạng thái kết nối Supabase

Đã khởi tạo luồng kết nối Supabase nhưng chưa xác nhận hoàn tất. Link đã gửi trong phiên trước:

[Connect Supabase](https://connect.composio.dev/link/lk_cpTQ7lQgud0V)

Lưu ý: liên kết có thể hết hạn. Khi tiếp tục, trước tiên kiểm tra trạng thái connection Supabase; nếu chưa Active, khởi tạo lại link. Chưa tạo project, chưa chọn project đích, chưa chạy migration. Không chạy thao tác database trước khi biết chắc project đích.

## Việc cần làm tiếp theo (theo thứ tự)

0. (Đã xong 21/12/2026) Token công khai cho từng thông báo + sinh mã QR ngay sau khi tạo, nút "QR / link" trong danh sách, in QR, copy link; cổng phụ huynh nhận `?p=<token>` và báo lỗi khi link không hợp lệ (`js/qr.js`, `js/vendor/qrcode.js`). Lưu ý: dữ liệu vẫn ở localStorage nên phụ huynh dùng thiết bị khác chưa thấy dữ liệu cho tới khi nối Supabase.
1. (Đã làm 21/12/2026, chờ kiểm tra browser/deploy) Tách giao diện teacher/parent: URL gốc → dashboard teacher; `?p=<token>` → cổng parent riêng. Không coi đây là bảo mật xác thực — dashboard hiện chưa có login, dữ liệu chưa backend.
2. Xác minh Supabase connection Active.
2. Liệt kê project hiện có; hỏi/chọn project phù hợp hoặc tạo project mới nếu cần. Chờ DB healthy.
3. Kiểm tra schema hiện hữu trước khi thay đổi.
4. Thiết kế và review schema cho lớp, học sinh, phụ huynh, thông báo, response/change request; cân nhắc grades JSONB hoặc bảng riêng. Thêm RLS, teacher ownership, public tokens đủ entropy/expiry, unique response constraint, RPC an toàn và giới hạn tần suất.
5. Viết migration SQL idempotent vào repo, kiểm tra trước khi apply; sau khi chạy phải verify schema, policies, functions, migration history.
6. Tạo adapter Supabase thay cho `localStorage` mà không phá API hiện có; chuyển luồng khởi động sang async. Hiện `teacher.js` gọi `C.loadDB()` đồng bộ và nhiều CRUD mutate object rồi `save()`, nên cần refactor cẩn thận (không chỉ thay URL). Nên giữ local demo/fallback nếu hợp lý nhưng phải tránh âm thầm báo thành công khi backend lỗi.
7. Thêm đăng nhập/đăng xuất giáo viên, bảo vệ view giáo viên, xử lý session.
8. Thêm tạo/copy link public cho từng thông báo (và QR nếu tiện); link phải gắn token không đoán được, không expose student list.
9. Xây cổng phụ huynh theo token + mã học sinh + tên bố/mẹ; submit/requests qua RPC/API, hiển thị lỗi mạng/đã gửi rõ ràng.
10. Chạy test: syntax, unit/integration cho policy/RPC, thử hai browser/device, response duplicate lock, teacher dashboard cập nhật, migration dữ liệu local (nếu cần).
11. Thêm cấu hình Vercel phù hợp static site và biến public `SUPABASE_URL`, `SUPABASE_ANON_KEY` (hoặc build-time config). Không đưa secret key lên frontend.
12. Deploy Vercel, thử production URL/link phụ huynh và ghi lại cách vận hành.

## Những việc chưa hoàn thành / không được giả định

- Chưa tạo hoặc kết nối Supabase project cụ thể.
- Chưa có schema/RLS/RPC thật.
- Chưa refactor code sang async Supabase.
- Chưa thêm đăng nhập giáo viên hoặc link thông báo.
- Chưa deploy lên Vercel; cần repository/đăng nhập Vercel và cấu hình dự án.
- Chưa kiểm thử trực quan trên browser.
- CSV mới được hỗ trợ; `.xlsx` chưa hỗ trợ.
- Một số phần UI cũ còn hạn chế: xử lý yêu cầu chỉnh sửa chưa có đủ luồng giáo viên; PNG/PDF cần kiểm tra browser.

## Hướng mở đầu phiên tiếp theo

Mở project tại `M:\Vs Code\Cô Vân Thông báo`, đọc file này trước, rồi kiểm tra Supabase connection. Tiếp tục từ bước 1; không cần hỏi lại lựa chọn kiến trúc đã chốt. Nếu cần chọn project, xác nhận project đích với người dùng trước khi tạo/chạy migration.
