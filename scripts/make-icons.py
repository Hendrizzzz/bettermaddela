"""Builds the small icon font from the icons the site really uses.

Run `bun run icons` after adding or removing a `bi-` icon in src. `bun run check:design`
fails when one is missing. Needs Python with `pip install fonttools brotli` and a connection.
"""
import hashlib
import io
import re
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FROM = "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/"
# The exact files this script was written against. A changed file stops the script.
SHEET = ("bootstrap-icons.css", "bb6fd8cd85394cb367e8ac58e47292f2d68eb288fa12fab68e65430a5ddfce48")
FONT = ("fonts/bootstrap-icons.woff2", "bacd70afda7da1deac2bbd49b5717a4dd133bcd59c379525d705b8492f678e95")


def fetch(name, expected):
    data = urllib.request.urlopen(FROM + name, timeout=60).read()
    if hashlib.sha256(data).hexdigest() != expected:
        sys.exit(f"{name} is not the file we expected")
    return data


used = sorted({name for path in Path("src").rglob("*.ts*") for name in re.findall(r"\bbi-[a-z0-9-]+", path.read_text("utf8"))})
codes = dict(re.findall(r'\.(bi-[a-z0-9-]+)::before \{ content: "\\([0-9a-f]+)"; \}', fetch(*SHEET).decode("utf8")))
unknown = [name for name in used if name not in codes]
if unknown:
    sys.exit(f"Not in Bootstrap Icons 1.11.1: {', '.join(unknown)}")

font = TTFont(io.BytesIO(fetch(*FONT)), recalcTimestamp=False)
options = subset.Options(flavor="woff2")
cut = subset.Subsetter(options)
cut.populate(unicodes=[int(codes[name], 16) for name in used])
cut.subset(font)
font.flavor = "woff2"
font.save("public/assets/fonts/icons.woff2")
# Browsers keep fonts for 30 days, so the address changes with the icons. Without this, returning visitors see blanks.
version = hashlib.sha256(Path("public/assets/fonts/icons.woff2").read_bytes()).hexdigest()[:8]

rules = "\n".join(f'.{name}::before {{ content: "\\{codes[name]}"; }}' for name in used)
Path("public/assets/css/icons.css").write_text(f"""/* Made by scripts/make-icons.py. Do not edit by hand.
   Bootstrap Icons 1.11.1, Copyright (c) 2019-2023 The Bootstrap Authors, MIT License, only the icons this site uses. */
@font-face {{ font-family: "bootstrap-icons"; font-display: block; src: url("/assets/fonts/icons.woff2?v={version}") format("woff2"); }}
.bi::before, [class^="bi-"]::before, [class*=" bi-"]::before {{ display: inline-block; font-family: bootstrap-icons !important; font-style: normal; font-weight: 400; font-variant: normal; line-height: 1; text-transform: none; vertical-align: -.125em; -webkit-font-smoothing: antialiased; }}
{rules}
""", "utf8", newline="\n")
print(f"{len(used)} icons")
