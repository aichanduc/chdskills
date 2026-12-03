# CHĐ Skills · Skill TikZ

Trang tiếng Việt tặng skill TikZ của thầy Chân Đức. Mời cà phê và đăng ký nhận cập nhật đều là tùy chọn, không khóa tải.

## Chạy thử
Mở `docs/index.html` để xem bố cục; để thử tải và đăng ký, chạy `python3 -m http.server 8000 --directory docs` rồi mở `http://localhost:8000/`.

## GitHub Pages
Trong repo này, vào **Settings → Pages → Deploy from a branch**, chọn `main` và `/docs`. Không bật bản công khai cho đến khi chủ trang xác nhận sẵn sàng. Không đưa danh sách email lên GitHub, kể cả trong nhánh khác.

## File skill TikZ

Bản ZIP gốc nằm ở `docs/downloads/ai-tikz-chd.zip`. Trang có hướng dẫn cài với ảnh từ Gemini và không yêu cầu giải nén.

## Khi có phiên bản mới
Đặt file vào `docs/downloads/`, sau đó điền đường dẫn tương đối và tên file trong `docs/release.js`. Kiểm tra tải thử bằng nút “Tải miễn phí, không cần mời cà phê”. Trang mời cà phê lần nữa sau khi chuyển file cho trình duyệt, không tuyên bố đã lưu vào thiết bị của khách.

## Bật đăng ký email
Trang tĩnh không tự lưu email. Đã chuẩn bị bộ nhận đăng ký Cloudflare Worker + D1 trong `backend/` nhưng chưa triển khai và không có bên thứ ba mặc định. Có thể thay bằng endpoint HTTPS do chủ trang quản lý, nhận POST JSON với các trường email, consent, website, và chỉ trả `{"ok": true}` khi đăng ký đã được ghi nhận.

Với bộ nhận mẫu: tạo D1 riêng, chạy `backend/schema.sql`, gắn D1 vào binding `DB`, đặt `SITE_ORIGIN` bằng origin HTTPS của site (không gồm đường dẫn), và gắn rate limiter `SIGNUP_LIMIT` (ví dụ 5 lượt/phút theo IP). Triển khai `backend/subscribe.mjs` và điền URL HTTPS kết thúc bằng `/subscribe` vào `docs/release.js`. Khi gửi bản cập nhật, dùng danh sách riêng không lộ địa chỉ người nhận với nhau và cung cấp cách hủy đăng ký; nên bật xác nhận email trước khi gửi hàng loạt. Worker không tự gửi thư và không thu dữ liệu giao dịch.

## Thông tin chuyển khoản
Tên ngân hàng hiển thị theo Timo: **Timo Digital Bank by BVBank**. Số tài khoản và nội dung mặc định nằm trong `docs/index.html`. Khách có thể sao chép từng mục; trang không tự mở hoặc điền ứng dụng ngân hàng.
