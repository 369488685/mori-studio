"""Original pocket-sized stage cast. Rebuild with python -m artwork.friends."""

import sys
from math import cos, pi, sin

from artwork.scene import ball, camera, export, ink, line, place, rings, white

# coat, paws, inside of ear
colors = {
    "bunny": ("FFFAF4", "FFFBF4", "FF9AB0"),
    "bear": ("CB7447", "F4BE82", "7F4029"),
    "panda": ("FFF7DF", "34324A", "353049"),
    "kitten": ("FFAB45", "FFF4DC", "FF8F94"),
    "puppy": ("FFDD93", "FFF0CF", "A7542F"),
    "fox": ("F16527", "473039", "654047"),
    "chick": ("FFCC39", "FF8B32", "FFC330"),
    "penguin": ("314976", "FFA531", "314976"),
    "frog": ("84D643", "6BBD46", "82D340"),
    "dino": ("41C5A8", "A2EDD1", "FFC544"),
}


def friend(kind):
    coat, paw, inner = colors[kind]
    bird = kind in ("chick", "penguin")
    place(0, 0, 0, -0.16)
    if kind == "fox":
        ball(0.58, 0.19, 0.48, 0.23, 0.21, 0.43, coat, (0, 0.66, 0))
        ball(0.77, 0.17, 0.73, 0.18, 0.19, 0.22, white, (0, 0.66, 0))
    if kind == "kitten":
        line([(0.25, 0, 0.31), (0.65, 0.03, 0.24), (0.8, 0.01, 0.58)], 0.09, coat)
        ball(0.8, 0.01, 0.58, 0.092, 0.092, 0.14, white)
    if kind == "dino":
        ball(0.43, 0.18, 0.38, 0.54, 0.24, 0.16, coat, (0, -0.3, 0))
        for x, z in [(0.65, 0.59), (0.84, 0.65), (0, 1.66), (0.28, 1.62), (-0.28, 1.62)]:
            ball(x, 0.12, z, 0.125, 0.12, 0.175, inner, (0, x * 0.65, 0))
    ball(0, 0, 0.51, 0.442, 0.38, 0.467, coat)
    ball(0, -0.223, 0.44, 0.323, 0.198, 0.333, white)
    ball(0, 0, 1.151, 0.675, 0.557, 0.567, coat)
    for s in (-1, 1):
        ball(s * 0.218, -0.129, 0.13, 0.19, 0.238, 0.122, paw)
        ball(
            0.409 * s,
            -0.115,
            0.489,
            0.138,
            0.137,
            0.24,
            paw if kind == "panda" else coat,
            (0.31, s * 0.43, 0),
        )
        if kind == "bunny":
            ball(0.311 * s, 0, 1.855, 0.184, 0.159, 0.511, coat, (0, s * 0.255, 0))
            ball(0.325 * s, -0.085, 1.904, 0.117, 0.099, 0.362, inner, (0, s * 0.255, 0))
        elif kind in ("bear", "panda"):
            ball(0.468 * s, 0, 1.565, 0.24, 0.161, 0.237, inner if kind == "panda" else coat)
            ball(0.468 * s, -0.093, 1.579, 0.156, 0.08, 0.143, inner)
        elif kind in ("kitten", "fox"):
            for y, f, c in [(0, 1, coat), (-0.14, 0.66, inner)]:
                rings(
                    [
                        (-0.225 * f, 0.276 * f, 0.217 * f),
                        (0.19 * f, 0.084 * f, 0.075 * f),
                        (0.239 * f, 0.025 * f, 0.021 * f),
                    ],
                    c,
                    (0.423 * s, y, 1.589),
                    32,
                    0.026,
                    (0, 0.34 * s, 0),
                )
        elif kind == "puppy":
            ball(s * 0.617, -0.057, 1.244, 0.216, 0.23, 0.426, inner, (0.239, -s * 0.32, 0))
        elif kind == "frog":
            ball(s * 0.379, -0.113, 1.536, 0.258, 0.232, 0.263, coat)
            ball(s * 0.379, -0.234, 1.549, 0.204, 0.174, 0.2, white)
        elif kind == "chick":
            ball(s * 0.082, 0.022, 1.702, 0.088, 0.066, 0.173, inner, (0, s * 0.65, 0))
        if kind in ("fox", "penguin"):
            ball(s * 0.24, -0.338, 1.075, 0.35, 0.232, 0.336, white, (0, s * 0.4, 0))
        if kind in ("bear", "panda", "puppy", "fox", "kitten"):
            ball(s * 0.077, -0.474, 1.077, 0.165, 0.15, 0.145, white)
        if kind == "panda":
            ball(s * 0.263, -0.449, 1.219, 0.163, 0.094, 0.199, inner, (0, -s * 0.68, s * 0.45))
        x, y, z = (0.375, -0.395, 1.568) if kind == "frog" else (0.243, -0.51, 1.231)
        if kind in ("panda", "fox", "penguin"):
            y -= 0.058
        ball(s * x, y, z, 0.058, 0.056, 0.085, ink)
        ball(s * x - 0.014, y - 0.046, z + 0.036, 0.02, 0.019, 0.021, white)
        ball(
            s * 0.39,
            -0.51 if kind in ("fox", "penguin") else -0.446,
            1.096,
            0.098,
            0.04,
            0.057,
            "FF8F91",
            (0, 0, s * 0.62),
        )
    if bird:
        ball(0, -0.527, 1.106, 0.127, 0.142, 0.075, "FF8F17")
    elif kind in ("frog", "dino"):
        line([(-0.186, -0.531, 1.21), (0, -0.56, 1.143), (0.186, -0.531, 1.21)], 0.018, ink)
    else:
        y = -0.552 if kind == "bunny" else -0.618
        ball(0, y, 1.124, 0.063, 0.051, 0.042, "DF6A79" if kind == "bunny" else ink)
        line(
            [
                (-0.083, y, 1.064),
                (-0.045, y - 0.002, 1.038),
                (0, y, 1.066),
                (0.045, y - 0.002, 1.038),
                (0.083, y, 1.064),
            ],
            0.012,
            ink,
        )
    if kind == "bunny":
        for k in range(5):
            t = k * pi * 0.4
            ball(0.396 + 0.113 * sin(t), -0.29, 1.605 + 0.113 * cos(t), 0.081, 0.068, 0.088, "FF6595")
        ball(0.396, -0.35, 1.605, 0.097, 0.081, 0.097, "FFD02A")
    else:
        scarf = "27B9B2" if kind in ("kitten", "fox", "bear") else "FF575D"
        ball(0, 0, 0.718, 0.445, 0.417, 0.123, scarf)
        ball(0.173, -0.391, 0.641, 0.096, 0.086, 0.098, "FFC328")
    height = 2.54 if kind == "bunny" else 2.08
    camera(height, (0, 0, height * 0.465), 0.19)
    export(kind, 420, 420)


if __name__ == "__main__":
    for animal in colors:
        if not set(sys.argv).intersection(colors) or animal in sys.argv:
            friend(animal)
