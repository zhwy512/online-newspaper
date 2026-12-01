# BÁO CÁO TỔNG QUAN HỆ THỐNG BÁO ĐIỆN TỬ (ONLINE NEWSPAPER)

## 1. KIẾN TRÚC MVC (MODEL - VIEW - CONTROLLER)

Dự án được xây dựng theo mô hình **MVC (Model-View-Controller)** chuẩn trên nền tảng **Node.js** sử dụng framework **Express.js**, kết nối cơ sở dữ liệu MySQL thông qua query builder **Knex.js**, và hiển thị giao diện bằng template engine **EJS** kết hợp `express-ejs-layouts`.

### Tổng quan các tầng trong kiến trúc:
- **Tầng Controllers (`src/controllers/`)**: Chứa logic điều hướng và xử lý request/response từ client.
  - `homepage.controller.js`: Xử lý trang chủ, danh sách bài viết theo chuyên mục, theo tag, tìm kiếm bài viết.
  - `article.controller.js`: Xử lý hiển thị chi tiết bài viết, bình luận (comments), kiểm tra quyền đọc bài viết Premium.
  - `writer.controller.js`: Xử lý các thao tác của phóng viên (Writer) như tạo bài viết mới, chỉnh sửa bài viết nháp/cần sửa, xem lịch sử phản hồi.
  - `editor.controller.js`: Xử lý các thao tác của biên tập viên (Editor) như xem danh sách bài viết chờ duyệt theo chuyên mục quản lý, duyệt bài, đặt lịch xuất bản, từ chối bài viết kèm lý do.
  - `admin.controller.js`: Quản lý toàn hệ thống (quản lý user, phóng viên, biên tập viên, phân công chuyên mục, quản lý danh mục, quản lý thẻ tag).
  - `profile.controller.js`: Quản lý thông tin cá nhân và đổi mật khẩu.
  - `auth.routes.js` / API Controllers: Xử lý đăng nhập, đăng ký, xác thực OAuth2 (Google, Facebook).

- **Tầng Services / Models (`src/services/`)**: Đóng vai trò tương tác trực tiếp với cơ sở dữ liệu MySQL qua Knex.js và đóng gói business logic.
  - `article.service.js`: Truy vấn, thêm, sửa, xóa, duyệt, tìm kiếm bài viết.
  - `category.service.js`: Quản lý cây chuyên mục đa cấp và chuyên mục phụ trách của Editor.
  - `user.service.js`: Quản lý thông tin người dùng, xác thực, cập nhật profile và OAuth.
  - `tag.service.js`: Quản lý thẻ tag và liên kết bài viết với tag.
  - `noti.service.js`: Quản lý lịch sử duyệt bài (`approvalhistories`) và thông báo hệ thống.

- **Tầng Views (`src/views/`)**: Giao diện người dùng sử dụng EJS templates.
  - `layouts/`: Các layout chính (`admin.main.ejs`, `login.main.ejs`, `reader.main.ejs`).
  - `partials/`: Các thành phần tái sử dụng (footer, header, các kiểu hiển thị bài viết `article_m`, `article_sl`, `article_sr`, `article_xs`).
  - `vwAdmin/`, `vwArticle/`, `vwEditor/`, `vwHomepage/`, `vwLogin/`, `vwProfile/`, `vwWriter/`: Các view theo từng phân hệ chức năng.

- **Tầng Routes & Middlewares (`src/routes/`, `src/middlewares/`)**:
  - **Routes**: Định tuyến HTTP (`admin.routes.js`, `editor.routes.js`, `writer.routes.js`, `homepage.routes.js`, `article.routes.js`, `auth.routes.js`, `profile.routes.js`, `api.routes.js`).
  - **Middlewares**:
    - `auth.mdw.js`: Kiểm tra xác thực (`isAuth`) và phân quyền (`isEditor`, `isWriter`, `isAdmin`).
    - `category.mdw.js`: Tải danh sách chuyên mục cho toàn bộ view layout (`setLocalCategories`).
    - `user.mdw.js`: Nạp thông tin user từ session vào `res.locals`.
    - `publish.js`: Xử lý tự động xuất bản bài viết theo lịch hẹn.

---

## 2. DATABASE SCHEMA (CƠ SỞ DỮ LIỆU)

Hệ thống sử dụng cơ sở dữ liệu MySQL với các bảng chính sau:

