#!/usr/bin/env python3
"""なでなで動物のパックアイコンとアイテムテクスチャをドット絵で生成する。"""

from __future__ import annotations

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BP = ROOT / "packs" / "BP"
RP = ROOT / "packs" / "RP"
ART = ROOT / "art"
ITEMS = RP / "textures" / "items"

CLEAR = (0, 0, 0, 0)
OUTLINE = (58, 42, 36, 255)
FUR_LIGHT = (250, 214, 154, 255)
FUR_MID = (232, 168, 94, 255)
FUR_DARK = (184, 114, 58, 255)
EAR_PINK = (245, 158, 170, 255)
EYE_DARK = (45, 32, 30, 255)
EYE_WHITE = (255, 255, 255, 255)
NOSE_PINK = (238, 118, 134, 255)
BLUSH = (248, 176, 184, 255)
HEART = (255, 107, 139, 255)
HEART_HI = (255, 183, 204, 255)
HEART_OUT = (166, 48, 78, 255)


def cat_icon() -> Image.Image:
    img = Image.new("RGBA", (32, 32), CLEAR)
    px = img.load()

    mask: set[tuple[int, int]] = set()

    # 頭（楕円）
    for y in range(32):
        for x in range(32):
            dx = (x + 0.5 - 15.5) / 12.5
            dy = (y + 0.5 - 19.5) / 10.5
            if dx * dx + dy * dy <= 1.0:
                mask.add((x, y))

    # 耳（左右の三角形）
    def add_ear(points: list[tuple[float, float]]) -> None:
        (ax, ay), (bx, by), (cx, cy) = points
        for y in range(32):
            for x in range(32):
                px0, py0 = x + 0.5, y + 0.5
                d1 = (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by)
                d2 = (px0 - cx) * (by - cy) - (bx - cx) * (py0 - cy)
                d3 = (px0 - ax) * (cy - ay) - (cx - ax) * (py0 - ay)
                has_neg = d1 < 0 or d2 < 0 or d3 < 0
                has_pos = d1 > 0 or d2 > 0 or d3 > 0
                if not (has_neg and has_pos):
                    mask.add((x, y))

    add_ear([(4, 13), (8, 3), (14, 11)])
    add_ear([(27, 13), (23, 3), (17, 11)])

    # ベースの毛色
    for x, y in mask:
        px[x, y] = FUR_LIGHT

    # 耳と頭の上のオレンジ部分
    for x, y in mask:
        if y <= 11:
            px[x, y] = FUR_MID
    # 耳の内側
    for x, y in mask:
        if 6 <= x <= 11 and 6 <= y <= 11:
            if (x - 8.5) ** 2 + (y - 9.0) ** 2 <= 7:
                px[x, y] = EAR_PINK
        if 20 <= x <= 25 and 6 <= y <= 11:
            if (x - 22.5) ** 2 + (y - 9.0) ** 2 <= 7:
                px[x, y] = EAR_PINK

    # おでこのしま模様
    for y in range(8, 14):
        for x in (11, 12, 15, 16, 19, 20):
            if (x, y) in mask and px[x, y] in (FUR_LIGHT, FUR_MID):
                if y <= 11 or x in (15, 16):
                    px[x, y] = FUR_DARK

    # 目
    for cx in (10.5, 20.5):
        for y in range(15, 22):
            for x in range(6, 26):
                if ((x + 0.5 - cx) / 2.4) ** 2 + ((y + 0.5 - 18.5) / 2.8) ** 2 <= 1.0:
                    px[x, y] = EYE_DARK
    px[9, 17] = EYE_WHITE
    px[19, 17] = EYE_WHITE

    # ほっぺ
    for x, y in ((6, 22), (7, 22), (24, 22), (25, 22)):
        if (x, y) in mask:
            px[x, y] = BLUSH

    # 鼻と口
    for x, y in ((15, 21), (16, 21), (15, 22), (16, 22)):
        px[x, y] = NOSE_PINK
    for x, y in ((14, 24), (15, 25), (16, 25), (17, 24)):
        if (x, y) in mask:
            px[x, y] = OUTLINE

    # 外形線
    solid = {p for p in mask}

    def is_solid(x: int, y: int) -> bool:
        return (x, y) in solid

    for x, y in list(mask):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < 32 and 0 <= ny < 32 and not is_solid(nx, ny):
                px[nx, ny] = OUTLINE

    # ハート（右上）
    heart_rows = [
        ".##.##.",
        "#######",
        "#######",
        ".#####.",
        "..###..",
        "...#...",
    ]
    hx, hy = 22, 2
    heart_cells = set()
    for j, row in enumerate(heart_rows):
        for i, ch in enumerate(row):
            if ch == "#":
                heart_cells.add((hx + i, hy + j))
    for x, y in heart_cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < 32 and 0 <= ny < 32 and (nx, ny) not in heart_cells:
                px[nx, ny] = HEART_OUT
    for x, y in heart_cells:
        px[x, y] = HEART
    px[hx + 1, hy + 1] = HEART_HI
    px[hx + 2, hy + 1] = HEART_HI

    return img


