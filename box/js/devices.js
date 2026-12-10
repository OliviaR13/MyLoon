/* 已登录设备（设置 → 账号管理）：列出这个账号登录过的浏览器和系统、大致地点、登录时间和最近活跃，
   可以让某一台退出，或者一键退出其他所有设备。接口见 functions/api/account/sessions。
   每次页面打开（已登录）先登记这一台，所以别的设备也会在列表里出现。
   页面结构和样式由本模块自己插入，index.html 不用改。 */
import { $id } from "./dom.js";
import { toast } from "./toast.js";

const MARKUP = `
<h3 class="group-title" id="devTitle" hidden>已登录设备</h3>
<div class="group" id="devGroup" hidden>
<div id="devList"></div>
<div class="row" id="devOthersRow" hidden>
<span class="row-text"><span>退出其他所有设备</span><span class="sub">只保留这台设备的登录，其他设备需要重新登录</span></span>
<button class="btn btn-ghost" id="devOthersBtn" type="button">全部退出</button>
</div>
</div>
<p class="group-foot" id="devFoot" hidden>列表只显示浏览器、系统和大致地点，不保存 IP 地址。看到不认识的设备，请让它退出，并检查是否需要移除通行密钥或解绑登录方式。</p>`;

async function call(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
      body: body && JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw Object.assign(new Error("网络不太顺畅，请稍后重试"), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function ago(ms) {
  const sec = Math.max(0, Math.round((Date.now() - Number(ms)) / 1000));
  if (sec < 90) return "刚刚";
  if (sec < 3600) return Math.round(sec / 60) + " 分钟前";
  if (sec < 86400) return Math.round(sec / 3600) + " 小时前";
  return Math.round(sec / 86400) + " 天前";
}

function day(ms) {
  try {
    return new Date(Number(ms)).toLocaleDateString(undefined, { month: "numeric", day: "numeric" });
  } catch {
    return "";
  }
}

export function initDevices() {
  const manage = $id("accountManage");
  const foot = $id("accountManageFoot");
  if (!manage || !foot) return;
  foot.insertAdjacentHTML("afterend", MARKUP);
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "./styles/devices.css";
  document.head.append(css);

  const title = $id("devTitle");
  const group = $id("devGroup");
  const list = $id("devList");
  const othersRow = $id("devOthersRow");
  const othersBtn = $id("devOthersBtn");
  const note = $id("devFoot");
  let shown = false;
  let busy = false;
  let askTimer = 0;

  const show = (on) => {
    shown = on;
    title.hidden = group.hidden = note.hidden = !on;
  };

  function askOff() {
    clearTimeout(askTimer);
    othersBtn.removeAttribute("data-ask");
    othersBtn.textContent = "全部退出";
  }

  function render(sessions) {
    list.replaceChildren();
    let others = 0;
    for (const s of sessions) {
      if (!s.current) others++;
      const row = document.createElement("div");
      row.className = "row";
      const text = document.createElement("span");
      text.className = "row-text";
      const name = document.createElement("span");
      name.textContent = s.device || "未知设备";
      if (s.current) {
        const tag = document.createElement("span");
        tag.className = "dev-tag";
        tag.textContent = "这台设备";
        name.append(tag);
      }
      if (s.method === "device") {
        const tag = document.createElement("span");
        tag.className = "dev-tag";
        tag.dataset.kind = "phone";
        tag.textContent = "手机确认登录";
        name.append(tag);
      }
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = [
        s.place || "未知地点",
        s.current ? "正在使用" : "最近活跃 " + ago(s.lastSeen),
        "登录于 " + day(s.createdAt),
      ].join(" · ");
      text.append(name, sub);
      row.append(text);
      if (!s.current) {
        const out = document.createElement("button");
        out.className = "btn btn-ghost";
        out.type = "button";
        out.textContent = "退出";
        out.addEventListener("click", () => revoke(s, out));
        row.append(out);
      }
      list.append(row);
    }
    othersRow.hidden = others === 0;
    askOff();
  }

  async function load() {
    try {
      const { res, data } = await call("GET", "/api/account/sessions");
      if (!res.ok || data.enabled !== true) { show(false); return; }
      render(data.sessions || []);
      show(true);
    } catch {
      /* 读不到就保持上一次的列表 */
    }
  }

  async function revoke(s, btn) {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    try {
      const { res, data } = await call("POST", "/api/account/sessions/revoke", { id: s.id });
      if (res.ok) toast("已让「" + (s.device || "该设备") + "」退出登录");
      else toast(res.status === 429 ? "操作太频繁了，请稍等一会儿再试" : data.message || "操作失败，请重试");
    } catch (err) {
      toast(err.message || "操作失败，请重试");
    } finally {
      busy = false;
      await load();
    }
  }

  // 全部退出要点两次：第一次按钮变红提示确认，4 秒内再点一次才执行
  othersBtn.addEventListener("click", async () => {
    if (busy) return;
    if (!othersBtn.hasAttribute("data-ask")) {
      othersBtn.setAttribute("data-ask", "");
      othersBtn.textContent = "确认退出";
      askTimer = setTimeout(askOff, 4000);
      return;
    }
    askOff();
    busy = true;
    othersBtn.disabled = true;
    try {
      const { res, data } = await call("POST", "/api/account/sessions/others", {});
      if (res.ok) toast("已退出其他所有设备");
      else toast(res.status === 429 ? "操作太频繁了，请稍等一会儿再试" : data.message || "操作失败，请重试");
    } catch (err) {
      toast(err.message || "操作失败，请重试");
    } finally {
      busy = false;
      othersBtn.disabled = false;
      await load();
    }
  });

  // accountManage 显示出来表示已登录：先登记这一台，再读列表
  let loaded = false;
  const sync = async () => {
    if (manage.hidden) {
      loaded = false;
      show(false);
      list.replaceChildren();
      return;
    }
    if (loaded) return;
    loaded = true;
    try { await call("POST", "/api/account/sessions/touch", {}); } catch { /* 登记失败不影响列表 */ }
    await load();
  };
  new MutationObserver(sync).observe(manage, { attributes: true, attributeFilter: ["hidden"] });
  sync();

  // 每次打开设置都刷新一次，「最近活跃」才是新的
  $id("settingsBtn")?.addEventListener("click", () => { if (shown) load(); });
  $id("headAcct")?.addEventListener("click", () => { if (shown) load(); });
}