1. **`users` (Quản lý người dùng)**:
   - `user_id` (PK, INT, Auto Increment)
   - `username` (VARCHAR 50)
   - `password` (VARCHAR 255)
   - `email` (VARCHAR 100)
   - `full_name` (VARCHAR 100)
   - `dob` (DATE)
   - `user_role` (ENUM: `'writer'`, `'editor'`, `'admin'`, `'reader'`)
   - `is_active` (BOOLEAN)
   - `subscription_expired_date` (DATE) - Ngày hết hạn tài khoản Premium của Reader
   - `premium` (BOOLEAN) - Trạng thái Premium
   - `managed_category_id` (FK -> `categories.category_id`) - Chuyên mục do Editor quản lý
   - `oauth_provider`, `oauth_id` - Hỗ trợ đăng nhập Google/Facebook

2. **`categories` (Quản lý chuyên mục)**:
   - `category_id` (PK, INT, Auto Increment)
   - `category_name` (VARCHAR 50)
   - `description` (TEXT)
   - `belong_to` (FK -> `categories.category_id`) - Hỗ trợ phân cấp cha - con (subcategories)

3. **`articles` (Quản lý bài viết)**:
   - `article_id` (PK, INT, Auto Increment)
   - `title` (VARCHAR 255)
   - `content` (TEXT)
   - `abstract` (TEXT) - Tóm tắt bài viết
   - `thumbnail` (VARCHAR 255)
   - `views` (INT)
   - `status` (ENUM: `'draft'`, `'published'`, `'archived'`, `'waiting'`, `'need changes'`)
   - `published_date` (DATETIME / DATE)
   - `is_premium` (BOOLEAN) - Bài viết độc quyền cho Premium Reader
   - `writer_id` (FK -> `users.user_id`)
   - `category_id` (FK -> `categories.category_id`)
   - `editor_id` (FK -> `users.user_id`)

4. **`tags` (Quản lý từ khóa)**:
   - `tag_id` (PK, INT)
   - `tag_name` (VARCHAR 50)

5. **`articletags` (Bảng trung gian Bài viết - Tag, quan hệ N-N)**:
   - `article_id` (PK, FK -> `articles.article_id`)
   - `tag_id` (PK, FK -> `tags.tag_id`)

6. **`comments` (Bình luận bài viết)**:
   - `comment_id` (PK, INT)
   - `content` (TEXT)
   - `article_id` (FK -> `articles.article_id`)
   - `user_id` (FK -> `users.user_id`)
   - `created_at`, `updated_at`

7. **`notifications` (Thông báo hệ thống)**:
   - `not_id` (PK, INT)
   - `sender_id`, `receiver_id` (FK -> `users.user_id`)
   - `note_content` (TEXT)
   - `created_at`

8. **`approvalhistories` (Lịch sử duyệt bài & phản hồi)**:
   - `approval_id` (PK, INT)
   - `editor_id` (FK -> `users.user_id`)
   - `approval_date` (DATETIME)
   - `note_content` (TEXT) - Ghi chú hoặc lý do từ chối/cần sửa
   - `article_id` (FK -> `articles.article_id`)

---

## 3. CÁC LUỒNG NGHIỆP VỤ CHÍNH

### A. Luồng Xác thực & Phân quyền (Authentication & Authorization)
1. **Đăng nhập truyền thống & Đăng ký**:
   - Người dùng nhập thông tin đăng ký (được validate qua `express-validator`). Mật khẩu được mã hóa bằng `bcrypt`.
   - Khi đăng nhập, hệ thống xác thực thông tin và lưu session (`req.session.user`).
2. **Đăng nhập OAuth2 (Google / Facebook)**:
   - Sử dụng `Passport.js` (`passport-google-oauth20`, `passport-facebook`).
   - Nếu tài khoản OAuth chưa có profile đầy đủ, hệ thống chuyển hướng đến trang `/auth/register/oauth` để người dùng cập nhật `username`, `full_name`, `dob`.
3. **Phân quyền truy cập (RBAC)**:
   - Các route được bảo vệ bởi middleware `isAuth` (kiểm tra đăng nhập) và các middleware vai trò `isWriter`, `isEditor`, `isAdmin`.
   - Editor chỉ được xem và duyệt bài viết thuộc `managed_category_id` của chính họ (bao gồm cả các chuyên mục con).

### B. Luồng Phóng viên Viết bài (Writer Workflow)
1. Phóng viên truy cập phân hệ `/writer`.
2. Tạo bài viết mới (`GET /writer/new` -> `POST /writer/new`), điền tiêu đề, tóm tắt, nội dung, chọn chuyên mục, đính kèm thumbnail, chọn tag và đánh dấu bài viết Premium (nếu có).
3. Trạng thái bài viết ban đầu là `waiting` (chờ duyệt) hoặc `draft` (bản nháp).
4. Nếu bài viết bị Biên tập viên yêu cầu sửa (`need changes`), phóng viên nhận thông báo/lý do từ lịch sử phản hồi (`approvalhistories`), tiến hành chỉnh sửa lại và gửi duyệt lại.

