import DOMPurify from "dompurify";

const YOUTUBE_EMBED = /^https:\/\/www\.youtube\.com\/embed\//;
let hookAdded = false;

// Sanitasi HTML konten (hasil marked/editor) sebelum masuk dangerouslySetInnerHTML.
// Di server DOMPurify tidak bisa jalan (mengembalikan input mentah), jadi kembalikan string kosong;
// semua pemakai merender konten setelah data dimuat di client.
export const sanitizeHtml = (html: string): string => {
  if (typeof window === "undefined") return "";
  if (!hookAdded) {
    DOMPurify.addHook("uponSanitizeElement", (node, data) => {
      if (data.tagName === "iframe" && !(node instanceof Element && YOUTUBE_EMBED.test(node.getAttribute("src") ?? ""))) {
        node.parentNode?.removeChild(node);
      }
    });
    hookAdded = true;
  }
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allow", "allowfullscreen", "frameborder"],
  });
};

export const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
