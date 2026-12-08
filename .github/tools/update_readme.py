#!/usr/bin/env python3
"""根据 manifest.json 同步 README.md 中的插件数量与插件列表。

更新三处：顶部徽章、仓库结构表里的「Loon 插件（N 款）」、
<!-- plugins:start --> 与 <!-- plugins:end --> 之间的插件列表。
README 的其余内容原样保留。
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "README.md"
MANIFEST = ROOT / "manifest.json"


def replace_count(text, pattern, repl, label):
    new, n = re.subn(pattern, repl, text)
    if n == 0:
        print(f"::warning::README 中没有找到「{label}」，该处数量未更新")
    return new


# 不在 README 插件列表中展示（绕过付费订阅的解锁类）
UNLISTED = {"Duolingo", "Spotify_premium"}


def plugin_table(plugins, raw_base):
    rows = ["| 插件 | 分类 | 要求 | 链接 |", "|---|---|---|---|"]
    for p in sorted(plugins, key=lambda p: (p["category"], p["name"].lower())):
        if p["id"] in UNLISTED:
            continue
        needs = [label for key, label in (("proxy", "选节点"), ("mitm", "MITM"), ("args", "可配置")) if p.get(key)]
        name = p["name"].replace("|", "\\|")
        rows.append(f"| {name} | {p['category']} | {'、'.join(needs) or '—'} | [raw]({raw_base}{p['file']}) |")
    return "\n".join(rows)


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    n = len(manifest["plugins"])
    old = README.read_text(encoding="utf-8")
    text = replace_count(old, r"Plugins-\d+-", f"Plugins-{n}-", "顶部徽章")
    text = replace_count(text, r"Loon 插件（\d+ 款）", f"Loon 插件（{n} 款）", "Loon 插件（N 款）")
    table = plugin_table(manifest["plugins"], manifest["rawBase"])
    text = replace_count(
        text,
        r"(?s)<!-- plugins:start -->.*?<!-- plugins:end -->",
        lambda _: f"<!-- plugins:start -->\n{table}\n<!-- plugins:end -->",
        "插件列表标记",
    )

    if text != old:
        README.write_text(text, encoding="utf-8")
        print(f"README.md 已更新（{n} 个插件）")
    else:
        print(f"README.md 无变化（{n} 个插件）")


if __name__ == "__main__":
    main()
