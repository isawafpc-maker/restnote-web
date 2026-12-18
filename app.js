const byId = id => document.getElementById(id);
const form = byId("pair");
const dictionaries = {
  ar: {
    from: "من", to: "إلى", unknown: "غير معروف", file: "ملف", folder: "مجلد", removed: "اختفى من المسار", rename: "تغيّر الاسم", recycle: "إلى سلة المحذوفات",
    arrivedFolder: "مجلد", copiedFolder: "تم النسخ", movedFolder: "تم النقل", deletedFolder: "تم الحذف", doneFolder: "تم", copyFolder: "نسخ مجلد", moveFolder: "نقل مجلد", activeTasks: "المهام الجارية", runningTask: "قيد التنفيذ", job: "مهمة",
    "about-button": "عن التطبيق", "about-title": "عن RestNote",
    "about-credit": "تطوير ابراهيم خالد الصواف", "about-close": "إغلاق",
    "add-title": "أضف كمبيوتر", "name-label": "اسم الكمبيوتر", "code-label": "رمز الربط من ٦ أرقام", save: "ربط الكمبيوتر",
    "clear-activity": "مسح النشاط",
    "activity-title": "أجهزة الكمبيوتر", empty: "اطلب رمز من ٦ أرقام من RestNote على ويندوز.",
    "setup-title": "إعداد RestNote على الآيفون", "install-title": "ثبّت RestNote على الشاشة الرئيسية",
    "install-toggle": "طريقة التثبيت", "install-share": "في Safari اضغط «مشاركة».",
    "install-add": "اختار «إضافة إلى الشاشة الرئيسية». لو ظهر «فتح كتطبيق ويب»، فعّله واضغط «إضافة».",
    "install-open": "افتح RestNote من الأيقونة الجديدة وكمّل الإعداد.",
    installNeeded: "أضف الأيقونة مرة واحدة عشان تفتح التطبيق وتستقبل التنبيهات.",
    installed: "RestNote مفتوح من أيقونة الشاشة الرئيسية.",
    "alerts-title": "تنبيهات شاشة القفل", alertAction: "فعّل التنبيهات", pairFirst: "اربط الكمبيوتر عشان تفعّل التنبيهات.",
    openIcon: "افتح التطبيق من أيقونة الشاشة الرئيسية عشان تطلب إذن الإشعارات.",
    alertReady: "اضغط الزر واختار «سماح» لما الآيفون يطلب إذن الإشعارات.",
    alertWaiting: "جاري التحقق من الاتصال وخدمة التنبيهات…",
    alertUnavailable: "التنبيهات غير متاحة حاليًا. تأكد إن رمز الربط متصل وإن جهازك يدعم إشعارات تطبيقات الويب.",
    alertDenied: "إذن الإشعارات مرفوض. افتح إعدادات الآيفون ← الإشعارات ← RestNote وفعّل السماح.",
    alertEnabled: "التنبيهات مفعّلة. ابعت تنبيه تجريبي جديد من ويندوز وشاشة الآيفون مقفولة.",
    testNotification: "اختبر إشعار الآيفون",
    testAccepted: "Apple قبلت الإرسال. راجع شاشة القفل أو مركز الإشعارات.",
    testRejected: "خدمة الإشعارات رفضت الإرسال.",
    testUnavailable: "تعذّر إرسال الاختبار من الخادم. جرّب تاني وراجع اتصال RestNote.",
    testLocal: "طلبنا إظهار إشعار تجريبي من الآيفون. الاختبار ده بيتحقق من عرض الإشعار على الجهاز فقط.",
    invalid: "أدخل رمز الـ٦ أرقام من ويندوز.", pairingFailed: "الرمز غير متاح. راجع الاتصال أو اطلب رمز جديد من ويندوز.",
    duplicate: "الكمبيوتر ده مربوط بالفعل.", connecting: "جاري الاتصال…", online: "متصل", denied: "رمز الربط مرفوض",
    unavailable: "تعذّر الاتصال. راجع الإنترنت وإعداد خادم RestNote.", noEvents: "مفيش نشاط لسه.",
    remove: "إزالة", enable: "فعّل تنبيهات شاشة القفل", disable: "أوقف تنبيهات شاشة القفل", enabled: "التنبيهات مفعّلة.",
    disabled: "التنبيهات متوقفة.", pushError: "تعذّر تغيير إعداد التنبيهات. افتح التطبيق من الشاشة الرئيسية وراجع إذن Safari وإعداد الخادم.",
    storage: "تعذّر الحفظ على الجهاز.", test: "تجربة", download: "تحميل", arrived: "وصول ملف",
    copy: "نسخ", move: "نقل", installer: "تثبيت", connection: "اتصال", done: "اكتمل", action: "محتاج تدخل", error: "خطأ"
  },
  en: {
    from: "From", to: "To", unknown: "Unknown", file: "File", folder: "Folder", removed: "Removed from path", rename: "Renamed", recycle: "Recycled",
    arrivedFolder: "Folder", copiedFolder: "Copied", movedFolder: "Moved", deletedFolder: "Deleted", doneFolder: "Done", copyFolder: "Copy folder", moveFolder: "Move folder", activeTasks: "Running tasks", runningTask: "Running", job: "Task",
    "about-button": "About", "about-title": "About RestNote",
    "about-credit": "Developed by Ibrahem Khaled El Sawaf", "about-close": "Close",
    "add-title": "Add computer", "name-label": "Computer name", "code-label": "6-digit pairing code", save: "Pair computer",
    "clear-activity": "Clear activity",
    "activity-title": "Computers", empty: "Get a 6-digit code from RestNote on Windows.",
    "setup-title": "Set up RestNote on iPhone", "install-title": "Add RestNote to your Home Screen",
    "install-toggle": "Show installation steps", "install-share": "Tap Share in Safari.",
    "install-add": "Choose Add to Home Screen. Turn on Open as Web App if available, then tap Add.",
    "install-open": "Open RestNote from the new icon to finish setup.",
    installNeeded: "Add the icon once to launch the app and receive alerts.",
    installed: "RestNote is open from your Home Screen.",
    "alerts-title": "Lock screen alerts", alertAction: "Enable alerts", pairFirst: "Pair your computer to enable alerts.",
    openIcon: "Open RestNote from its Home Screen icon to request notification permission.",
    alertReady: "Tap the button and choose Allow when iPhone asks for notification permission.",
    alertWaiting: "Checking the connection and notification service…",
    alertUnavailable: "Alerts are currently unavailable. Check your pairing connection and your device's web push support.",
    alertDenied: "Notifications are blocked. Open iPhone Settings → Notifications → RestNote to allow them.",
    alertEnabled: "Alerts are enabled. Lock your iPhone and send a new test alert from Windows.",
    testNotification: "Test iPhone notification",
    testAccepted: "Apple accepted the delivery request. Check the Lock Screen or Notification Center.",
    testRejected: "The push service rejected the delivery request.",
    testUnavailable: "The server could not send the test. Try again and check the RestNote connection.",
    testLocal: "A local test notification was requested. This only checks how the iPhone displays notifications.",
    invalid: "Enter the 6-digit pairing code from Windows.", pairingFailed: "Code unavailable. Check your connection or get a fresh code from Windows.",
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
const activeJobs = new Map();
const computerHealth = new Map();
const pushKeys = new Map();
const nextKeyCheck = new Map();
const pending = new Set();
const testResults = new Map();
let registration;
let message = "";
let serviceWorkerFailed = !("serviceWorker" in navigator);
let localSubscriptionReady = false;
let setupFeedback = "";
let enabling = false;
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

const jobOperations = [
  ["Copying folder","نسخ مجلد"],
  ["Moving folder","نقل مجلد"],
  ["Copy","نسخ"],
  ["Move","نقل"],
  ["Copying","نسخ"],
  ["Moving","نقل"],
  ["Deleting","حذف"],
  ["Downloading","تنزيل"],
  ["Uploading","رفع"],
  ["Uninstalling","إلغاء التثبيت"],
  ["Installing","تثبيت"],
  ["Updating","تحديث"],
  ["Exporting","تصدير"],
  ["Importing","استيراد"],
  ["Rendering","تصيير"],
  ["Extracting","فك الضغط"],
  ["Compressing","ضغط"],
  ["Converting","تحويل"],
  ["Syncing","مزامنة"],
  ["Backing up","نسخ احتياطي"],
  ["Scanning","فحص"],
  ["Building","بناء"],
  ["Python job","مهمة Python"],
  ["Node.js build / test","بناء أو اختبار Node.js"],
];

function jobName(value, language) {
  const useArabic = language === "ar";
  const separator = " · ";
  const translate = (label, dictionary) => {
    const entry = dictionary.find(pair => pair.includes(label));
    return entry ? entry[useArabic ? 1 : 0] : label;
  };
  const first = value.indexOf(separator);
  if (first < 0) return translate(value, jobOperations);
  const prefix = value.slice(0, first);
  const transfers = jobOperations.slice(0, 4);
  if (transfers.some(pair => pair.includes(prefix)))
    return translate(prefix, transfers) + value.slice(first);
  const last = value.lastIndexOf(separator) + separator.length;
  return value.slice(0, last) + translate(value.slice(last), jobOperations.slice(4));
}

const jobPercent = {
  ar: new Intl.NumberFormat("ar-EG", { style: "percent" }),
  en: new Intl.NumberFormat("en", { style: "percent" })
};

function card(computer) {
  const article = make("article");
  const heading = make("div", "", "computer");
  heading.append(make("strong", computer.name), make("small", t(statuses.get(computer.id) ?? "connecting")));
  const controls = make("div", "", "actions");
  if (standalone && registration && (computer.endpoint || pushKeys.has(computer.id))) {
    const button = action(computer.endpoint ? "disable" : "enable", () => togglePush(computer));
    button.disabled = pending.has(computer.id);
    controls.append(button);
    if (computer.endpoint) {
      const test = action("testNotification", () => testNotification(computer));
      test.disabled = pending.has(computer.id);
      controls.append(test);
    }
  }
  const remove = action("remove", () => removeComputer(computer));
  remove.disabled = pending.has(computer.id);
  controls.append(remove);
  article.append(heading, controls);
  const health = computerHealth.get(computer.id);
  if (health && ["online", "internet"].includes(statuses.get(computer.id))) {
    const card = make("section", "", "health-card");
    card.append(make("h3", settings.language === "ar" ? "صحة الكمبيوتر" : "Computer health"));
    for (const [key, en, ar] of [["cpu", "CPU", "المعالج"], ["memory", "RAM", "الرام"], ["disk", "System disk", "قرص النظام"]]) {
      const value = health[key];
      if (!Number.isInteger(value) || value < 0 || value > 100) continue;
      const row = make("div", "", "health-row");
      row.append(make("span", settings.language === "ar" ? ar : en), make("strong", value + "%"));
      const bar = make("progress");
      bar.max = 100;
      bar.value = value;
      row.append(bar);
      card.append(row);
    }
    article.append(card);
  }
  const jobs = activeJobs.get(computer.id) ?? [];
  if (jobs.length) {
    article.append(make("h3", t("activeTasks")));
    const list = make("ul", "", "live-jobs");
    for (const job of jobs) {
      const row = make("li");
      const heading = make("div", "", "job-heading");
      const title = make("span", jobName(job.name, settings.language));
      title.dir = "auto";
      heading.append(title, make("strong", job.percent < 0 ? t("runningTask") : jobPercent[settings.language].format(job.percent / 100)));
      row.append(heading);
      const bar = make("progress");
      bar.max = 100;
      if (job.percent >= 0) bar.value = job.percent;
      bar.setAttribute("aria-label", title.textContent);
      row.append(bar);
      list.append(row);
    }
    article.append(list);
  }
  const result = testResults.get(computer.id);
  if (result) {
    const text = t(result.message) + (result.detail ? " (" + result.detail + ")" : "");
    const notice = make("p", text);
    notice.setAttribute("role", "status");
    article.append(notice);
  }
  if (!computer.events.length) article.append(make("p", t("noEvents")));
  else {
    const list = make("ul", "", "events");
    for (const event of computer.events) {
      const job = "[RestNote job] ", folder = "[RestNote folder] ", deleted = "[RestNote deleted folder] ";
      const detail = typeof event.item === "string" ? event.item : "";
      const isJob = event.kind === "connection" && detail.startsWith(job);
      const isFolder = ["arrived", "copy", "move"].includes(event.kind) && detail.startsWith(folder);
      const isDeleted = event.kind === "arrived" && detail.startsWith(deleted);
      const kind = isJob ? "job" : isDeleted ? "arrivedFolder" : isFolder ? event.kind + "Folder" : event.kind;
      const name = isJob ? jobName(detail.slice(job.length), settings.language) : isDeleted ? detail.slice(deleted.length) : isFolder ? detail.slice(folder.length) : detail;
      const activity = event.activity;
      const action = activity?.kind;
      const state = event.state === "done" && ["removed", "rename", "recycle"].includes(action) ? action :
        event.state === "done" && activity && action === "copy" ? "copiedFolder" :
        event.state === "done" && activity && action === "move" ? "movedFolder" :
        event.state === "done" && (isFolder || isDeleted) ?
        isDeleted ? "deletedFolder" : event.kind === "copy" ? "copiedFolder" : event.kind === "move" ? "movedFolder" : "doneFolder" :
        event.state;
      const row = make("li", [t(kind), t(state), name].filter(Boolean).join(" · "));
      row.dir = "auto";
      if (activity && typeof activity.folder === "boolean") {
        for (const side of ["from", "to"]) {
          const line = make("div", "", "file-activity");
          const path = make("bdi", typeof activity[side] === "string" ? activity[side] : t("unknown"));
          path.dir = typeof activity[side] === "string" ? "ltr" : "auto";
          line.append(make("span", t(side) + " "), path);
          row.append(line);
        }
        const date = new Date(activity.time);
        const time = Number.isFinite(date.getTime()) ? date.toLocaleString(settings.language) : "";
        row.append(make("div", [t(activity.folder ? "folder" : "file"), time].filter(Boolean).join(" · "), "file-activity"));
      }
      list.append(row);
    }
    article.append(list);
  }
  return article;
}

function render() {
  byId("clear-activity").disabled = !settings.computers.some(computer => computer.events.length);
  document.documentElement.lang = settings.language;
  document.documentElement.dir = settings.language === "ar" ? "rtl" : "ltr";
  for (const id of ["add-title", "name-label", "code-label", "save", "activity-title", "clear-activity",
    "setup-title", "install-title", "install-toggle", "install-share", "install-add", "install-open", "alerts-title",
    "about-button", "about-title", "about-credit", "about-close"]) {
    byId(id).textContent = t(id);
  }
  byId("language").textContent = settings.language === "ar" ? "English" : "العربية";
  renderSetup();
  byId("empty").textContent = settings.computers.length ? "" : t("empty");
  byId("feedback").textContent = message ? t(message) : "";
  byId("computers").replaceChildren(...settings.computers.map(card));
}

function renderSetup() {
  byId("install-status").textContent = t(standalone ? "installed" : "installNeeded");
  byId("install-toggle").hidden = Boolean(standalone);
  const computers = settings.computers;
  const ready = computers.some(computer => !computer.endpoint && pushKeys.has(computer.id));
  const alreadyEnabled = localSubscriptionReady && window.Notification?.permission === "granted" &&
    computers.length > 0 && computers.every(computer => computer.endpoint);
  const denied = window.Notification?.permission === "denied";
  byId("setup").hidden = Boolean(standalone && alreadyEnabled && !denied);
  let state = "alertWaiting";
  if (!standalone) state = "openIcon";
  else if (denied) state = "alertDenied";
  else if (alreadyEnabled) state = "alertEnabled";
  else if (!computers.length) state = "pairFirst";
  else if (ready) state = "alertReady";
  else if (serviceWorkerFailed || computers.every(computer => nextKeyCheck.has(computer.id) ||
    ["denied", "unavailable"].includes(statuses.get(computer.id)))) state = "alertUnavailable";
  byId("alerts-status").textContent = t(state);
  const button = byId("enable-alerts");
  button.textContent = t(state === "pairFirst" ? "add-title" : "alertAction");
  button.hidden = state === "alertEnabled";
  button.disabled = enabling || !["openIcon", "pairFirst", "alertReady"].includes(state);
  byId("setup-feedback").textContent = setupFeedback ? t(setupFeedback) : "";
}

function showInstallGuide(visible) {
  byId("install-guide").hidden = !visible;
  byId("install-toggle").setAttribute("aria-expanded", String(visible));
  if (visible) byId("install-guide").scrollIntoView({ block: "nearest" });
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
    if (feed.health && typeof feed.health === "object") computerHealth.set(computer.id, feed.health);
    else computerHealth.delete(computer.id);
    activeJobs.set(computer.id, Array.isArray(feed.jobs) ? feed.jobs.filter(job =>
      typeof job?.name === "string" && Number.isInteger(job.percent) && job.percent >= -1 && job.percent < 100) : []);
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
    activeJobs.delete(computer.id);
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
  if (!computer.endpoint) {
    await enableAlerts([computer]);
    return;
  }
  pending.add(computer.id);
  try {
    await changeSubscription(computer, computer.endpoint, "DELETE");
    delete computer.endpoint;
    delete computer.pushUpdated;
    testResults.delete(computer.id);
    message = "disabled";
    setupFeedback = "";
    save();
  } catch { message = "pushError"; }
  finally { pending.delete(computer.id); render(); }
}

async function testNotification(computer) {
  if (pending.has(computer.id)) return;
  pending.add(computer.id);
  testResults.delete(computer.id);
  render();
  try {
    const result = await request(computer, "/web-push/test", {
      method: "POST", body: JSON.stringify({ endpoint: computer.endpoint })
    });
    testResults.set(computer.id, result.accepted
      ? { message: "testAccepted" }
      : { message: "testRejected", detail: result.reason || String(result.status) });
  } catch {
    testResults.set(computer.id, { message: "testUnavailable" });
  } finally {
    pending.delete(computer.id);
    render();
  }
}

async function enableAlerts(candidates = settings.computers) {
  if (!standalone) {
    showInstallGuide(true);
    return;
  }
  if (!settings.computers.length) {
    form.elements.computer.focus();
    return;
  }
  const available = candidates.filter(computer =>
    !computer.endpoint && !pending.has(computer.id) && pushKeys.has(computer.id));
  if (!available.length || enabling) return;
  const key = pushKeys.get(available[0].id);
  const computers = available.filter(computer => pushKeys.get(computer.id) === key);
  enabling = true;
  setupFeedback = "";
  for (const computer of computers) pending.add(computer.id);
  renderSetup();
  try {
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true, applicationServerKey: keyBytes(key)
    });
    localSubscriptionReady = true;
    const results = await Promise.allSettled(computers.map(async computer => {
      await changeSubscription(computer, subscription.endpoint, "POST");
      computer.endpoint = subscription.endpoint;
      computer.pushUpdated = Date.now();
    }));
    setupFeedback = results.some(result => result.status === "rejected") ? "pushError" : "enabled";
    save();
  } catch { setupFeedback = "pushError"; }
  finally {
    for (const computer of computers) pending.delete(computer.id);
    enabling = false;
    render();
  }
}

