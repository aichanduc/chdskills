# CHĐ Skills · Skill TikZ

Trang tiếng Việt tặng skill TikZ của thầy Chân Đức. Mời cà phê và đăng ký nhận cập nhật đều là tùy chọn, không khóa tải.

## Chạy thử
Mở `docs/index.html` để xem bố cục; để thử tải và đăng ký, chạy `python3 -m http.server 8000 --directory docs` rồi mở `http://localhost:8000/`.

## GitHub Pages
Trong repo này, vào **Settings → Pages → Deploy from a branch**, chọn `main` và `/docs`. Bản công khai đang được xuất bản tại https://aichanduc.github.io/chdskills/. Không đưa danh sách email lên GitHub, kể cả trong nhánh khác.

## File skill TikZ

Bản ZIP gốc nằm ở `docs/downloads/ai-tikz-chd.zip`. Trang có hướng dẫn cài với ảnh từ Gemini và không yêu cầu giải nén.

## Khi có phiên bản mới
Đặt file vào `docs/downloads/`, sau đó điền đường dẫn tương đối và tên file trong `docs/release.js`. Kiểm tra tải thử bằng nút “Tải miễn phí không mời cà phê”. Trang mời cà phê lần nữa sau khi chuyển file cho trình duyệt, không tuyên bố đã lưu vào thiết bị của khách.

## Bật đăng ký email bằng Firestore

1. Mở Firebase Console → dự án `chanduc-4f38a` → Firestore Database. Nếu chưa có cơ sở dữ liệu, tạo cơ sở dữ liệu `(default)` ở chế độ Production.
2. Trong tab **Rules**, dán khối tại [firebase/chdskills.rules](firebase/chdskills.rules) bên trong `match /databases/{database}/documents` đang có; giữ các rule khác. Kiểm tra không có rule rộng hơn cho phép đọc hoặc sửa/xóa đường dẫn này. Rules chồng lấn được áp dụng theo OR. Xuất bản Rules.
3. Trước khi bật form, kiểm tra quyền đọc, liệt kê, sửa và xóa từ client đều bị chặn. Chủ dự án hoặc người có quyền IAM phù hợp xem danh sách ở **Firestore Database → Data → chdskills_tikz_signups**. Collection sẽ hiện sau lần đăng ký thành công đầu tiên.
4. `firebase.enabled` trong `docs/release.js` đã bật sau khi kiểm tra ghi và chặn đọc công khai. Trang ghi qua Firestore REST, không dùng service account, Analytics hay tính năng gửi email. Chỉ lưu `email` và thời điểm ghi của máy chủ `createdAt`.
Các tài liệu có ID bắt đầu bằng `updates-v1-` được gửi từ form có thông báo nhận bản cập nhật TikZ. Không dùng đăng ký cũ chỉ để nhận biết cho mục đích gửi cập nhật nếu chưa có sự đồng ý riêng.

5. Quyền tạo không cần đăng nhập nên không chống spam hay giới hạn quota. Nếu bị spam, đóng quyền `create` cho collection ở Firestore Rules (tắt form thôi không thu hồi quyền ghi) và cân nhắc App Check hoặc endpoint có giới hạn lượt gửi trước khi mở lại.

## Thông tin chuyển khoản
Tên ngân hàng hiển thị theo Timo: **Timo Digital Bank by BVBank**. Số tài khoản và nội dung mặc định nằm trong `docs/index.html`. Khách có thể sao chép từng mục; trang không tự mở hoặc điền ứng dụng ngân hàng.

### VietQR nhận cà phê

Ảnh `docs/assets/timo-vietqr.png` do chủ tài khoản cung cấp, giữ nguyên dữ liệu. Mã không cố định số tiền và không điền sẵn lời nhắn; khách có thể sao chép nội dung chuyển khoản bên cạnh. Nếu thay ảnh, chỉ dùng mã nhận tiền do chủ tài khoản xác nhận.
