#!/usr/bin/env python3
"""なでなで動物のパックアイコンとアイテムテクスチャをドット絵で生成する。"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BP = ROOT / "packs" / "BP"
RP = ROOT / "packs" / "RP"
ART = ROOT / "art"
ITEMS = RP / "textures" / "items"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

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


def pixel_text(text: str, size: int, scale: int, color, shadow=(20, 22, 32, 255)):
    """文字を低解像度で描いてから整数倍に拡大し、ドット文字にする。"""
    font = ImageFont.truetype(FONT, size)
    box = font.getbbox(text)
    w = box[2] - box[0] + 3
    h = box[3] - box[1] + 3

    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).text((1 - box[0], 1 - box[1]), text, font=font, fill=255)
    mask = mask.point(lambda v: 255 if v >= 110 else 0)

    low = Image.new("RGBA", (w + 1, h + 1), (0, 0, 0, 0))
    shadow_mask = Image.new("L", (w + 1, h + 1), 0)
    shadow_mask.paste(mask, (1, 1))
    low.paste(shadow, (0, 0), shadow_mask)
    low.paste(color, (0, 0), mask)
    return low.resize(((w + 1) * scale, (h + 1) * scale), Image.NEAREST)


def credit_text(text: str, color=(222, 206, 162, 255), shadow=(4, 6, 12, 255)):
    font = ImageFont.truetype(FONT, 16)
    box = font.getbbox(text)
    w = box[2] - box[0] + 6
    h = box[3] - box[1] + 6
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((3 - box[0], 3 - box[1] + 1), text, font=font, fill=shadow)
    d.text((3 - box[0], 3 - box[1]), text, font=font, fill=color)
    return layer


def draw_thumbnail(icon: Image.Image) -> Image.Image:
    width, height = 720, 340
    image = Image.new("RGBA", (width, height), (27, 32, 44, 255))
    draw = ImageDraw.Draw(image)

    # 外周の枠（ベタ塗り）
    draw.rectangle((0, 0, width - 1, height - 1), outline=(54, 62, 80, 255), width=4)
    draw.rectangle((10, 10, width - 11, height - 11), outline=(38, 45, 60, 255), width=2)

    # アイコンと影
    big = icon.resize((256, 256), Image.NEAREST)
    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    mask = big.split()[3].point(lambda v: 110 if v else 0)
    shadow.paste((12, 15, 22, 255), (52, 52), mask)
    image.alpha_composite(shadow)
    image.alpha_composite(big, (44, 44))

    white = (244, 244, 248, 255)
    pink = (255, 170, 190, 255)
    muted = (166, 176, 196, 255)
    dim = (116, 126, 146, 255)

    image.alpha_composite(pixel_text("PETTING", 18, 3, white), (336, 70))
    image.alpha_composite(pixel_text("ANIMALS", 18, 3, white), (336, 120))

    image.alpha_composite(pixel_text("PET / RENAME / GIFTS", 10, 2, pink), (338, 190))
    image.alpha_composite(pixel_text("THREE HEART LEVELS", 10, 2, muted), (338, 214))
    image.alpha_composite(pixel_text("MINECRAFT BEDROCK ADDON", 8, 2, dim), (338, 266))
    image.alpha_composite(credit_text("NATUNOA Studio / natu079"), (338, 281))
    return image


def main() -> None:
    ART.mkdir(parents=True, exist_ok=True)
    ITEMS.mkdir(parents=True, exist_ok=True)

    icon = cat_icon()
    icon.resize((1024, 1024), Image.NEAREST).save(ART / "pack_icon_1024.png")
    icon.resize((512, 512), Image.NEAREST).save(ART / "pack_icon_512.png")
    icon.resize((128, 128), Image.NEAREST).save(BP / "pack_icon.png")
    icon.resize((128, 128), Image.NEAREST).save(RP / "pack_icon.png")
    draw_thumbnail(icon).convert("RGB").save(ART / "mcpedl_thumbnail_720x340.png")

    glove = from_ascii(GLOVE_ROWS, GLOVE_PALETTE)
    for hx, hy in ((6, 6), (7, 6), (9, 6), (10, 6), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7), (7, 8), (8, 8), (9, 8), (8, 9)):
        glove.putpixel((hx, hy), (255, 107, 139, 255))
    glove.putpixel((6, 6), (255, 183, 204, 255))
    glove.save(ITEMS / "pa_petting_glove.png")
    print("petting-animals art generated")


if __name__ == "__main__":
    main()
