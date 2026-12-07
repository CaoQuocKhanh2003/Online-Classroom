# Hệ thống Lớp học Trực tuyến (Online Classroom) - MERN Stack

Đồ án / Tiểu luận cuối kỳ môn **Lập trình Web (MERN Stack)** xây dựng nền tảng học tập trực tuyến hỗ trợ 3 vai trò: **Admin (Quản trị viên)**, **Teacher (Giảng viên)** và **Student (Sinh viên)**.

## Công nghệ sử dụng

- **Frontend:** React.js (Vite, Functional Components & Hooks), React Context API, React Router v6, Axios, Tailwind CSS.
- **Backend:** Node.js, Express.js (kiến trúc MVC: Routes - Controllers - Models), JWT (JSON Web Token), bcryptjs, Multer (upload tài liệu PDF & bài tập).
- **Database:** MongoDB & Mongoose ODM (`Users`, `Courses`, `Enrollments`, `Assignments`, `Submissions`).

## Tính năng cốt lõi

1. **Xác thực & Phân quyền (JWT + RBAC):** Đăng ký, đăng nhập bảo mật bằng JWT, phân quyền 3 vai trò `admin`, `teacher`, `student`, chặn tài khoản bị khóa.
2. **Giảng viên (Teacher):** CRUD khóa học của mình, đăng tải tài liệu (PDF, link video, bài đọc), tạo bài tập, xem danh sách sinh viên đã ghi danh và chấm điểm bài nộp.
3. **Sinh viên (Student):** Xem danh sách lớp học đang mở, ghi danh (Enroll), xem/tải tài liệu bài học, nộp bài tập (upload file hoặc nhập văn bản) và xem điểm số/nhận xét.
4. **Quản trị viên (Admin):** Quản lý toàn bộ người dùng (Khóa / Mở khóa tài khoản), quản lý toàn bộ danh mục khóa học trên hệ thống.

## Yêu cầu môi trường

- Node.js >= 18.x và npm >= 9.x
- MongoDB (MongoDB Community Server cục bộ hoặc MongoDB Atlas)

## Hướng dẫn cài đặt và khởi chạy cục bộ

### 1. Clone dự án

```bash
git clone <url-repository-cua-ban>
cd online-classroom-mern
```

### 2. Cấu hình & Khởi chạy Backend (`server`)

```bash
cd server
npm install
cp .env.example .env
```

Mở file `server/.env` và cập nhật chuỗi kết nối `MONGO_URI` cùng `JWT_SECRET`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=your_super_secret_jwt_key_change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

(Tùy chọn) Nạp dữ liệu mẫu gồm 3 tài khoản test và khóa học mẫu:

```bash
npm run seed
```

Khởi chạy Backend:

```bash
npm run dev
# Hoặc chạy chế độ production:
npm start
```

Backend sẽ chạy tại `http://localhost:5000`.

### 3. Cấu hình & Khởi chạy Frontend (`client`)

Mở terminal mới tại thư mục gốc dự án:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Frontend sẽ chạy tại `http://localhost:5173`.

## Tài khoản kiểm thử (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@classroom.edu.vn` | `123456` |
| **Teacher** | `teacher@classroom.edu.vn` | `123456` |
| **Student** | `student@classroom.edu.vn` | `123456` |

## Giao diện minh họa

### 1. Trang đăng nhập hệ thống
![Trang đăng nhập](screenshots/1_login.png)

### 2. Bảng điều khiển Sinh viên (Student Dashboard)
![Bảng điều khiển Sinh viên](screenshots/2_student.png)

### 3. Trang quản lý lớp & chấm điểm của Giảng viên (Teacher Course Management)
![Quản lý lớp học và chấm điểm](screenshots/3_teacher.png)

### 4. Bảng điều khiển Quản trị viên (Admin Dashboard)
![Bảng điều khiển Quản trị viên](screenshots/4_admin.png)

## Lưu ý khi đẩy lên GitHub

File `.gitignore` đã được cấu hình sẵn để loại trừ `node_modules/` và tất cả các file `.env`. Không xóa các dòng này trước khi `git push`.
