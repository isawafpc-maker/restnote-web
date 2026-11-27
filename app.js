const byId = id => document.getElementById(id);
const form = byId("pair");
const dictionaries = {
  ar: {
    "add-title": "أضف كمبيوتر", "name-label": "اسم الكمبيوتر", "code-label": "رمز ربط الإنترنت", save: "ربط الكمبيوتر",
    "activity-title": "أجهزة الكمبيوتر", empty: "انسخ رمز ربط الإنترنت من RestNote على ويندوز.",
    install: "في Safari افتح «مشاركة» ثم «إضافة إلى الشاشة الرئيسية». افتح RestNote من الأيقونة لتفعيل تنبيهات شاشة القفل.",
    invalid: "الصق رمز ربط الإنترنت من ويندوز. رمز الشبكة المحلية غير مدعوم هنا.",
    duplicate: "الكمبيوتر ده مربوط بالفعل.", connecting: "جاري الاتصال…", online: "متصل", denied: "رمز الربط مرفوض",
    unavailable: "تعذّر الاتصال. راجع الإنترنت وإعداد خادم RestNote.", noEvents: "مفيش نشاط لسه.",
    remove: "إزالة", enable: "فعّل تنبيهات شاشة القفل", disable: "أوقف تنبيهات شاشة القفل", enabled: "التنبيهات مفعّلة.",
    disabled: "التنبيهات متوقفة.", pushError: "تعذّر تغيير إعداد التنبيهات. افتح التطبيق من الشاشة الرئيسية وراجع إذن Safari وإعداد الخادم.",
    storage: "تعذّر الحفظ على الجهاز.", test: "تجربة", download: "تحميل", arrived: "وصول ملف",
    copy: "نسخ", move: "نقل", installer: "تثبيت", connection: "اتصال", done: "اكتمل", action: "محتاج تدخل", error: "خطأ"
  },
  en: {
    "add-title": "Add computer", "name-label": "Computer name", "code-label": "Internet pairing code", save: "Pair computer",
    "activity-title": "Computers", empty: "Copy the internet pairing code from RestNote on Windows.",
    install: "In Safari, tap Share, then Add to Home Screen. Open RestNote from its icon to enable lock screen alerts.",
    invalid: "Paste the internet pairing code from Windows. Local network pairing is unavailable here.",
    duplicate: "This computer is already paired.", connecting: "Connecting…", online: "Connected", denied: "Pairing code rejected",
    unavailable: "Couldn’t connect. Check your internet connection and RestNote server settings.", noEvents: "No activity yet.",
    remove: "Remove", enable: "Enable lock screen alerts", disable: "Disable lock screen alerts", enabled: "Alerts enabled.",
    disabled: "Alerts disabled.", pushError: "Couldn’t change alerts. Open RestNote from the Home Screen and check Safari permissions and the server.",
    storage: "Couldn’t save data on this device.", test: "Test", download: "Download", arrived: "File arrived",
    copy: "Copy", move: "Move", installer: "Installer", connection: "Connection", done: "Completed", action: "Needs attention", error: "Error"
  }
};
const settingsKey = "restnote.web.v1";
let settings = { language: "ar", computers: [] };
try {
  const saved = JSON.parse(localStorage.getItem(settingsKey));
  if (Array.isArray(saved?.computers) && dictionaries[saved.language]) settings = saved;
} catch {}
const statuses = new Map();
const pushKeys = new Map();
const nextKeyCheck = new Map();
const pending = new Set();
let registration;
let message = "";
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const t = key => dictionaries[settings.language][key] ?? key;

function parse(code) {
  try {
    const url = new URL(code);
    if (url.protocol !== "https:" || url.username || url.password || url.search ||
        !/^\/v1\/[0-9a-f]{32}$/.test(url.pathname) || !/^#[0-9a-f]{64}$/.test(url.hash)) return null;
    const token = url.hash.slice(1);
    url.hash = "";
    return { url, token };
  } catch { return null; }
}

function save() {
  try { localStorage.setItem(settingsKey, JSON.stringify(settings)); }
  catch { message = "storage"; }
}

function make(tag, content, className) {
  const element = document.createElement(tag);
  if (content) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function action(label, callback) {
  const button = make("button", t(label), "quiet");
  button.type = "button";
  button.addEventListener("click", callback);
  return button;
}

function card(computer) {
  const article = make("article");
  const heading = make("div", "", "computer");
  heading.append(make("strong", computer.name), make("small", t(statuses.get(computer.id) ?? "connecting")));
  const controls = make("div", "", "actions");
  if (standalone && registration && (computer.endpoint || pushKeys.has(computer.id))) {
    const button = action(computer.endpoint ? "disable" : "enable", () => togglePush(computer));
    button.disabled = pending.has(computer.id);
    controls.append(button);
  }
  const remove = action("remove", () => removeComputer(computer));
  remove.disabled = pending.has(computer.id);
  controls.append(remove);
  article.append(heading, controls);
  if (!computer.events.length) article.append(make("p", t("noEvents")));
  else {
    const list = make("ul", "", "events");
    for (const event of computer.events) {
      const row = make("li", [t(event.kind), t(event.state), event.item].filter(Boolean).join(" · "));
      row.dir = "auto";
      list.append(row);
    }
    article.append(list);
  }
  return article;
}

function render() {
  document.documentElement.lang = settings.language;
  document.documentElement.dir = settings.language === "ar" ? "rtl" : "ltr";
  for (const id of ["add-title", "name-label", "code-label", "save", "activity-title", "install"]) byId(id).textContent = t(id);
  byId("language").textContent = settings.language === "ar" ? "English" : "العربية";
  byId("install").hidden = Boolean(standalone);
  byId("empty").textContent = settings.computers.length ? "" : t("empty");
  byId("feedback").textContent = message ? t(message) : "";
  byId("computers").replaceChildren(...settings.computers.map(card));
}

async function request(computer, path, init = {}) {
  const pairing = parse(computer.code);
  if (!pairing) throw new Error("invalid");
  const url = new URL(pairing.url.href + path);
  const headers = { Authorization: "Bearer " + pairing.token };
  if (init.body) headers["Content-Type"] = "application/json";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, { ...init, headers, signal: controller.signal, redirect: "error", cache: "no-store" });
    if (!response.ok) throw new Error(response.status === 401 ? "denied" : "unavailable");
    return await response.json();
  } finally { clearTimeout(timer); }
}

