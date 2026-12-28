"""Turns the blue of this planner into another colour. Gold stays, because gold means earned. Run it once, on a fresh copy:

    python3 recolour.py green
    python3 recolour.py "#c0392b"
    python3 recolour.py 280

A name from the list below, a colour as #rrggbb, or a hue from 0 to 360 on the usual colour wheel (0 red, 120 green, 240 blue).
Every blue keeps its lightness and only changes its hue. The logos of Gmail and Instagram are left alone.
"""
import colorsys
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
NAMES = {"red": "#e5342c", "pink": "#ec4899", "magenta": "#c026d3", "purple": "#9333ea", "violet": "#7c4dff", "indigo": "#4f46e5",
         "cyan": "#06b6d4", "teal": "#14b8a6", "mint": "#34d399", "green": "#22a34a", "lime": "#84cc16"}
FILES = ("index.html", "app.js", "data.js", "tower.js")
MARK = "/* recoloured: "
# The three shaders paint in red and swap to blue at the very end. The turn is added right after that swap.
SHADERS = {
    "glass.js": ["vec3 cool=vec3(col.b*1.1,col.g+.36*max(col.r-col.g,0.),min(col.r*1.22,1.));"],
    "liquid.js": ["vec3(q9.b,q9.g+.2*max(q9.r-q9.g,0.),q9.r)"],
    "figure.js": ["vec3 cool=vec3(gl_FragColor.b,gl_FragColor.g+.2*max(gl_FragColor.r-gl_FragColor.g,0.),gl_FragColor.r);"],
}
# Blues written straight into a shader, as numbers from 0 to 1.
PLAIN = {"glass.js": ["vec3(.45,.75,1.)"], "figure.js": ["vec3(.10,.42,1.)", "vec3(.62,.86,1.)", "vec3(.55,.82,1.)"],
         "tower.js": ["vec3(.05,.20,.75)", "vec3(.55,.80,1.)"]}


def linear(v):
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4


def curved(v):
    return 12.92 * v if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055


def to_lch(rgb):
    """Colour as the eye orders it: lightness, strength, hue (OKLCH)."""
    r, g, b = map(linear, rgb)
    l = (.4122214708 * r + .5363325363 * g + .0514459929 * b) ** (1 / 3)
    m = (.2119034982 * r + .6806995451 * g + .1073969566 * b) ** (1 / 3)
    s = (.0883024619 * r + .2817188376 * g + .6299787005 * b) ** (1 / 3)
    a, k = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s
    return .2104542553 * l + .7936177850 * m - .0040720468 * s, math.hypot(a, k), math.atan2(k, a)


def to_rgb(light, strength, hue):
    """Back again. A colour that no screen can show loses strength until one can."""
    for _ in range(60):
        a, k = strength * math.cos(hue), strength * math.sin(hue)
        l, m, s = ((light + p * a + q * k) ** 3 for p, q in ((.3963377774, .2158037573), (-.1055613458, -.0638541728), (-.0894841775, -1.2914855480)))
        rgb = (4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s)
        if all(-.0005 <= v <= 1.0005 for v in rgb):
            break
        strength *= .95
    return [curved(min(1, max(0, v))) for v in rgb]


BLUE = to_lch([0x2b / 255, 0x88 / 255, 1])[2]


def turned(rgb, hue):
    """One blue in the new hue. The small steps between lighter and deeper blues are kept, at half their size."""
    light, strength, was = to_lch(rgb)
    return to_rgb(light, strength, hue + .5 * (was - BLUE))


def is_blue(r, g, b):
    return max(r, g, b) - min(r, g, b) > 4 and 185 <= colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[0] * 360 <= 262


def in_text(text, hue):
    def new(r, g, b):
        return [round(255 * v) for v in turned((r / 255, g / 255, b / 255), hue)] if is_blue(r, g, b) else None

    def hexed(m):
        digits = m[2] if len(m[2]) == 6 else "".join(c * 2 for c in m[2])
        got = new(*(int(digits[i:i + 2], 16) for i in (0, 2, 4)))
        return m[1] + "".join(f"{v:02x}" for v in got) if got else m[0]

    def listed(m):
        got = new(*(int(m[i]) for i in (2, 3, 4)))
        return m[1] + ",".join(map(str, got)) if got else m[0]

    text = re.sub(r"((?<!&)#|0x)([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w-])", hexed, text)
    return re.sub(r"(rgba?\(\s*)(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", listed, text)


