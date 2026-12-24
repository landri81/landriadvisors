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
const loadChat = (open) => {
  if (window.$crisp) return;
  window.$crisp = [];
  window.CRISP_WEBSITE_ID = CRISP;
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
  try {
    localStorage.setItem("chat", "1");
  } catch {}
});
// Someone who already used the chat keeps receiving replies on their next pages
try {
  if (localStorage.getItem("chat")) loadChat(false);
} catch {}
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
