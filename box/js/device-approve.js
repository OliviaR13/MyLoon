/* 手机确认登录的确认页（/device?id=…）：手机扫电脑上的二维码，或首页发现待确认请求后，直接来到这里。
   不带 id 时（例如手动打开 /device）自动取这个账号最新的待确认请求。
   接口：GET /api/auth/device/pending[?id=]（401 = 手机还没登录）、POST /api/auth/device/approve（options / approve / deny）。
   手机没登录时先记下请求号，去首页登录；登录完成后首页（device-login.js）会把人送回这里。 */
import { assertPasskey } from "./passkey.js";

const KEY = "myloon_box_device_request";
const $ = (id) => document.getElementById(id);
const session = {
  set: (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* 隐私模式 */ } },
};

const call = async (url, body) => {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
    body: body && JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "device"), { status: res.status, code: data.error });
  return data;
};

const PANELS = ["loading", "login", "ask", "done", "end"];
const show = (name) => { for (const p of PANELS) $(p).hidden = p !== name; };

const urlId = new URLSearchParams(location.search).get("id") || "";
let id = urlId;
let timer = 0;

function finish(kind, title, text) {
  clearInterval(timer);
  $("mark").dataset.kind = kind;
  $("doneTitle").textContent = title;
  $("doneText").textContent = text;
  show("done");
}

function ended(title, sub, retry) {
  clearInterval(timer);
  $("endTitle").textContent = title;
  $("endSub").textContent = sub || "";
  $("retry").hidden = !retry;
  show("end");
}

const setBusy = (on) => {
  $("ok").disabled = $("no").disabled = on;
  $("ok").toggleAttribute("data-busy", on);
};
const showError = (text) => {
  $("err").hidden = !text;
  $("err").textContent = text || "";
};

function startCountdown(exp) {
  clearInterval(timer);
  const tick = () => {
    const sec = Math.ceil((exp - Date.now()) / 1000);
    if (sec <= 0) return ended("这个登录请求已过期", "请回到电脑上重新生成二维码。");
    $("left").textContent = "还剩 " + sec + " 秒";
  };
  tick();
  timer = setInterval(tick, 1000);
}

async function load() {
  show("loading");
  if (urlId && !/^[0-9a-f]{32}$/.test(urlId)) return ended("这个链接无效", "请在电脑上重新生成二维码，再用手机扫码。");
  session.set(""); // 只有「还没登录」时才需要记着，见下面 401 的分支
  let found;
  try {
    found = (await call("/api/auth/device/pending" + (urlId ? "?id=" + urlId : ""))).request;
  } catch (err) {
    if (err.status === 401) {
      session.set(urlId);
      return show("login");
    }
    return ended("暂时读不到登录请求", "请检查网络后重试。", true);
  }
  if (!found) return ended("这个登录请求已失效", "它可能已过期，或已经被处理。请在电脑上重新生成二维码。");
  id = found.id;
  $("code").textContent = found.code;
  $("from").textContent = [found.device, found.place].filter(Boolean).join(" · ");
  setBusy(false);
  showError("");
  show("ask");
  startCountdown(found.exp);
}

$("ok").addEventListener("click", async () => {
  setBusy(true);
  showError("");
  try {
    const opt = await call("/api/auth/device/approve", { id, action: "options" });
    const assertion = opt.mode === "passkey" ? await assertPasskey(opt) : undefined;
    await call("/api/auth/device/approve", { id, action: "approve", assertion });
    finish("ok", "已确认登录", "电脑上会自动登录，现在可以关闭这个页面。");
  } catch (err) {
    if (err.status === 410) return ended("这个登录请求已过期", "请回到电脑上重新生成二维码。");
    if (err.status === 401 && err.code === "unauthorized") return load();
    setBusy(false);
    if (err.name === "NotAllowedError") return; // 用户取消了面容 / 指纹，留在当前页重试
    showError(err.code === "passkey" ? "通行密钥验证没有通过，请重试。" : err.status === 429 ? "操作太频繁了，请稍等一会儿再试。" : "确认没有成功，请重试。");
  }
});

$("no").addEventListener("click", async () => {
  setBusy(true);
  try { await call("/api/auth/device/approve", { id, action: "deny" }); } catch { /* 请求会自己过期 */ }
  finish("no", "已拒绝", "这次登录请求已被拒绝，电脑上不会登录。");
});

$("retry").addEventListener("click", load);

load();
