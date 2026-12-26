// Nội dung bài tập lưu dạng HTML (trình soạn TipTap) hoặc văn bản thường (dữ liệu cũ).

const TAG_START = /^\s*<(p|ul|ol|h[1-6]|blockquote|pre)\b/i;

export function isHtml(s: string) {
  return TAG_START.test(s);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c] ?? c);
}

export function textToHtml(s: string) {
  if (!s) return "";
  return s.split("\n").map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

/** Nội dung để đưa vào trình soạn. */
export function contentToHtml(s: string) {
  return isHtml(s) ? s : textToHtml(s);
}

/** Bỏ định dạng HTML để hiện thành chữ thường (bảng, ảnh PNG, file xuất). */
export function plainText(s: string): string {
  if (!isHtml(s)) return s;
  const body = new DOMParser().parseFromString(s, "text/html").body;
  body.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  const lines: string[] = [];
  body.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6, blockquote, pre").forEach((el) => {
    if (el.tagName === "P" && el.parentElement?.tagName === "LI") return;
    const text = (el.textContent || "").trim();
    if (!text) return;
    lines.push(el.tagName === "LI" ? `• ${text}` : text);
  });
  return lines.join("\n").trim();
}
