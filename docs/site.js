(() => {
  "use strict";
  const by = (id) => document.getElementById(id);
  const cfg = window.CHD_RELEASE || {};
  const dialog = by("coffee"), intro = by("coffee-intro"), cont = by("continue");
  const download = by("download"), label = by("download-label"), status = by("release-status");
  let mode = "coffee", busy = false, timer, lastTrigger;
  const safeUrl = (value) => { try { return value ? new URL(value, location.href) : null; } catch { return null; } };
  const file = safeUrl(cfg.download);
  const qr = safeUrl(cfg.coffeeQr);
  if (qr && qr.origin === location.origin && /^https?:$/.test(qr.protocol)) {
    const img = by("coffee-qr-image");
    img.addEventListener("load", () => {
      by("coffee-qr-link").href = qr.href;
      by("coffee-qr").hidden = false;
    }, {once:true});
    img.src = qr.href;
  }
  const ready = file && file.origin === location.origin && /^(https?:)$/i.test(file.protocol);
  const firebase = cfg.firebase || {};
  const signup = firebase.enabled === true &&
    /^[a-z][a-z0-9-]{5,29}$/.test(firebase.projectId || "");
  const collection = "chdskills_tikz_signups";
  const note = "File ZIP dùng trực tiếp trên Gemini. Miễn phí, không cần đăng ký.";
  function open(kind, trigger) {
    mode = kind;
    if (!dialog.open) lastTrigger = trigger || document.activeElement;
    const emailCard = by("email-updates"), qrCard = by("coffee-qr");
    if (kind === "after") qrCard.before(emailCard);
    else qrCard.after(emailCard);
    // After a download, move the optional email panel into view without moving focus into its input.
    if (kind === "after") dialog.scrollTop = 0;
    intro.textContent = {
      coffee: "Cảm ơn bạn đã ghé! Cà phê là tùy tâm và không ảnh hưởng đến việc tải skill.",
      before: "Skill là món quà miễn phí. Nếu muốn, bạn có thể mời thầy một ly; còn không, cứ tải ngay nhé.",
      after: "Trình duyệt đã nhận file để lưu. Xem hướng dẫn bên dưới để cài vào Gemini. Nếu dùng thấy hữu ích, bạn có thể quay lại mời thầy một ly nhé!"
    }[kind];
    cont.textContent = kind === "before" ? "Tải miễn phí không mời cà phê" : "Để sau";
    cont.className = kind === "before" ? "primary pass" : "quiet dark";
    if (!dialog.open) dialog.showModal();
    cont.focus();
  }
  function toast(message) {
    const el = by(dialog.open ? "dialog-toast" : "toast");
    el.textContent = message; el.hidden = false;
    clearTimeout(timer); timer = setTimeout(() => el.hidden = true, 2500);
  }
  async function copy(value, button) {
    try { await navigator.clipboard.writeText(value); }
    catch {
      const field = document.createElement("textarea");
      field.value = value; field.style.cssText = "position:fixed;left:-9999px;";
      (dialog.open ? dialog : document.body).append(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove(); button.focus();
      if (!ok) throw new Error("Copy unavailable");
    }
    button.textContent = "Đã sao chép";
    setTimeout(() => { button.textContent = button.dataset.original; }, 1400);
  }
  for (const button of document.querySelectorAll("[data-coffee]"))
    button.addEventListener("click", () => open("coffee", button));
  for (const button of document.querySelectorAll("[data-copy]")) {
    button.dataset.original = button.textContent;
    button.addEventListener("click", async () => {
      try { await copy(by(button.dataset.copy).textContent.trim(), button); }
      catch { toast("Không sao chép được. Bạn có thể bôi đen và sao chép thủ công."); }
    });
  }
  by("close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { if (!busy) lastTrigger?.focus(); });
  cont.addEventListener("click", () => {
    if (mode !== "before") { dialog.close(); return; }
    dialog.close(); sendDownload();
  });
  async function sendDownload() {
    if (!ready || busy) return;
    busy = true; download.disabled = true;
    status.classList.remove("status-error");
    status.textContent = "Đang chuẩn bị file…";
    try {
      const response = await fetch(file, { credentials: "same-origin" });
      if (!response.ok || /text\/html/i.test(response.headers.get("content-type") || "")) throw new Error();
      const data = await response.blob();
      if (!data.size) throw new Error();
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url; link.download = cfg.filename || file.pathname.split("/").pop();
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "Đã chuyển file cho trình duyệt. Kiểm tra mục Tải xuống.";
      by("followup").hidden = false;
      open("after", download);
    } catch {
      status.textContent = "Chưa tải được file. Bạn thử lại sau nhé.";
      status.classList.add("status-error");
      download.focus();
    } finally { busy = false; download.disabled = false; }
  }
  if (ready) {
    download.disabled = false; label.textContent = "Tải skill miễn phí"; status.textContent = note;
    download.addEventListener("click", () => open("before", download));
  }
  if (signup) {
    by("signup-unavailable").hidden = true;
    by("email-form").hidden = false;
  }
  by("email-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget, result = by("signup-status"), btn = by("signup");
    if (!signup || btn.disabled || !form.reportValidity()) return;
    const values = new FormData(form);
    const email = String(values.get("email")).trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      result.textContent = "Bạn kiểm tra lại địa chỉ email nhé.";
      return;
    }
    if (values.get("website")) return;
    btn.disabled = true;
    result.classList.remove("signup-ok");
    result.textContent = "Đang lưu…";
    try {
      const database = "projects/" + firebase.projectId + "/databases/(default)";
      const documentId = "updates-v1-" + crypto.randomUUID();
      const endpoint = "https://firestore.googleapis.com/v1/" + database + "/documents:commit";
      const response = await fetch(endpoint, {
        method: "POST", credentials: "omit", cache: "no-store",
        headers: {"Content-Type":"application/json"},
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({writes:[{
          update:{name:database + "/documents/" + collection + "/" + documentId,
                  fields:{email:{stringValue:email}}},
          updateTransforms:[{fieldPath:"createdAt",setToServerValue:"REQUEST_TIME"}],
          currentDocument:{exists:false}
        }]})
      });
      if (!response.ok || !(await response.json()).writeResults?.length) throw new Error();
      form.reset(); result.textContent = "Đã đăng ký nhận bản cập nhật. Cảm ơn bạn!";
      result.classList.add("signup-ok");
    } catch { result.textContent = "Chưa lưu được email. Bạn có thể thử lại sau; việc tải skill không bị ảnh hưởng."; }
    finally { btn.disabled = false; }
  });
})();