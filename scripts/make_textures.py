"""Draws the 16x16 pixel textures for trees, stones and mountains (saved at 64x64)."""
import random
from PIL import Image

OUT = "public/images"
GRASS = [(91, 160, 64), (106, 176, 74), (80, 145, 56), (118, 186, 84)]


def grass_bg(rnd):
    im = Image.new("RGB", (16, 16))
    for y in range(16):
        for x in range(16):
            im.putpixel((x, y), rnd.choice(GRASS))
    return im


def save(im, name):
    im.resize((64, 64), Image.NEAREST).save(f"{OUT}/{name}.webp", lossless=True)


def tree():
    rnd = random.Random(7)
    im = grass_bg(rnd)
    # shadow
    for y in range(16):
        for x in range(16):
            if (x - 9) ** 2 + (y - 10) ** 2 <= 36:
                r, g, b = im.getpixel((x, y))
                im.putpixel((x, y), (int(r * 0.6), int(g * 0.6), int(b * 0.6)))
    # trunk
    for y in range(10, 15):
        for x in (7, 8):
            im.putpixel((x, y), (110, 72, 40) if x == 7 else (88, 56, 30))
    # canopy
    leaves = [(34, 110, 40), (46, 130, 48), (28, 92, 34), (60, 150, 58)]
    for y in range(16):
        for x in range(16):
            d = (x - 7.5) ** 2 + (y - 6.5) ** 2
            if d <= 30 or (d <= 34 and rnd.random() < 0.5):
                c = rnd.choice(leaves)
                if x + y < 11 and rnd.random() < 0.5:
                    c = (84, 170, 70)  # light from the top left
                if x + y > 18 and rnd.random() < 0.5:
                    c = (22, 74, 28)
                im.putpixel((x, y), c)
    save(im, "tree")


def stone():
    rnd = random.Random(11)
    im = grass_bg(rnd)
    greys = [(128, 128, 128), (140, 140, 140), (116, 116, 116), (150, 150, 150)]
    for y in range(16):
        for x in range(16):
            d = ((x - 7.5) / 6.2) ** 2 + ((y - 8.5) / 5.2) ** 2
            if d <= 1:
                c = rnd.choice(greys)
                if y < 6 or (x < 5 and y < 9):
                    c = (172, 172, 172)
                if d > 0.75 and (y > 10 or x > 11):
                    c = (90, 90, 90)
                im.putpixel((x, y), c)
            elif d <= 1.25 and y > 9:
                r, g, b = im.getpixel((x, y))
                im.putpixel((x, y), (int(r * 0.6), int(g * 0.6), int(b * 0.6)))
    # cracks
    for x, y in [(6, 8), (7, 9), (8, 9), (9, 10), (10, 7), (11, 7)]:
        im.putpixel((x, y), (84, 84, 84))
    save(im, "stone")


def rock_tile(rnd, snow):
    im = Image.new("RGB", (16, 16))
    base = [(118, 110, 102), (126, 118, 110), (108, 101, 94)]
    # 4x4 patches so it reads as solid rock, not gravel
    for py in range(4):
        for px in range(4):
            c = rnd.choice(base)
            for y in range(py * 4, py * 4 + 4):
                for x in range(px * 4, px * 4 + 4):
                    im.putpixel((x, y), c)
    # ledges: a light top edge over a dark line
    for y0, x0, x1 in [(3, 1, 9), (8, 6, 15), (12, 0, 7)]:
        for x in range(x0, x1):
            im.putpixel((x, y0), (150, 142, 132))
            im.putpixel((x, y0 + 1), (84, 78, 72))
    if snow:
        # snow over the whole tile, with a few rocks showing through, so peaks join into one cap
        for y in range(16):
            for x in range(16):
                c = (236, 240, 245)
                if (x * 3 + y * 5) % 11 == 0:
                    c = (212, 220, 228)
                if (x * 7 + y * 13) % 29 == 0:
                    c = (126, 118, 110)
                im.putpixel((x, y), c)
    return im


def mountain():
    save(rock_tile(random.Random(23), False), "mountain")
    save(rock_tile(random.Random(29), True), "mountain-peak")


if __name__ == "__main__":
    tree()
    stone()
    mountain()


# ---- item icons (transparent), saved in public/images/items ----