async function poll(computer) {
  if (pending.has(computer.id)) return;
  try {
    let feed = await request(computer, "?after=" + computer.cursor);
    if (computer.cursor && feed.session !== computer.session) feed = await request(computer, "?after=0");
    if (!settings.computers.includes(computer)) return;
    if (!Array.isArray(feed.events) || !Number.isSafeInteger(feed.latest) || typeof feed.session !== "string") throw new Error("unavailable");
    statuses.set(computer.id, "online");
    if (feed.session !== computer.session || feed.latest !== computer.cursor) {
      computer.session = feed.session;
      computer.cursor = feed.latest;
      computer.events = [...feed.events.reverse(), ...computer.events].slice(0, 50);
      save();
    }
    if (standalone && registration && !pushKeys.has(computer.id) &&
        (nextKeyCheck.get(computer.id) ?? 0) <= Date.now()) {
      nextKeyCheck.set(computer.id, Date.now() + 5 * 60 * 1000);
      const config = await request(computer, "/web-push").catch(() => null);
      if (typeof config?.publicKey === "string") pushKeys.set(computer.id, config.publicKey);
    }
    if (standalone && registration && computer.endpoint &&
        Date.now() - (computer.pushUpdated ?? 0) > 24 * 60 * 60 * 1000 && !pending.has(computer.id)) {
      pending.add(computer.id);
      try {
        const current = await registration.pushManager.getSubscription();
        if (current?.endpoint === computer.endpoint) {
          await changeSubscription(computer, computer.endpoint, "POST");
          computer.pushUpdated = Date.now();
        } else {
          await changeSubscription(computer, computer.endpoint, "DELETE");
          delete computer.endpoint;
          delete computer.pushUpdated;
        }
        save();
      } catch {}
      finally { pending.delete(computer.id); }
    }
  } catch (error) {
    statuses.set(computer.id, error.message === "denied" ? "denied" : "unavailable");
  }
}

let polling = false;
async function sync() {
  if (polling || document.hidden) return;
  polling = true;
  try { await Promise.all(settings.computers.map(poll)); }
  finally { polling = false; render(); }
}

function keyBytes(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), char => char.charCodeAt(0));
}

function changeSubscription(computer, endpoint, method) {
  return request(computer, "/web-push", { method, body: JSON.stringify({ endpoint }) });
}

async function togglePush(computer) {
  pending.add(computer.id);
  try {
    if (computer.endpoint) {
      await changeSubscription(computer, computer.endpoint, "DELETE");
      delete computer.endpoint;
      delete computer.pushUpdated;
      message = "disabled";
    } else {
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true, applicationServerKey: keyBytes(pushKeys.get(computer.id))
      });
      await changeSubscription(computer, subscription.endpoint, "POST");
      computer.endpoint = subscription.endpoint;
      computer.pushUpdated = Date.now();
      message = "enabled";
    }
    save();
  } catch { message = "pushError"; }
  finally { pending.delete(computer.id); render(); }
}

async function removeComputer(computer) {
  pending.add(computer.id);
  try {
    if (computer.endpoint) await changeSubscription(computer, computer.endpoint, "DELETE");
    settings.computers = settings.computers.filter(item => item !== computer);
    statuses.delete(computer.id);
    pushKeys.delete(computer.id);
    nextKeyCheck.delete(computer.id);
    message = "";
    save();
  } catch { message = "pushError"; }
  finally { pending.delete(computer.id); render(); }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(form);
  const code = String(formData.get("code")).trim();
  const name = String(formData.get("computer")).trim();
  if (!name || !parse(code)) message = "invalid";
  else if (settings.computers.some(item => item.code === code)) message = "duplicate";
  else {
    message = "";
    settings.computers.push({ id: crypto.randomUUID(), name, code, cursor: 0, events: [], session: "" });
    save();
    form.reset();
    void sync();
  }
  render();
});
byId("language").addEventListener("click", () => {
  settings.language = settings.language === "ar" ? "en" : "ar";
  save();
  render();
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(ready => {
    if (ready.pushManager) registration = ready;
    void sync();
  }).catch(() => {});
}
document.addEventListener("visibilitychange", sync);
setInterval(sync, 30000);
render();
void sync();