def solve(rows, wanted):
    """Three equations, three unknowns."""
    def size(m):
        return sum(m[0][i] * (m[1][(i + 1) % 3] * m[2][(i + 2) % 3] - m[1][(i + 2) % 3] * m[2][(i + 1) % 3]) for i in range(3))
    return [size([[wanted[r] if c == i else rows[r][c] for c in range(3)] for r in range(3)]) / size(rows) for i in range(3)]


def turn_in_shader(hue):
    """Three rows of numbers that send the blues of the shaders to the new hue as closely as they can, and leave grey alone."""
    blues = [(.02, .08, .30), (.04, .20, .60), (.10, .35, .90), (.17, .53, 1), (.35, .65, 1), (.60, .82, 1), (.85, .94, 1)]
    pairs = [(b, turned(b, hue), 1) for b in blues] + [((v, v, v), (v, v, v), 3) for v in (.3, .7, 1)]
    square = [[sum(w * x[i] * x[j] for x, _, w in pairs) for j in range(3)] for i in range(3)]
    return [solve(square, [sum(w * x[i] * y[c] for x, y, w in pairs) for i in range(3)]) for c in range(3)]


def in_shader(expression, rows):
    dots = ",".join(f"dot(K,vec3({','.join(f'{v:.4f}' for v in row)}))" for row in rows)
    return "max(vec3(" + dots.replace("K", expression) + "),0.)"


def target(word):
    word = word.strip().lower()
    if word in NAMES:
        word = NAMES[word]
    if re.fullmatch(r"#?[0-9a-f]{6}", word):
        rgb = [int(word.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    elif re.fullmatch(r"\d{1,3}(\.\d+)?", word) and float(word) <= 360:
        rgb = colorsys.hls_to_rgb(float(word) % 360 / 360, .5, .85)
    else:
        sys.exit(f"'{word}' is not a colour I know. Use one of: {', '.join(NAMES)}, a colour as #rrggbb, or a hue from 0 to 360.")
    if to_lch(rgb)[1] < .04:
        sys.exit("That is a grey. The planner needs a colour with a hue.")
    if 25 <= colorsys.rgb_to_hsv(*rgb)[0] * 360 <= 62:
        sys.exit("That is the gold of the planner, which shows what is earned. Choose a colour further away from orange and yellow.")
    return to_lch(rgb)[2]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    hue, page = target(sys.argv[1]), (HERE / "index.html").read_text(encoding="utf-8")
    if MARK in page:
        sys.exit("This copy has already been recoloured. Unzip a fresh copy, run this first, then put your data.js in it.")
    text = {n: (HERE / n).read_text(encoding="utf-8") for n in sorted({*FILES, *SHADERS, *PLAIN})}
    for name, places in [*SHADERS.items(), *PLAIN.items()]:
        for place in places:
            if text[name].count(place) != 1:
                sys.exit(f"Nothing was changed: {name} is not the file this script was written for.")
    rows = turn_in_shader(hue)
    for name in FILES:
        text[name] = in_text(text[name], hue)
    for name, places in PLAIN.items():
        for place in places:
            rgb = [float(v) for v in place[5:-1].split(",")]
            text[name] = text[name].replace(place, f"vec3({','.join(f'{v:.3f}' for v in turned(rgb, hue))})")
    for name, places in SHADERS.items():
        for place in places:
            if place.startswith("vec3 cool="):
                text[name] = text[name].replace(place, place + " cool=" + in_shader("cool", rows) + ";")
            else:
                text[name] = text[name].replace(place, in_shader(place, rows))
    text["index.html"] = text["index.html"].replace("Everything else is sapphire.", "Everything else has the one colour chosen for it.")
    text["index.html"] = text["index.html"].replace("<style>\n", f"<style>\n{MARK}{re.sub(r'[^#0-9a-z.]', '', sys.argv[1].lower())} */\n", 1)
    for name, new in text.items():
        (HERE / name).write_text(new, encoding="utf-8")
    print(f"Done: {', '.join(text)}.")


if __name__ == "__main__":
    main()
