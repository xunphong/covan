# Ghi chú tiếp tục — Cổng lớp 2C1

Cập nhật: 26/12/2026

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
- (21/12/2026) Đổi theme sang bảng xanh ổi/hồng (`css/theme-guava.css`, commit `533e51e`, Inter font trong `index.html`).
- (21/12/2026) Phiếu bài tập (`homeworkSheetHTML` trong `js/teacher.js`) đã chuyển mã màu cứng sang bảng theme: nền, viền, chữ, header gradient, sticker SVG; `.hw-preview` trong `theme-guava.css` cũng đổi nền sang `#f2faf0`. Chưa đổi `js/parent.js`, `js/report.js` và `css/styles.css` (vẫn còn palette xanh dương cũ; theme-guava phải ghi đè). Chưa kiểm tra trực quan browser.

- Bản React mới nằm trong `covan-react/` (Vite + React + Tailwind v4, chưa được git theo dõi). Cổng vai trò và cổng phụ huynh đã được làm lại theo hướng Canva, chi tiết:
  - `src/portal/Login.tsx` — `RoleChooser`: bỏ nhãn "Cổng lớp 2C1 · Cô Vân", hai thẻ trắng viền mỏng (Giáo viên / Phụ huynh), icon Lucide (`GraduationCap`, `HeartHandshake`, `ArrowRight`), nền lavender có gradient mềm. Logic `onPick("teacher" | "parent")` không đổi.
  - `src/portal/Login.tsx` — `TeacherLogin`: nút "Vào trang quản lý" dùng `LoaderButton` + `useBusy(600)` (spinner, khóa bấm lặp, nhãn "Đang đăng nhập..."). Đã gỡ import `Button`, `PastelBackground` không còn dùng.
  - `src/portal/ParentPortal.tsx` — bố cục kiểu Canva: nền lavender, tiêu đề căn giữa có nhãn "🌿 Cổng phụ huynh · Lớp {className}", thẻ bo 28px nền trắng (biến `panel`), ô số điện thoại nền lavender, nút "Xác nhận" màu teal `#0f766e`. Logic xác minh, hộp thoại xác nhận và yêu cầu chỉnh sửa không đổi.
  - Kiểm tra: `tsc -b --noEmit` trả về EXIT=0 ở lần chạy sau khi đổi icon Lucide và sau khi gỡ import không dùng. Lần chạy sau khi bỏ nhãn "Cổng lớp" chưa đọc được kết quả, nên cần chạy lại. Chưa chạy `npm run build`.
  - Chưa xác nhận trên browser: người dùng đã xem ảnh chụp màn hình, nhưng chưa có vòng kiểm tra responsive mobile và độ tương phản đầy đủ.
  - (cập nhật icon) Đã chuẩn hóa icon của `covan-react/src` về **Lucide**: thay icon điều hướng, hành động, trạng thái, form, dialog, keypad, bảng/dropdown/color picker/sortable list; bỏ sticker trang trí khỏi menu/thẻ/tiêu đề và thay các ký tự icon tự chế bằng Lucide phù hợp. Giữ các icon có ý nghĩa chức năng (sửa/xóa/xem/copy/nhập-xuất/chevron/đăng xuất/hiện mật khẩu...). Đã xóa `src/portal/fa.tsx` và `src/components/icons/sticker/` sau khi không còn tham chiếu.
  - Đã gỡ `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons`, `@fortawesome/react-fontawesome` khỏi `package.json` và lockfile. Không còn import Font Awesome trong `src` (thư mục `.backup-components-motion/` vẫn chứa bản backup cũ, không thuộc build).
  - (cập nhật beUI Icons) Đã chạy `npx beui-icons list solid` để đối chiếu tên; CLI không có một số tên người dùng đưa. Đã cài icon free: `home`, `messages`, `add`, `upload`, `download`, `alerts`, `lock`, `phone`, `info`, `secure`, `verified` vào `src/components/icons/solid/` và thay một số vị trí phù hợp: menu/logo, tạo thông báo/thêm mới, nhập-xuất CSV, thống kê thông báo/phản hồi, mật khẩu, liên hệ phụ huynh, xác minh/hướng dẫn/xác nhận.
  - Các icon còn lại chưa đổi sang beUI vì CLI báo cần license: `book-open`, `users`, `clipboard-check`, `search`, `delete`, `edit`, `visible`, `file`, `clipboard`, `bell-ring`. Trong đó `bell`, `message`, `graduation-cap`, `plus`, `clipboard-list`, `file-text`, `eye`, `pencil`, `trash` không tồn tại đúng tên đã yêu cầu; cần chọn tên tương đương từ `npx beui-icons list solid` hoặc có license.
  - Kiểm tra: `npm run build` thành công (exit 0). Vite vẫn cảnh báo chunk chính minified khoảng 681 kB vượt ngưỡng 500 kB; build không thất bại. Chưa tối ưu code splitting.
  - Rủi ro: thông tin đăng nhập giáo viên (`adminvan` / `1234567890`) đang hardcode trong client (`Login.tsx`). Chỉ là kiểm tra phía client, không phải bảo mật. Phải chuyển sang Supabase Auth trước khi deploy công khai (mục 7 bên dưới).

