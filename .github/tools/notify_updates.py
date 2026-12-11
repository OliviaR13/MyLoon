#!/usr/bin/env python3
"""对比更新前后的 manifest.json，找出版本（version）或日期（date）变了的插件，
调用站点的 /api/internal/notify-updates，给收藏了它、且设置了 Bark 的账号推送一条通知。

用法：python3 .github/tools/notify_updates.py <更新前的 manifest.json 路径>
需要环境变量 NOTIFY_URL（完整接口地址）和 NOTIFY_TOKEN（和 Cloudflare 里的 NOTIFY_TOKEN 相同）；
任何一个没设置就直接跳过，不算失败。新增的插件没有人收藏过，不通知。
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

# 提交后 Cloudflare Pages 还要几十秒才部署完；等一会儿再推送，用户点开通知时看到的就是新版
WAIT_SECONDS = 90


def plugins(path):
    try:
        with open(path, encoding="utf-8") as f:
            return {p["id"]: p for p in json.load(f).get("plugins", [])}
    except (OSError, ValueError, KeyError):
        return {}


def main():
    url = os.environ.get("NOTIFY_URL", "").strip()
    token = os.environ.get("NOTIFY_TOKEN", "").strip()
    if not url or not token:
        print("未配置 NOTIFY_URL / NOTIFY_TOKEN，跳过通知")
        return 0

    old = plugins(sys.argv[1]) if len(sys.argv) > 1 else {}
    new = plugins("manifest.json")
    changed = []
    for pid, p in new.items():
        before = old.get(pid)
        if before is None:
            continue
        if (before.get("version"), before.get("date")) != (p.get("version"), p.get("date")):
            changed.append({"id": pid, "name": p.get("name") or pid, "version": p.get("version") or ""})
    if not changed:
        print("没有插件更新，不通知")
        return 0

    print("有更新的插件：" + "、".join(c["name"] for c in changed))
    time.sleep(WAIT_SECONDS)
    req = urllib.request.Request(
        url,
        data=json.dumps({"plugins": changed}, ensure_ascii=False).encode("utf-8"),
        headers={
            "content-type": "application/json",
            "authorization": "Bearer " + token,
            "user-agent": "MyLoon-Actions",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            print("通知接口返回：", res.status, res.read().decode("utf-8", "replace")[:300])
    except urllib.error.HTTPError as e:
        print("通知接口返回错误：", e.code, e.read().decode("utf-8", "replace")[:300])
        return 1
    except Exception as e:  # 网络问题等：不影响清单更新
        print("通知失败：", e)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
