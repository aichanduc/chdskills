/* Bật nhận email sau khi đã xuất bản và kiểm tra Firestore Rules. */
window.CHD_RELEASE = Object.freeze({
  download: "downloads/ai-tikz-chd.zip?v=tikz-task-20261203",
  filename: "ai-tikz-chd.zip",
  coffeeQr: "assets/timo-vietqr.png", // Đường dẫn ảnh VietQR nhận tiền do chủ tài khoản cung cấp.
  firebase: Object.freeze({ projectId: "chanduc-4f38a", enabled: true })
});