- Bản hiện vẫn là demo localStorage, chưa có Supabase/Vercel backend; link hiện tại không đồng bộ phản hồi giữa thiết bị.

## Cập nhật 26/12/2026

- Đã deploy thành công bản React lên **https://covan-black.vercel.app/** (HTTP 200, tiêu đề "Cổng giáo viên — Cô Vân", JS tải được).
  - Nguyên nhân lỗi 404 trước đó: Vercel build ở gốc repo (không có `index.html`), trong khi app nằm ở `covan-react/`.
  - Cách sửa: thêm `vercel.json` ở gốc repo với `installCommand: npm --prefix covan-react install`, `buildCommand: npm --prefix covan-react run build`, `outputDirectory: covan-react/dist`, `framework: null`. Đã commit `779451e` và push lên GitHub `main`; Vercel tự deploy lại mỗi lần push `main`.
  - Lưu ý: project Vercel `covan-black` không nằm trong tài khoản Vercel đang kết nối qua tích hợp (chỉ có `todo-cua-phong`), nên không xem/sửa được setting project bằng API; sửa qua repo là cách đang dùng.
- Code `covan-react/` đã được git theo dõi và push lên GitHub `xunphong/covan` (nhánh `main`).
- Các cập nhật UI lớn đã làm trong bản React (đều đã build thành công bằng `npm run build`):
  - Bỏ hoàn toàn tính năng điểm số (kiểu dữ liệu, hàm, nút, hộp thoại, migration xóa `grades` cũ).
  - Đổi tên "Cổng lớp 2C1" thành "Cổng giáo viên" (topbar và `index.html`).
  - Cổng phụ huynh: đăng nhập SĐT nhớ trên thiết bị (`localStorage` khóa `co_van_2c1_parent`), bỏ nút "Đổi"; menu 4 tab màu theo kiểu giáo viên (Thông báo, Bài tập hôm nay, Lịch sử bài tập, Lịch sử phản hồi); thông báo cần phản hồi thu gọn, có nút "Xem" + X, xong thì chuyển vào lịch sử.
  - Bài tập hôm nay tách khỏi lịch sử; lịch sử bài tập và lịch sử phản hồi đều dạng bảng gọn (STT, Ngày, nội dung, nút Xem), chia mốc Hôm qua / Tuần này / Tuần trước / Tháng này / Tháng trước / các tháng cũ; hạn nộp hiện đỏ; cột phụ tự ẩn trên điện thoại để không phải kéo ngang.
  - Nhắc nhở bài tập dùng màu xanh lá; thẻ bài tập hôm nay có hộp thoại xem chi tiết.
  - Ô ngày chọn lịch tiếng Việt tự làm (`src/portal/date-input.tsx`), ô nhập dạng viên thuốc.
  - Hộp thoại xác nhận của ứng dụng thay cho `window.confirm` (`src/portal/confirm-dialog.tsx`): xóa bài tập/học sinh/thông báo, cảnh báo trùng học sinh, xác nhận khi nhập CSV thay danh sách.
  - Vùng tải file CSV nổi bật: khung viền nét đứt xanh, bấm hoặc kéo thả file.
