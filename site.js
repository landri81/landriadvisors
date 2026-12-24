// Opens the legal pages and scrolls to sections without relying on the address bar
document.documentElement.classList.add("js");
const go = (id) => {
  const el = document.getElementById(id);
  if (!el) return false;
  const doc = el.closest(".doc");
  document.querySelectorAll(".doc").forEach((d) => d.classList.toggle("open", d === doc));
  document.body.classList.toggle("reading", !!doc);
  if (doc === el) window.scrollTo({ top: 0, behavior: "instant" });
  else if (id === "top") window.scrollTo({ top: 0 });
  else el.scrollIntoView();
  return true;
};
// Close the chat card when clicking elsewhere or pressing Escape
const chat = document.querySelector(".chat");
document.addEventListener("click", (e) => {
  if (!chat.contains(e.target)) chat.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") chat.open = false;
});
// Live chat (Crisp): loaded only once the visitor asks for it, never before
const CRISP = "c4353328-3ca8-4491-8bb9-768972203317";
const chatting = (on) => document.body.classList.toggle("chatting", on);
// Chat language: English unless the visitor picks another one
const stored = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const langs = [...chat.querySelectorAll(".lang button")];
let lang = langs.some((b) => b.lang === stored("chat-lang")) ? stored("chat-lang") : "en";
const showLang = () => langs.forEach((b) => b.setAttribute("aria-pressed", b.lang === lang));
showLang();
langs.forEach((b) =>
  b.addEventListener("click", () => {
    if (b.lang === lang) return;
    lang = b.lang;
    store("chat-lang", lang);
    showLang();
    // Crisp reads its language only when it loads
    if (window.$crisp) location.reload();
  }),
);
// Crisp writes its size on the element itself, so ours is put back whenever it changes
const SIZE = {
  width: "var(--chat-w)",
  "max-width": "var(--chat-w)",
  height: "var(--chat-h)",
  "max-height": "var(--chat-h)",
};
const roomy = matchMedia("(min-width:600px) and (min-height:460px)");
const keepSmall = () => {
  const box = document.querySelector(".crisp-client div[data-chat-status]");
  if (!box || box.dataset.small) return;
  box.dataset.small = "1";
  const fit = () => {
    if (roomy.matches)
      for (const [p, v] of Object.entries(SIZE))
        if (box.style.getPropertyValue(p) !== v) box.style.setProperty(p, v, "important");
  };
  new MutationObserver(fit).observe(box, { attributes: true, attributeFilter: ["style"] });
  fit();
};
const loadChat = (open) => {
  if (window.$crisp) return;
  window.$crisp = [];
  window.CRISP_WEBSITE_ID = CRISP;
  window.CRISP_RUNTIME_CONFIG = { locale: lang };
  const crisp = (...c) => window.$crisp.push(c);
  crisp("on", "chat:opened", () => chatting(true));
  crisp("on", "chat:closed", () => {
    crisp("do", "chat:hide");
    chatting(false);
  });
  crisp("on", "message:received", () => {
    crisp("do", "chat:show");
    crisp("do", "chat:open");
  });
  crisp("do", open ? "chat:open" : "chat:hide");
  new MutationObserver(keepSmall).observe(document.body, { childList: true, subtree: true });
  const tag = document.createElement("script");
  tag.src = "https://client.crisp.chat/l.js";
  tag.async = true;
  tag.onerror = () => {
    delete window.$crisp;
    chat.open = true;
    chat.querySelector(".note").textContent = "The chat could not load. Please use WhatsApp or LinkedIn.";
  };
  document.head.append(tag);
};
chat.querySelector(".live").addEventListener("click", () => {
  chat.open = false;
  if (window.$crisp) {
    window.$crisp.push(["do", "chat:show"]);
    window.$crisp.push(["do", "chat:open"]);
  } else loadChat(true);
  store("chat", "1");
});
// Someone who already used the chat keeps receiving replies on their next pages
if (stored("chat")) loadChat(false);
// Arrow that appears after one screen and returns to the top of the current page
const up = document.querySelector(".up");
const show = () => up.classList.toggle("show", scrollY > innerHeight * 0.8);
addEventListener("scroll", show, { passive: true });
show();
up.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  window.scrollTo({
    top: 0,
    behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
  });
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = a.getAttribute("href").slice(1);
  if (go(id)) {
    e.preventDefault();
    try {
      history.pushState(null, "", "#" + id);
    } catch {}
  }
});
const sync = () => go(location.hash.slice(1) || "top");
addEventListener("popstate", sync);
addEventListener("hashchange", sync);
if (location.hash) sync();
