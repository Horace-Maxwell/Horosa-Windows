#!/usr/bin/env python3
"""Draws the README banners, badges and buttons into docs/assets/readme.

python docs/assets/src/render.py --version 3.18.0 --downloads 32k     (Google Chrome or Edge, Pillow)
"""
import argparse
import html
import os
import pathlib
import subprocess
import tempfile

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "readme"
BROWSERS = [os.environ.get("CHROME", ""), r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"]
FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
GREY, BLUE, GREEN, RUST, PURPLE = "#3b4354", "#1f4fae", "#2f7d4a", "#b8501f", "#7a4a9c"


def width(text, bold=False):
    narrow, wide = set("iljtfrI.,:;|!'·/ "), set("mwMW@%&")
    return round(sum((3.4 if c in narrow else 9.6 if c in wide else 6.35) for c in text) * (1.06 if bold else 1))


def badge(name, left, right, colour):
    a, b = width(left) + 16, width(right, True) + 16
    title, left_text, right_text = (html.escape(t, quote=False) for t in (f"{left}: {right}", left, right))
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{a + b}" height="22" viewBox="0 0 {a + b} 22" role="img" aria-label="{title}"><title>{title}</title>'
        f'<clipPath id="r"><rect width="{a + b}" height="22" rx="5"/></clipPath><g clip-path="url(#r)"><rect width="{a}" height="22" fill="{GREY}"/>'
        f'<rect x="{a}" width="{b}" height="22" fill="{colour}"/></g><g fill="#fff" font-family="{FONT}" font-size="11.5" text-anchor="middle">'
        f'<text x="{a / 2}" y="15.2" textLength="{a - 16}" lengthAdjust="spacingAndGlyphs">{left_text}</text>'
        f'<text x="{a + b / 2}" y="15.2" font-weight="600" textLength="{b - 16}" lengthAdjust="spacingAndGlyphs">{right_text}</text></g></svg>\n', encoding="utf-8", newline="\n")


def button(name, size, title, below, fill, ink):
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="54" viewBox="0 0 {size} 54" role="img" aria-label="{title}"><title>{title}</title>'
        f'<rect x=".75" y=".75" width="{size - 1.5}" height="52.5" rx="11" fill="{fill}" stroke-width="1.5"/><g fill="{ink}" text-anchor="middle" font-family="{FONT}">'
        f'<text x="{size / 2}" y="24.5" font-size="16.5" font-weight="650">{title}</text><text x="{size / 2}" y="42" font-size="11.5" opacity=".82">{below}</text></g></svg>\n',
        encoding="utf-8", newline="\n")


def picture(browser, page, target, size, scale):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        shot = pathlib.Path(folder) / "shot.png"
        subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={folder}/profile", f"--force-device-scale-factor={scale}", "--default-background-color=00000000",
                        f"--window-size={size[0]},{size[1]}", "--allow-file-access-from-files", "--virtual-time-budget=3000", f"--screenshot={shot}", f"{HERE.as_uri()}/{page}"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        Image.open(shot).save(target, **({"quality": 90, "method": 6} if target.suffix == ".webp" else {"optimize": True}))


def main():
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument("--version", required=True)
    options.add_argument("--downloads", required=True)
    options.add_argument("--social", action="store_true", help="also the social preview")
    options = options.parse_args()
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob("version-*-badge.svg"):
        old.unlink()
    badge(f"version-{options.version}-badge", "release", options.version, BLUE)
    badge("windows", "Windows 10 / 11", "x64", BLUE)
    badge("license", "license", "AGPL-3.0", GREEN)
    badge("signed", "updates", "Ed25519 signed", GREEN)
    badge("downloads", "downloads", f"{options.downloads}+", RUST)
    badge("discussions", "GitHub", "discussions", BLUE)
    badge("ai", "AI", "MCP · CLI · REST", PURPLE)
    badge("stars", "GitHub", "star this repo", RUST)
    button("download", 268, "Download for Windows", "下载 Windows 版 · 离线安装包", BLUE, "#fff")
    button("website", 180, "horosa.org", "Website · 官网", "#e08a00", "#1a1206")
    browser = next(path for path in BROWSERS if path and os.path.exists(path))
    for language, part in (("zh", ""), ("hant", "hant-"), ("ja", "ja-")):
        for theme in ("light", "dark"):
            picture(browser, f"banner.html#theme={theme}&lang={language}", OUT / f"banner-{part}{theme}.webp", (1280, 300), 2)
    if options.social:
        picture(browser, "social.html#platform=win", HERE.parent / "social-preview.png", (1280, 640), 1)


if __name__ == "__main__":
    main()