- **Dữ liệu vẫn chỉ lưu cục bộ trong trình duyệt** (`localStorage`, khóa `co_van_2c1_v2`), **chưa** nối Supabase. Vì vậy bản online chưa dùng chung dữ liệu được: máy cô Vân và điện thoại phụ huynh mỗi bên một bản riêng; xóa dữ liệu trình duyệt là mất; phản hồi phụ huynh không về máy cô. Đã báo người dùng; đang chờ quyết định có thêm Supabase hay không (tài khoản Supabase hiện có project `study-tracker-em` (inactive) và `Todo cua Phong` (active), chưa có project cho lớp).
- Chưa kiểm tra trực quan trong browser các thay đổi UI mới nhất (bảng lịch sử, hộp thoại xác nhận, vùng tải CSV).
- (27/12/2026) Tối ưu điện thoại: bỏ bàn phím số ở cổng phụ huynh (chỉ dùng bàn phím số của điện thoại), giảm viền ở màn đăng nhập (ô nhập nền xám nhạt, bỏ khung ghi chú/viền nhãn), sửa lỗi tabs cổng phụ huynh bị ẩn trên điện thoại (2 hàng 4 tab), bảng học sinh/bài tập của giáo viên thành thẻ gọn trên điện thoại, bảng báo cáo ẩn cột phụ trên điện thoại. Build và xem thử 390px/1280px đạt.
- (27/12/2026) Chuẩn bị Supabase: đã sửa `supabase/migrations/001_initial.sql` (ID dạng text cho khớp mã `hs_/nt_/ph_/rp_`, policy đúng cú pháp, tạm mở quyền anon), `db.ts` chỉ gửi phần thay đổi thay vì xóa sạch bảng, tự đẩy dữ liệu máy lên nếu bảng trống; thêm `@supabase/supabase-js` vào `covan-react/package.json`. (27/12/2026, tiếp) Đã kết nối tài khoản Supabase `supabase_indaba-blue` chứa project `senumolysexdfoluaefi` (co-van-tieu-hoc, ACTIVE_HEALTHY). Đã chạy migration tạo đủ 6 bảng (profiles, students, parents, notices, responses, homework), policy mở quyền anon và grant quyền bảng. Đã xác minh REST anon đọc được (HTTP 200). Đã đẩy dữ liệu mẫu từ máy lên: 25 học sinh, 50 phụ huyh, 0 thông báo/bài tập/phản hồi. `supabase.ts` có sẵn URL + anon key công khai làm mặc định nên Vercel không cần đặt biến môi trường; `db.ts` chỉ gửi phần thay đổi (diff) lên Supabase, không xóa sạch bảng. Lưu ý: quyền anon đang mở hoàn toàn, cần thêm đăng nhập/RPC trước khi dùng dữ liệu thật nhạy cảm.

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

- Chưa tạo hoặc kết nối Supabase project cụ thể cho lớp; **đây là việc quan trọng nhất còn lại** nếu muốn dùng thật cho phụ huynh.
- Chưa có schema/RLS/RPC thật.
- Chưa refactor code sang async Supabase.
- Chưa thêm đăng nhập giáo viên hoặc link thông báo.
- (Đã xong 26/12/2026) Đã deploy lên Vercel tại https://covan-black.vercel.app/ qua `vercel.json` ở gốc repo.
- Chưa kiểm thử trực quan trên browser.
- `covan-react/`: chưa chạy `npm run build`, chưa kiểm thử responsive (mobile), chưa đồng bộ giao diện màn giáo viên và icon Font Awesome sang Lucide; chưa đưa `covan-react/` vào git.
- CSV mới được hỗ trợ; `.xlsx` chưa hỗ trợ.
- Một số phần UI cũ còn hạn chế: xử lý yêu cầu chỉnh sửa chưa có đủ luồng giáo viên; PNG/PDF cần kiểm tra browser.

## Hướng mở đầu phiên tiếp theo

Mở project tại `M:\Vs Code\Cô Vân Thông báo`, đọc file này trước. Bản React đã chạy online tại https://covan-black.vercel.app/ (push lên `main` là Vercel tự deploy). Việc lớn tiếp theo: hỏi người dùng có thêm Supabase để lưu dữ liệu dùng chung không; nếu có, tạo/chọn project đích (xác nhận với người dùng trước khi tạo/chạy migration), rồi làm schema + RLS + RPC + adapter Supabase thay cho `localStorage` ở `covan-react/src/lib/db.ts`. Lưu ý thêm khóa kết nối Supabase lên Vercel (hiện không sửa được setting project `covan-black` qua tích hợp Vercel đang kết nối; có thể phải làm qua biến môi trường trên dashboard hoặc dùng project Vercel mới).