### C. Luồng Biên tập viên Duyệt bài (Editor Workflow)
1. Biên tập viên truy cập phân hệ `/editor`.
2. Hệ thống lọc danh sách bài viết thuộc chuyên mục do biên tập viên quản lý (`managed_category_id`).
3. Biên tập viên xem chi tiết bài viết, tiến hành chỉnh sửa (tiêu đề, chuyên mục, tag, nội dung).
4. **Hành động duyệt**:
   - **Phê duyệt & Xuất bản**: Đặt lịch xuất bản (`publish_date`), chuyển trạng thái sang `published` (hoặc `archived`), ghi nhận lịch sử vào `approvalhistories`.
   - **Từ chối / Yêu cầu sửa**: Chuyển trạng thái sang `need changes`, ghi rõ lý do vào `approvalhistories` để phóng viên biết và khắc phục.

### D. Luồng Đọc giả (Reader Workflow)
1. Đọc giả xem trang chủ, tìm kiếm bài viết, xem theo chuyên mục hoặc theo tag.
2. Đọc bài viết chi tiết (`/article/:id`). Nếu bài viết là `is_premium = 1`, hệ thống kiểm tra trạng thái Premium và ngày hết hạn (`subscription_expired_date`) của reader; nếu chưa đăng ký gói Premium, hệ thống hạn chế nội dung.
3. Đọc giả có thể gửi bình luận (`comments`) vào bài viết.

---

## 4. 10 CÂU HỎI PHỎNG VẤN KÈM GỢI Ý TRẢ LỜI

### Câu 1: Tại sao dự án lựa chọn mô hình MVC và Express.js kết hợp với EJS thay vì xây dựng ứng dụng Single Page Application (SPA) với React/Vue?
- **Gợi ý trả lời**: 
  - Dự án là hệ thống báo điện tử với lượng lớn trang tĩnh, cần SEO tốt (Server-Side Rendering - SSR) để các công cụ tìm kiếm (Googlebot) dễ dàng index nội dung bài viết.
  - Sử dụng Express.js và EJS giúp code gọn nhẹ, phát triển nhanh, không cần cấu hình phức tạp các công cụ Build như Webpack/Vite hay quản lý state client-side phức tạp cho một hệ thống CRUD báo chí tiêu chuẩn.

### Câu 2: Cơ chế xác thực và phân quyền (Authentication & Authorization) trong hệ thống được thiết kế như thế nào?
- **Gợi ý trả lời**:
  - **Xác thực**: Sử dụng `express-session` để lưu trữ phiên đăng nhập của người dùng (`req.session.user`). Mật khẩu được mã hóa an toàn bằng thư viện `bcrypt`. Hỗ trợ đăng nhập bên thứ ba qua OAuth2 (Google, Facebook) bằng `Passport.js`.
  - **Phân quyền**: Sử dụng các middleware chuyên biệt (`isAuth`, `isEditor`, `isWriter`, `isAdmin`) gắn vào các route group. Ngoài ra, Editor còn được phân quyền theo chuyên mục cụ thể (`managed_category_id`), đảm bảo Editor chuyên mục A không thể duyệt bài của chuyên mục B.

### Câu 3: Làm thế nào để giải quyết bài toán truy vấn phân cấp chuyên mục (Categories) đa cấp (cha - con) khi hiển thị bài viết?
- **Gợi ý trả lời**:
  - Bảng `categories` có cột `belong_to` tham chiếu đến `category_id` của chính nó.
  - Trong `article.service.js`, khi lấy bài viết theo chuyên mục của Editor hoặc trang chủ, hệ thống sử dụng câu lệnh truy vấn SQL kết hợp điều kiện `.where("category_id", categoryId).orWhereIn("category_id", subQuerySubcategories)` để gom toàn bộ bài viết thuộc chuyên mục cha và tất cả các chuyên mục con trực thuộc.

### Câu 4: Trong chức năng duyệt bài của Editor, nếu Editor muốn lên lịch xuất bản bài viết trong tương lai thì hệ thống xử lý như thế nào?
- **Gợi ý trả lời**:
  - Khi Editor duyệt bài, họ chọn ngày giờ xuất bản (`publish_date`). Dữ liệu này được parse bằng thư viện `date-fns` và lưu vào cơ sở dữ liệu.
  - Hệ thống có middleware `publish.js` hoặc cron job định kỳ quét các bài viết có trạng thái chờ/lưu trữ mà đến thời điểm `publish_date` sẽ tự động chuyển trạng thái sang `published` để hiển thị công khai trên trang chủ.