def icon(name, pixels, palette):
    """pixels: 16 strings of 16 chars; '.' is see-through, other chars pick from palette."""
    import os
    os.makedirs(f"{OUT}/items", exist_ok=True)
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    for y, line in enumerate(pixels):
        for x, ch in enumerate(line):
            if ch != ".":
                im.putpixel((x, y), palette[ch])
    im.resize((64, 64), Image.NEAREST).save(f"{OUT}/items/{name}.webp", lossless=True)


def items():
    icon("wood", [
        "................",
        "................",
        "................",
        "...dddddddddd...",
        "..dbbbbbbbbbbd..",
        ".dbbbbbbbbbbbrd.",
        ".dbbbbbbbbbbrlrd",
        ".dddddddddddrlrd",
        "..dbbbbbbbbbbrd.",
        ".dbbbbbbbbbbbrd.",
        ".dbbbbbbbbbbrlrd",
        ".ddddddddddddrd.",
        "................",
        "................",
        "................",
        "................",
    ], {"d": (74, 48, 24, 255), "b": (130, 86, 46, 255), "r": (190, 150, 96, 255), "l": (226, 196, 140, 255)})
    icon("berries", [
        "................",
        ".......gg.......",
        "......gGg.......",
        ".....g..gg......",
        "....g....g......",
        "...rrr..rrr.....",
        "..rRwrr rRwr....".replace(" ", "r"),
        "..rrrrr.rrrr....",
        "..drrrd.drrd....",
        "...ddd...dd.rrr.",
        "....rrr....rRwr.",
        "...rRwrr...rrrr.",
        "...rrrrr...drrd.",
        "...drrrd....dd..",
        "....ddd.........",
        "................",
    ], {"g": (46, 120, 40, 255), "G": (90, 170, 70, 255), "r": (200, 30, 60, 255), "R": (240, 90, 110, 255),
        "w": (255, 220, 230, 255), "d": (130, 16, 40, 255)})
    meat = [
        "................",
        "................",
        "......mmmm......",
        "....mmmmmmmm....",
        "...mmMMmmmmmm...",
        "..mmMMmmmfmmmm..",
        "..mmmmmmffmmmm..",
        "..mmmmmmmmmmmm..",
        "..mmmmmmmmmmmb..",
        "...mmmmmmmmmb...",
        "....mmmmmmbbww..",
        "......bbbb..www.",
        "............www.",
        ".............w..",
        "................",
        "................",
    ]
    icon("raw_meat", meat, {"m": (214, 70, 70, 255), "M": (240, 130, 130, 255), "f": (250, 220, 220, 255),
                            "b": (160, 40, 40, 255), "w": (240, 236, 224, 255)})
    icon("cooked_meat", meat, {"m": (150, 82, 40, 255), "M": (196, 128, 70, 255), "f": (220, 170, 110, 255),
                               "b": (96, 50, 24, 255), "w": (240, 236, 224, 255)})

    icon("heart", [
        "................",
        "................",
        "..dddd....dddd..",
        ".drrrrd..drrrrd.",
        "drwwrrrddrrrrrrd",
        "drwrrrrrrrrrrrrd",
        "drrrrrrrrrrrrrrd",
        "drrrrrrrrrrrrrrd",
        ".drrrrrrrrrrrrd.",
        "..drrrrrrrrrrd..",
        "...drrrrrrrrd...",
        "....drrrrrrd....",
        ".....drrrrd.....",
        "......drrd......",
        ".......dd.......",
        "................",
    ], {"d": (90, 10, 20, 255), "r": (224, 50, 60, 255), "w": (255, 200, 200, 255)})
    icon("drop", [
        "................",
        ".......dd.......",
        "......dbbd......",
        "......dbbd......",
        ".....dbbbbd.....",
        ".....dbbbbd.....",
        "....dbwbbbbd....",
        "....dbwbbbbd....",
        "...dbwbbbbbbd...",
        "...dbwbbbbbbd...",
        "...dbbbbbbbbd...",
        "...dbbbbbbbbd...",
        "....dbbbbbbd....",
        ".....dbbbbd.....",
        "......dddd......",
        "................",
    ], {"d": (20, 50, 120, 255), "b": (60, 140, 230, 255), "w": (200, 230, 255, 255)})

    wood_pal = {"h": (110, 72, 40, 255), "H": (150, 104, 60, 255), "s": (150, 150, 158, 255),
                "S": (200, 200, 210, 255), "d": (70, 70, 80, 255)}
    icon("axe", [
        "................",
        "......ddd.......",
        ".....dSSSd......",
        "....dSssssd.....",
        "....dSsssHHd....",
        "....dSsssHhd....",
        ".....dddHhd.....",
        "........Hhd.....",
        ".......Hhd......",
        "......Hhd.......",
        ".....Hhd........",
        "....Hhd.........",
        "...Hhd..........",
        "..Hhd...........",
        "..dd............",
        "................",
    ], wood_pal)
    icon("pickaxe", [
        "................",
        "....ddddddd.....",
        "...dSSSSSSSd....",
        "..dSsdddddsSd...",
        "..dsd..Hd.dsd...",
        "..dd..Hhd..dd...",
        "......Hhd.......",
        ".....Hhd........",
        ".....Hhd........",
        "....Hhd.........",
        "....Hhd.........",
        "...Hhd..........",
        "...Hhd..........",
        "..Hhd...........",
        "..dd............",
        "................",
    ], wood_pal)


