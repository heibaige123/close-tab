#!/usr/bin/env python3
"""重新生成界面字体子集（思源黑体 / Noto Sans SC）。

为什么要子集：完整的思源黑体一个变量字体 ~17 MB，而界面实际只用到约 325 个字符。
子集后约 68 KB，变量轴 wght 100–900 全部保留，所以 400/500/650/700 都是真字形，不合成。

依赖：fonttools + brotli
    python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
    /tmp/fontvenv/bin/python scripts/subset-font.py

改过 i18n/messages/*.ts 之后跑一次即可；漏掉的字符不会破版 —— 字族栈里紧跟着系统中文黑体
（PingFang SC / 微软雅黑），骨架同源，缺字看不出来。但这个脚本会直接报出缺了什么。
"""

from __future__ import annotations

import argparse
import pathlib
import shutil
import sys
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "entrypoints/closed-tabs/themes/nuanyun/fonts/noto-sans-sc-subset.woff2"
SOURCE_URL = (
    "https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf"
)
CACHE = pathlib.Path("/tmp/NotoSansSC-VF.ttf")

# 界面里出现、但不在 i18n 文案里（标点、箭头、计数分隔符等）
EXTRA = "·—–…「」『』（）《》、。，：；！？\"\"''×→←↑↓✓⚠⌘"


def collect_charset() -> set[str]:
    chars: set[str] = set()
    for path in sorted((ROOT / "i18n/messages").glob("*.ts")):
        chars |= set(path.read_text(encoding="utf-8"))
    chars |= {chr(c) for c in range(0x20, 0x7F)}
    chars |= set(EXTRA)
    chars = {c for c in chars if c.isprintable() and not c.isspace()}
    chars.add(" ")
    return chars


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=pathlib.Path, default=CACHE)
    args = parser.parse_args()

    source: pathlib.Path = args.source
    if not source.exists():
        print(f"下载源字体 → {source}（~17 MB）")
        urllib.request.urlretrieve(SOURCE_URL, source)

    charset = collect_charset()
    hanzi = [c for c in charset if "\u4e00" <= c <= "\u9fff"]
    text = "".join(sorted(charset))

    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "calt", "tnum", "zero"]
    options.drop_tables += ["DSIG"]
    options.name_IDs = ["*"]
    options.name_legacy = True

    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=text)
    subsetter.subset(font)

    # 自检：文案里的每个汉字都要在子集里真有字形，否则说明源字体本身就缺
    present = set(font.getBestCmap())
    missing = sorted(c for c in charset if ord(c) not in present)
    if missing:
        print(f"⚠ 缺字 {len(missing)} 个: {''.join(missing)}", file=sys.stderr)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    subset.save_font(font, str(OUT), options)

    size = OUT.stat().st_size
    print(f"字符 {len(charset)} 个（汉字 {len(hanzi)}）→ {OUT.relative_to(ROOT)}  {size / 1024:.1f} KB")
    if size > 200 * 1024:
        print("⚠ 体积超过 200 KB，检查是不是把字符串之外的文本也扫进来了", file=sys.stderr)
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