### Câu 5: Khi một bài viết có nhiều Tag, làm thế nào để tối ưu hóa việc truy vấn bài viết kèm theo danh sách các Tag mà không bị lỗi N+1 query?
- **Gợi ý trả lời**:
  - Thay vì dùng vòng lặp gọi query lấy tag cho từng bài viết, hệ thống sử dụng bảng trung gian `articletags` kết hợp với phương pháp gom nhóm (`GROUP_CONCAT` trong SQL hoặc truy vấn lấy toàn bộ tag của danh sách bài viết một lần rồi map trên ứng dụng JavaScript như trong `writer.controller.js` và `article.service.js`), giúp giảm thiểu số lượng câu lệnh SQL xuống mức tối thiểu (thường chỉ 1-2 query).

### Câu 6: Làm thế nào để xử lý bảo mật cho các bài viết độc quyền (Premium Articles) dành riêng cho thành viên trả phí?
- **Gợi ý trả lời**:
  - Khi Reader truy cập chi tiết bài viết, controller kiểm tra cờ `is_premium` của bài viết.
  - Nếu bài viết là Premium, hệ thống kiểm tra thông tin `req.session.user`: user có đăng nhập hay không, cờ `premium` có bằng `true` hay không, và ngày `subscription_expired_date` có còn hiệu lực so với thời gian hiện tại hay không. Nếu không thỏa mãn, hệ thống sẽ chặn hiển thị toàn bộ nội dung và yêu cầu nâng cấp tài khoản.

### Câu 7: Tại sao dự án lại chọn Knex.js làm Query Builder thay vì sử dụng một ORM đầy đủ như Sequelize hay Prisma?
- **Gợi ý trả lời**:
  - Knex.js cung cấp sự cân bằng hoàn hảo: vừa viết câu lệnh SQL thuần túy bằng cú pháp JavaScript linh hoạt, dễ tối ưu hóa câu query phức tạp (join, subquery, group by), vừa bảo vệ khỏi SQL Injection bằng cách escape tham số tự động. 
  - Trọng lượng nhẹ, không bị phụ thuộc vào các mô hình ORM cồng kềnh, rất phù hợp với quy mô dự án Web Programming cần hiệu năng cao và kiểm soát chặt chẽ câu lệnh SQL.

### Câu 8: Xử lý bất đồng bộ (Asynchronous JavaScript) trong các controller như thế nào để đảm bảo hiệu suất và tránh callback hell?
- **Gợi ý trả lời**:
  - Toàn bộ các controller và service đều sử dụng cú pháp hiện đại `async/await`.
  - Đối với các tác vụ xử lý danh sách bài viết kèm theo việc truy vấn tag song song cho nhiều bài viết, hệ thống tận dụng `Promise.all()` kết hợp với `.map()` để thực thi bất đồng bộ đồng thời, giúp tăng tốc độ phản hồi request đáng kể thay vì dùng vòng lặp `for...of` tuần tự.

### Câu 9: Hệ thống phòng chống các lỗi bảo mật phổ biến như SQL Injection và XSS như thế nào?
- **Gợi ý trả lời**:
  - **SQL Injection**: Knex.js tự động parameter hóa các giá trị đầu vào trong mọi câu truy vấn, ngăn chặn hoàn toàn việc chèn câu lệnh SQL độc hại.
  - **XSS (Cross-Site Scripting)**: Khi render nội dung bài viết HTML (được soạn thảo từ TinyMCE editor), EJS mặc định escape dữ liệu bằng cú pháp `<%= %>`. Đối với nội dung HTML tin cậy cần render dạng raw, hệ thống kiểm soát chặt chẽ đầu vào hoặc sử dụng thư viện sanitize nếu cần thiết. Ngoài ra, các input form đều được validate kỹ lưỡng bằng `express-validator`.

### Câu 10: Nếu dự án được mở rộng (Scale-up) để phục vụ hàng triệu lượt đọc giả đồng thời (High Traffic), bạn sẽ đề xuất các giải pháp kiến trúc nào?
- **Gợi ý trả lời**:
  - **Caching (Redis)**: Lưu trữ cache cho trang chủ, chi tiết bài viết phổ biến, danh sách chuyên mục để giảm tải trực tiếp cho cơ sở dữ liệu MySQL.
  - **Database Read/Write Splitting**: Tách biệt Master Database (dành cho Writer/Editor viết và duyệt bài) và Read Replicas (dành cho hàng triệu Reader đọc báo).
  - **Static Site Generation (SSG) / Incremental Static Regeneration (ISR)**: Chuyển đổi tầng view sang Next.js hoặc Nuxt.js để cache các trang bài viết dưới dạng HTML tĩnh trên CDN (Cloudflare, AWS CloudFront), giảm tải hoàn toàn cho Node.js server.