def campfire():
    rnd = random.Random(31)
    for name, flame in (("campfire", True),):
        im = grass_bg(rnd)
        # ring of stones
        for x, y in [(3, 11), (4, 12), (6, 13), (8, 13), (10, 13), (12, 12), (13, 11), (3, 9), (13, 9)]:
            im.putpixel((x, y), (130, 130, 136))
            im.putpixel((x, y - 1), (160, 160, 166))
        # logs
        for i in range(4, 13):
            im.putpixel((i, 11), (110, 72, 40))
            im.putpixel((i, 10), (88, 56, 30) if i % 2 else (130, 86, 46))
        # flames
        shape = [
            "......y.........",
            ".....yy.y.......",
            "....yoy.yy......",
            "....yooyoy......",
            "...yorrooy.y....",
            "...yorrrooyy....",
            "..yoorrrroooy...",
            "..yorrrrrroy....",
            "...yorrrrroy....",
        ]
        cols = {"y": (255, 220, 60), "o": (255, 150, 30), "r": (230, 60, 20)}
        for dy, line in enumerate(shape):
            for x, ch in enumerate(line):
                if ch in cols:
                    im.putpixel((x + 1, dy + 1), cols[ch])
        save(im, name)


def wall():
    im = Image.new("RGB", (16, 16))
    for y in range(16):
        for x in range(16):
            row = y // 4
            shift = 0 if row % 2 else 6
            c = (156, 112, 64) if (x + y * 3) % 7 else (140, 98, 54)
            if y % 4 == 3 or (x + shift) % 12 == 0:
                c = (92, 60, 32)
            if y % 4 == 0:
                c = (184, 140, 88)
            im.putpixel((x, y), c)
    save(im, "wall")


def zombie():
    icon("zombie", [
        "................",
        "...gggggggggg...",
        "..gGGGgggGGGgg..",
        "..gggggggggggg..",
        "..gddddggddddg..",
        "..gdRRdggdRRdg..",
        "..gddddggddddg..",
        "..ggggg..ggggg..",
        "..ggggggggggggg.",
        "..gg.mmmmmm.gg..",
        "..ggmMmMmMmmgg..",
        "..gggggggggggg..",
        "...cccccccccc...",
        "..cCccCccCccCc..",
        "..cccccccccccc..",
        "................",
    ], {"g": (88, 150, 80, 255), "G": (60, 110, 56, 255), "d": (20, 30, 20, 255), "R": (220, 40, 40, 255),
        "m": (60, 20, 20, 255), "M": (230, 230, 210, 255), "c": (50, 90, 160, 255), "C": (36, 64, 120, 255)})
    icon("sword", [
        "................",
        ".............dd.",
        "............dSSd",
        "...........dSsd.",
        "..........dSsd..",
        ".........dSsd...",
        "........dSsd....",
        ".......dSsd.....",
        "...dd.dSsd......",
        "...dHdSsd.......",
        "....dHsd........",
        "....dhHd........",
        "...dhddHd.......",
        "..dhd..dd.......",
        "..dd............",
        "................",
    ], {"h": (110, 72, 40, 255), "H": (150, 104, 60, 255), "s": (150, 150, 158, 255),
        "S": (210, 210, 220, 255), "d": (60, 60, 70, 255)})


items()
zombie()
campfire()
wall()