async function removeComputer(computer) {
  pending.add(computer.id);
  try {
    if (computer.endpoint) await changeSubscription(computer, computer.endpoint, "DELETE");
    settings.computers = settings.computers.filter(item => item !== computer);
    statuses.delete(computer.id);
    activeJobs.delete(computer.id);
    pushKeys.delete(computer.id);
    nextKeyCheck.delete(computer.id);
    testResults.delete(computer.id);
    message = "";
    save();
  } catch { message = "pushError"; }
  finally { pending.delete(computer.id); render(); }
}

const pairingServer = "https://relay-notifications.relay-171b9fd44ec7.workers.dev";

async function redeemPairingCode(code) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(pairingServer + "/v3/pairing/redeem", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }), signal: controller.signal, redirect: "error"
    });
    if (!response.ok) throw new Error("Pairing code unavailable");
    const { channel, reader } = await response.json();
    const value = pairingServer + "/v1/" + channel + "#" + reader;
    if (!parse(value)) throw new Error("Invalid pairing response");
    return value;
  } finally { clearTimeout(timeout); }
}

const codeInput = byId("pair-code");
const codeCells = [...form.querySelectorAll(".pair-code-cells > span")];
function updateCodeCells() {
  codeInput.value = codeInput.value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/[^0-9]/g, "").slice(0, 6);
  codeCells.forEach((cell, index) => {
    cell.textContent = codeInput.value[index] ?? "";
    cell.classList.toggle("current", index === Math.min(codeInput.value.length, 5));
  });
}
codeInput.addEventListener("input", updateCodeCells);
updateCodeCells();

