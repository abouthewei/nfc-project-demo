"""Regenerate the album's self-hosted WOFF2 fonts from the original variable TTFs."""
import argparse
from hashlib import sha256
from pathlib import Path
import re
import subprocess

from fontTools import subset
from fontTools.ttLib import TTFont


def unicode_ranges(codepoints):
    bounds = []
    for point in sorted(codepoints):
        if bounds and bounds[-1][1] + 1 == point:
            bounds[-1][1] = point
        else:
            bounds.append([point, point])
    return [f"U+{start:04X}" + (f"-{end:04X}" if start != end else "")
            for start, end in bounds]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fonts", type=Path, help="Directory with NotoSansSC.ttf and NotoSerifSC.ttf")
    parser.add_argument("entry", type=Path, help="Album HTML entry point")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    css = root / "src/liang-tongcan/album.css"
    copy = subprocess.check_output(
        ["node", str(root / "scripts/check-liang-fonts.mjs"), str(args.entry.resolve()), "--text"],
        text=True,
    )
    characters = set(range(0x20, 0x7F)) | set(map(ord, copy + "—–…·×←→↗−▶Ⅱ✓●♫\u00a0"))
    styles = css.read_text(encoding="utf-8")
    for family in ("Sans", "Serif"):
        output = css.parent / "fonts" / f"Noto{family}SC-album.woff2"
        options = subset.Options()
        options.name_IDs = ["*"]
        options.name_legacy = True
        options.name_languages = ["*"]
        with TTFont(args.fonts / f"Noto{family}SC.ttf") as font:
            selection = subset.Subsetter(options=options)
            selection.populate(unicodes=characters)
            selection.subset(font)
            font.flavor = "woff2"
            font.save(output)

        with TTFont(output) as generated:
            ranges = unicode_ranges(generated.getBestCmap())
        lines = [", ".join(ranges[i:i + 10]) for i in range(0, len(ranges), 10)]
        coverage = ",\n    ".join(lines)
        checksum = sha256(output.read_bytes()).hexdigest()
        declaration = rf'(font-family: "Node{family}";[^}}]*?)/\* sha256: [\da-f]+ \*/\s+unicode-range: [^;]+;'
        styles, changed = re.subn(
            declaration,
            lambda match: f"{match[1]}/* sha256: {checksum} */\n  unicode-range: {coverage};",
            styles,
        )
        if changed != 1:
            raise ValueError(f"Could not update Node{family} font metadata")

    css.write_text(styles, encoding="utf-8")
    subprocess.run(["node", str(root / "scripts/check-liang-fonts.mjs"), str(args.entry.resolve())], check=True)


if __name__ == "__main__":
    main()