def from_ascii(rows: list[str], palette: dict[str, tuple[int, int, int, int]]) -> Image.Image:
    height = len(rows)
    width = len(rows[0])
    for row in rows:
        if len(row) != width:
            raise ValueError(f"row width mismatch: {row!r} ({len(row)} != {width})")
    img = Image.new("RGBA", (width, height), CLEAR)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in palette:
                img.putpixel((x, y), palette[ch])
    return img


GLOVE_ROWS = [
    "................",
    "....oooooooo....",
    "...oLLoLLoLLo...",
    "...oLLoLLoLLo...",
    "...oLLoLLoLLo...",
    "...oLLLLLLLLo...",
    "..ooLLLLLLLLo...",
    ".oLLoLLLLLLLLo..",
    ".oLLoLLLLLLLLo..",
    "..ooLLLLLLLLo...",
    "...oLLLLLLLLo...",
    "...oCCCCCCCCo...",
    "...oCCCCCCCCo...",
    "...oCCCCCCCCo...",
    "....oooooooo....",
    "................",
]

BOOK_ROWS = [
    "................",
    "....oooooooo....",
    "...oBBBBBBBBo...",
    "..oBBBBBBBBBBo..",
    "..oBBBBppBBBBo..",
    "..oBBBpPPpBBBo..",
    "..oBBpPPPPpBBo..",
    "..oBBpPPPPpBBo..",
    "..oBBBpPPpBBBo..",
    "..oBBBBppBBBBo..",
    "..oBBBBBBBBBBo..",
    "..oWBBBBBBBBWo..",
    "..oWWWWWWWWWWo..",
    "...oBBBBBBBBo...",
    "....oooooooo....",
    "................",
]

GLOVE_PALETTE = {
    "o": OUTLINE,
    "L": (233, 196, 150, 255),
    "D": (150, 104, 66, 255),
    "C": (244, 239, 230, 255),
    "P": (255, 107, 139, 255),
    "p": (255, 183, 204, 255),
}

BOOK_PALETTE = {
    "o": OUTLINE,
    "B": (242, 138, 160, 255),
    "W": (255, 246, 228, 255),
    "P": (255, 255, 255, 255),
    "p": (255, 255, 255, 255),
}


def main() -> None:
    ART.mkdir(parents=True, exist_ok=True)
    ITEMS.mkdir(parents=True, exist_ok=True)

    icon = cat_icon()
    icon.resize((1024, 1024), Image.NEAREST).save(ART / "pack_icon_1024.png")
    icon.resize((512, 512), Image.NEAREST).save(ART / "pack_icon_512.png")
    icon.resize((128, 128), Image.NEAREST).save(BP / "pack_icon.png")
    icon.resize((128, 128), Image.NEAREST).save(RP / "pack_icon.png")

    glove = from_ascii(GLOVE_ROWS, GLOVE_PALETTE)
    for hx, hy in ((6, 6), (7, 6), (9, 6), (10, 6), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7), (7, 8), (8, 8), (9, 8), (8, 9)):
        glove.putpixel((hx, hy), (255, 107, 139, 255))
    glove.putpixel((6, 6), (255, 183, 204, 255))
    glove.save(ITEMS / "pa_petting_glove.png")
    from_ascii(BOOK_ROWS, BOOK_PALETTE).save(ITEMS / "pa_friend_book.png")
    print("petting-animals art generated")


if __name__ == "__main__":
    main()