form.addEventListener("submit", async event => {
  event.preventDefault();
  const saveButton = byId("save");
  if (saveButton.disabled) return;
  const formData = new FormData(form);
  updateCodeCells();
  let code = codeInput.value;
  const name = String(formData.get("computer")).trim();
  if (name && /^[0-9]{6}$/.test(code)) {
    saveButton.disabled = true;
    try { code = await redeemPairingCode(code); }
    catch { message = "pairingFailed"; render(); return; }
    finally { saveButton.disabled = false; }
  }
  if (!name || !parse(code)) message = "invalid";
  else if (settings.computers.some(item => item.code === code)) message = "duplicate";
  else {
    message = "";
    settings.computers.push({ id: crypto.randomUUID(), name, code, cursor: 0, events: [], session: "" });
    save();
    form.reset();
    updateCodeCells();
    form.closest("details").open = false;
    void sync();
  }
  render();
});
byId("clear-activity").addEventListener("click", () => {
  for (const computer of settings.computers) computer.events = [];
  save();
  render();
});
byId("language").addEventListener("click", () => {
  settings.language = settings.language === "ar" ? "en" : "ar";
  save();
  render();
});
byId("install-toggle").addEventListener("click", () => showInstallGuide(byId("install-guide").hidden));
byId("enable-alerts").addEventListener("click", () => enableAlerts());
byId("about-button").addEventListener("click", () => byId("about-dialog").showModal());
byId("about-close").addEventListener("click", () => byId("about-dialog").close());
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(async ready => {
    if (ready.pushManager) registration = ready;
    else serviceWorkerFailed = true;
    if (registration) {
      let current;
      try { current = await registration.pushManager.getSubscription(); }
      catch {
        serviceWorkerFailed = true;
        renderSetup();
        return;
      }
      localSubscriptionReady = Boolean(current);
      let changed = false;
      for (const computer of settings.computers) {
        if (computer.endpoint && computer.endpoint !== current?.endpoint) {
          delete computer.endpoint;
          delete computer.pushUpdated;
          changed = true;
        }
      }
      if (changed) save();
    }
    void sync();
    renderSetup();
  }).catch(() => {
    serviceWorkerFailed = true;
    renderSetup();
  });
}
document.addEventListener("visibilitychange", sync);
setInterval(sync, 5000);
render();
void sync();










