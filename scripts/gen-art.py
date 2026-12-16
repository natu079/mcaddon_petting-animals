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
OUTLINE = (58, 42, 34, 255)

# パックアイコン（32x32 のドット絵）。
# 楕円や自動描画に頼らず、1ドットずつ配置したマイクラ風の猫＋ハート。
PACK_ICON_ROWS = [
    ",,,,,,,,,,,,,,,,,,,,,,,RRRRRRR,,",
    ",,,,,,,,,,,,,,,,,,,,,,RRHHRHHRR,",
    "......................RHhhHHHHR.",
    ".......###............RHhHHHHHR.",
    "......#OOO#..........#RRHHHHHRR.",
    ".....#OOOOO#........#OORRHHHRR..",
    ".....#OOPPOO#......#OOPPRRHRR...",
    "....#OOPPPPO#......#OPPPPRRR....",
    "....#OOPPPPOO#....#OOPPPPOO#....",
    "...#OOOOPPPOOO####OOOPPPOOOO#...",
    "....##OOOOOOOOOOOOOOOOOOOO##....",
    "...#OooooooooooooooooooooooO#...",
    "..#OOOOOODDOOOODDOOOODDOOOOOO#..",
    "..#OOOOOODDOOOODDOOOODDOOOOOO#..",
    "..#OOOOOODDOOOODDOOOODDOOOOOO#..",
    "..#OOOOOWKKOOOODDOOOOWKKOOOOO#..",
    "..#OOOOOKKKOOOODDOOOOKKKOOOOO#..",
    "..#OOOOOKKKOOOOOOOOOOKKKOOOOO#..",
    "..#OOOOOKKKOOccccccOOKKKOOOOO#..",
    "..#OOOOOOOOCCCCCCCCCCOOOOOOOO#..",
    "..#ODDOOOOCCCCCCCCCCCCOOOODDO#..",
    "..#ODDOOOCCCCCPPPPCCCCCOOODDO#..",
    "..#ODDOOOCCCCCCppCCCCCCOOODDO#..",
    "..#ODDOOOCCC#CC##CC#CCCOOODDO#..",
    "..#OOOOOOCCCC##CC##CCCCOOOOOO#..",
    "...#OOOOOOCCCCCCCCCCCCOOOOOO#...",
    "gggg##OOOOOOCCCCCCCCOOOOOO##gggg",
    "GGggGG##OOOOOOCCCCOOOOOO##GGGggG",
    "GGGGGGGG################GGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "ddGGGGGddGGGGGGGddGGGGGGGddGGGGd",
    "ddGGGGGddGGGGGGGddGGGGGGGddGGGGd",
]

PACK_ICON_PALETTE = {
    ".": (126, 181, 232, 255),  # 空
    ",": (156, 204, 244, 255),  # 空のハイライト
    "G": (104, 168, 76, 255),   # 草
    "g": (132, 192, 98, 255),
    "d": (80, 136, 60, 255),
    "#": OUTLINE,
    "O": (224, 152, 78, 255),   # オレンジ毛
    "o": (240, 178, 106, 255),
    "D": (176, 106, 48, 255),   # しま模様
    "C": (249, 219, 168, 255),  # クリーム色の口元
    "c": (255, 237, 200, 255),
    "P": (238, 150, 164, 255),  # 耳・鼻
    "p": (214, 116, 134, 255),
    "K": (43, 31, 29, 255),     # 目
    "W": (255, 255, 255, 255),
    "H": (238, 85, 118, 255),   # ハート
    "h": (255, 157, 180, 255),
    "R": (156, 44, 74, 255),
}


def cat_icon() -> Image.Image:
    return from_ascii(PACK_ICON_ROWS, PACK_ICON_PALETTE)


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
    print("petting-animals art generated")


if __name__ == "__main__":
    main()
