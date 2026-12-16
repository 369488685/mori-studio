"""Original clay sets for the picture-book stage. Use bpy 4.5, Pillow and Python 3.11.
Run from the repository root with python -m artwork.story [forest ocean ...].
Sky, motion, foreground objects and hand-drawn layers are composed by the browser.
"""

import sys
from math import cos, pi, sin

from artwork.scene import (
    ball,
    box,
    camera,
    cream,
    export,
    finish,
    geo,
    ink,
    line,
    pick,
    place,
    pole,
    rand,
    rings,
    sc,
    uniform,
    white,
)

# The stage is 16 x 9.  The lead starts near (0, 0), in the clearing, with
# silhouettes on the sides framing the action and depth fading into the sky.
sc.cycles.samples = 14
sc.view_settings.exposure = -0.45
sc.cycles.max_bounces = 3
honey, scarlet, berry, blush, milk = "FFA715", "F64A36", "EE4882", "FFA6BD", "FFFBDE"
leaf, jade, lime, chocolate, sky, sea = "4DB948", "188967", "B3E747", "A25138", "5DDFFF", "16639B"


def ground(base, alt, speck, shore=8, grass=False):
    place()
    box(0, shore - 14, -0.51, 21, 28, 1, base, 0.31)
    for _ in range(36):
        x, y = uniform(-9, 9), uniform(-10, shore - 1)
        r = uniform(0.16, 1)
        ball(x, y, -0.027, r, r * 0.74, 0.04, alt)
    for i in range(105):
        x, y = uniform(-8.2, 8.2), uniform(-10, shore - 0.1)
        if abs(x) < 4.5 and -4 < y < 4 and i % 2:
            continue
        r = uniform(0.025, 0.135)
        ball(x, y, 0.002, r, r * 0.7, r * pick([0.13, 0.34, 0.25]), pick(speck))
    if grass:
        for _ in range(60):
            x, y = uniform(-8.8, 8.8), uniform(-11, shore)
            if abs(x) < 4.5 and -6 < y < 5:
                continue
            place(x, y, 0, uniform(-0.5, 0.5), uniform(0.5, 1.4))
            for s in [-1, 0, 1]:
                ball(0.08 * s, 0, 0.088, 0.055, 0.039, 0.17, pick(speck), (0, 0.55 * s, 0))
        place()


def ridge(colors, height=1):
    place()
    for i in range(12):
        x = -11 + i * 2
        ball(
            x, 14 + uniform(-2, 2), -0.65, uniform(2, 4), 3.8, height * uniform(1.6, 4.5), pick(colors)
        )
    for i in range(16):
        ball(-10 + i * 1.3, 9, -0.01, uniform(1, 2.7), 2.8, height * uniform(0.48, 1.85), pick(colors))


def spruce(x, y, s, palette, snow=False, z=0):
    place(x, y, z, uniform(-0.6, 0.6), s)
    pole(0, 0, 0.58, 0.118, 1.24, "9D563C")
    for i, c in enumerate(palette):
        r = 0.84 - i * 0.14
        a = 0.46 + i * 0.48
        rings(
            [
                (0, 0.87 * r, 0.87 * r),
                (0.08, r, r),
                (0.19, r, r),
                (0.99, 0.185, 0.185),
                (1.22, 0.075, 0.075),
                (1.26, 0.03, 0.03),
            ],
            c,
            (0, 0, a),
            n=36,
            ripple=0.054,
        )
        if snow:
            rings(
                [
                    (0.26, r * 0.89, r * 0.89),
                    (0.34, r * 0.93, r * 0.93),
                    (1.18, 0.127, 0.127),
                    (1.31, 0.047, 0.047),
                ],
                "F7FFFF",
                (0, 0, a + 0.065),
                ripple=0.087,
            )
    place()


def flower(x, y, s=1, c=milk):
    place(x, y, 0, uniform(-0.7, 0.7), s)
    pole(0, 0, 0.21, 0.024, 0.43, "26944D")
    ball(-0.074, 0, 0.145, 0.039, 0.041, 0.155, leaf, (0, -0.84, 0))
    for j in range(5):
        a = j * 2 * pi / 5
        ball(0.13 * cos(a), 0.072 * sin(a), 0.41 + 0.094 * sin(a), 0.116, 0.104, 0.116, c)
    ball(0, -0.093, 0.46, 0.104, 0.085, 0.1, honey)
    place()


def mushroom(x, y, s, c=scarlet, door=False):
    place(x, y, 0, 0.31 if x < 0 else -0.3, s)
    rings(
        [
            (0, 0.49, 0.47),
            (0.18, 0.5, 0.49),
            (0.42, 0.46, 0.46),
            (0.65, 0.376, 0.375),
            (0.95, 0.51, 0.5),
        ],
        "FFEAB9",
    )
    ball(0, 0, 0.886, 0.86, 0.86, 0.22, milk)
    rings(
        [
            (0, 0.79, 0.79),
            (0.035, 0.91, 0.91),
            (0.123, 0.95, 0.95),
            (0.31, 0.86, 0.86),
            (0.65, 0.62, 0.62),
            (0.8, 0.35, 0.35),
            (0.85, 0.17, 0.17),
            (0.87, 0.012, 0.012),
        ],
        c,
        (0, 0, 0.93),
        ripple=0.017,
    )
    for i in range(9):
        a = i * 2 * pi / 9
        rr = 0.83 if i % 2 else 0.61
        r = 0.12 if i % 2 else 0.163
        ball(sin(a) * rr, cos(a) * rr, 1.262 if i % 2 else 1.54, r, r, r, milk)
    ball(0.1, -0.13, 1.736, 0.21, 0.18, 0.111, milk)
    if door:
        for i, (r, col) in enumerate([(0.225, chocolate), (0.171, "239492")]):
            box(0, -0.457 - i * 0.047, 0.186, r * 2, 0.08, 0.384, col, 0.033)
            pole(0, -0.457 - i * 0.047, 0.353, r, 0.085, col, (pi / 2, 0, 0))
        ball(0.093, -0.569, 0.254, 0.034, 0.034, 0.034, honey)
        for v in [-1, 1]:
            pole(v * 0.35, -0.297, 0.546, 0.134, 0.125, chocolate, (pi / 2, 0, v * 0.55))
            pole(v * 0.35, -0.348, 0.546, 0.104, 0.126, "FFD451", (pi / 2, 0, v * 0.55))
        for j in range(2):
            box(
                0, -0.615 - j * 0.119, 0.064 - j * 0.054, 0.55 + 0.11 * j, 0.285, 0.084, "F8C98A", 0.027
            )
        pole(0.427, 0.1, 1.642, 0.097, 0.54, chocolate)
        pole(0.427, 0.1, 1.916, 0.138, 0.09, "F7B068")
    place()


def forest():
    ground("91D841", "A5E647", ["75CB37", "BFE95E", "51B338"], grass=True)
    ridge(["62C999", "93DC9D", "71C79D", "85D9B6"], 0.55)
    for i in range(19):
        spruce(uniform(-10, 10), uniform(8, 11), uniform(0.5, 1.6), ["1B9869", "2EBA7C", "4FC384"])
    for x, y, s in [
        (-7.6, 4, 2.47),
        (-3.29, 7.1, 1.85),
        (7.4, 5.8, 2.3),
        (4.3, 6.9, 1.63),
        (6.06, 3, 1.55),
        (-6.6, -1.1, 1.2),
    ]:
        spruce(x, y, s, ["138A5D", "2CA64F", "7BD333"])
    for _ in range(42):
        x, y = uniform(-8.2, 8.2), uniform(4.6, 8)
        c = pick(["32A853", "76BE29", "A3DC35"])
        ball(x, y, 0.31, 0.93, 0.95, uniform(0.36, 1.23), c)
    for i in range(29):
        t = i / 28
        x = -4.58 + 3.61 * t - 0.6 * sin(t * 8)
        y = 2.1 - 14 * t
        ball(x, y, -0.028, 1.2 + t * 0.61, 0.83, 0.041, "FADB89")
        if i % 2 == 0:
            ball(x + uniform(-0.6, 0.6), y, 0.01, 0.31, 0.199, 0.022, "FFECAF")
    mushroom(-4.85, 3.92, 2.55, "F44932", True)
    for x, y, s in [
        (4.56, 3, 1.45),
        (5.65, 2, 0.92),
        (-6.76, -4.2, 1.02),
        (-5.64, -4.81, 0.68),
        (6, -6, 0.66),
        (7.33, -7, 1.28),
    ]:
        mushroom(x, y, s, pick([scarlet, "FF8426"]))
    for j in range(52):
        x, y = uniform(-8, 8), uniform(-10, 6)
        if abs(x) < 4.9 and -7 < y < 4:
            continue
        flower(x, y, uniform(0.45, 1.28), pick([milk, "FF7192", "FFCE28"]))
    # suspended acorn lanterns
    points = [(-3.41, 6.9, 3.53), (-0.3, 6.7, 2.51), (4.23, 6.81, 3.86)]
    line(points, 0.033, "6D5431")
    for i in range(1, 10):
        x = -3.51 + i * 0.76
        z = 2.48 + 0.078 * (x + 0.1) ** 2
        pole(x, 6.71, z - 0.096, 0.025, 0.24, "875B32")
        ball(x, 6.71, z - 0.282, 0.131, 0.131, 0.168, pick(["FFE431", "FF8715", "FFD549"]))


def coral(x, y, s, c):
    place(x, y, 0, uniform(-0.6, 0.6), s)
    for j in (-1, 1):
        q = j * 0.133
        ends = [
            (0, 0, 0.26),
            (0.31 * j, 0, 0.35 + q),
            (0.49 * j, 0, 0.56 + q),
            (0.46 * j, 0, 0.918 + q),
        ]
        line(ends, 0.108, c)
        ball(*ends[-1], 0.107, 0.107, 0.107, c)
        ends = [(j * 0.45, 0, 0.56 + q), (j * 0.72, -0.09, 0.65 + q), (j * 0.79, -0.09, 0.91 + q)]
        line(ends, 0.075, c)
        ball(*ends[-1], 0.077, 0.077, 0.077, c)
    line([(0, 0, 0), (0.046, -0.017, 0.75), (0, 0, 1.44)], 0.127, c)
    ball(0, 0, 1.44, 0.128, 0.128, 0.128, c)
    place()


def shell(x=0, y=0, s=1, a=0, z=0):
    place(x, y, z, a, s)
    for i in range(-3, 4):
        t = i * 0.29
        ball(
            0.45 * sin(t),
            0,
            0.16 + 0.39 * cos(t),
            0.169,
            0.171,
            0.463,
            "FFA6AF" if i % 2 else "FFBFC1",
            (0, t, 0),
        )
        ball(0.44 * sin(t), -0.31 * cos(t), 0.084, 0.159, 0.429, 0.093, "FF9DAC", (1.48, t, 0))
    ball(0.007, -0.28, 0.35, 0.26, 0.26, 0.26, "FFF6E3")
    place()


def arch(x, y, s, c="58B5D7"):
    place(x, y, 0, -0.31, s)
    for d in [-1, 1]:
        for i in range(4):
            box(d * 0.79, 0, 0.27 + i * 0.54, 0.43, 0.57, 0.532, c, 0.058, (0, 0, uniform(-0.09, 0.09)))
    for j in range(9):
        a = j * pi / 8
        box(0.79 * cos(a), 0, 2.36 + 0.79 * sin(a), 0.46, 0.58, 0.34, c, 0.055, (0, -a, 0))
    place()


def ocean():
    ground("F6C678", "FFDC94", ["FFE4A6", "DCA458", "FCDEAB"])
    ridge(["347CAC", "218DB7", "3A98BB", "2D92C8"], 0.51)
    for x, y, s in [(-7, 7, 1.25), (-3.6, 8, 1.64), (-0.6, 9, 1), (3.5, 8, 0.93), (6, 7, 1.35)]:
        arch(x, y, s, "408FBB" if x < 0 else "57B0C2")
    for _ in range(43):
        x, y = uniform(-8, 8), uniform(4.6, 8)
        r = uniform(0.35, 1.16)
        ball(x, y, 0.12, r, 1.1, r, pick(["38BBAE", "4AA4BB", "5496C6", "54CABC"]))
    for x, y in [(-7, 2.5), (-5, 4.2), (5, 3.7), (7, 1.6), (-7, -6.3), (7, -4)]:
        for j in range(4):
            place(
                x + uniform(-0.6, 0.6),
                y + uniform(-0.3, 0.3),
                0,
                uniform(-0.5, 0.5),
                uniform(0.72, 1.5),
            )
            for d in [-1, 1]:
                ball(
                    0.22 * d,
                    0,
                    0.8,
                    0.184,
                    0.117,
                    0.981,
                    pick(["108E84", "27D19C", "5DE39D"]),
                    (0, 0.38 * d, 0),
                )
    place()
    for x, y, s in [
        (-6.47, 2, 2.4),
        (-3.38, 3.7, 0.76),
        (4.19, 4, 1.84),
        (6.76, 1.52, 2.13),
        (-6.61, -5.56, 1.11),
        (7.71, -7, 1.87),
    ]:
        coral(x, y, s, pick(["FF6C51", "FF7257", "F690CC", "FF953A"]))
    for i in range(27):
        x, y = uniform(-8, 8), uniform(-10, 4)
        if abs(x) < 4.4 and y > -8:
            continue
        r = uniform(0.16, 0.64)
        ball(
            x, y, -0.02, r, r * 0.77, r * 0.76, pick(["C386DE", "67C0BA", "5BB5DE", "987ADF", "4E93B2"])
        )
    shell(-4.9, 1.34, 1.81, 0.21)
    shell(4.35, -3.2, 1.28, -0.44)
    for x, y in [(-7.3, 1), (5.7, 2), (-5.5, -6.66), (6, -7.4)]:
        for i in range(6):
            r = uniform(0.13, 0.28)
            h = uniform(0.47, 1.28)
            xp = x + uniform(-0.6, 0.6)
            yp = y + uniform(-0.42, 0.42)
            rings(
                [
                    (0, r * 0.9, r * 0.9),
                    (0.8 * h, r * 0.8, r * 0.8),
                    (h, r * 1.11, r * 1.11),
                    (h + 0.04, r * 0.73, r * 0.73),
                    (0.75 * h, r * 0.58, r * 0.58),
                ],
                "B464EF",
                (xp, yp, 0.028),
                24,
            )


def rocket(x=0, y=0, s=1):
    place(x, y, 0, -0.26, s)
    rings([(0.12, 0.29, 0.29), (0.28, 0.19, 0.19), (0.44, 0.19, 0.19)], "575485")
    rings(
        [
            (0.36, 0.29, 0.29),
            (0.47, 0.396, 0.396),
            (0.83, 0.452, 0.452),
            (1.27, 0.395, 0.395),
            (1.52, 0.31, 0.31),
        ],
        white,
    )
    rings(
        [(1.49, 0.322, 0.322), (1.64, 0.267, 0.267), (1.89, 0.044, 0.044), (1.90, 0.009, 0.009)],
        "EF4D37",
    )
    for i in range(3):
        a = i * pi * 2 / 3 + 0.58
        ball(0.4 * cos(a), 0.4 * sin(a), 0.364, 0.133, 0.153, 0.397, scarlet, (0, 0.41 * -cos(a), 0))
    for y1, r, c in [(-0.402, 0.216, "F9A52D"), (-0.451, 0.16, "2A507E"), (-0.469, 0.136, "569FEB")]:
        pole(0, y1, 1.08, r, 0.073, c, (pi / 2, 0, 0))
    ball(-0.053, -0.513, 1.138, 0.036, 0.028, 0.036, white)
    place()


def planet(x=0, y=0, z=0, s=1):
    place(x, y, z, -0.14, s)
    ball(0, 0, 0, 0.746, 0.746, 0.746, "FF9875")
    for z1, r, c in [(0.29, 0.707, "FFC46D"), (0.11, 0.757, "FFAA56"), (-0.18, 0.737, "FFB369")]:
        pole(0, 0, z1, r, 0.089, c, (0, -0.22, 0))
    for i, c in enumerate(["FFD479", "F7A336", "FFD89C"]):
        r = 0.99 + i * 0.151
        rings(
            [
                (-0.035, r, r),
                (-0.025, r + 0.12, r + 0.12),
                (0.025, r + 0.12, r + 0.12),
                (0.035, r, r),
                (-0.035, r, r),
            ],
            c,
            n=80,
            rot=(0.26, -0.251, 0),
        )
    place()


def space():
    ground("AB98EB", "B9AEFB", ["CDD0FF", "9D8ED7", "8D75C7"])
    ridge(["6A5DD1", "7D6FCF", "5A52B3"], 0.32)
    for x, y, r in [
        (-6, 3, 1.54),
        (7.56, -3, 1.24),
        (-2.9, -6.6, 1.35),
        (3.63, 4.65, 0.85),
        (0.85, 6.55, 1.1),
        (-5.81, -1, 0.71),
        (4.89, -7.83, 0.68),
    ]:
        place(x, y, 0, 0, r)
        rings([(0, 1.24, 1.24), (0.13, 1.04, 1.04), (0.17, 0.93, 0.93), (0.05, 0.81, 0.81)], "C6B6FF")
        pole(0, 0, 0.04, 0.817, 0.013, "8273C5")
    place()
    for i in range(46):
        x, y = uniform(-8, 8), uniform(-7, 7)
        if abs(x) < 4.9 and y < 4.5:
            continue
        r = uniform(0.14, 0.62)
        box(
            x,
            y,
            r * 0.31,
            r * 1.8,
            r * 1.48,
            r,
            pick(["8E7CD8", "675AB4", "ADA3EC"]),
            r * 0.27,
            (0.2, 0.3, uniform(-0.4, 0.4)),
        )
    rocket(5.22, 2.45, 2.61)
    for x, y, s in [(-5.43, 2.26, 1.92), (-3.28, 3.56, 1.25), (-6.91, 4, 1.38)]:
        place(x, y, 0, 0.2, s)
        ball(0, 0, 0.17, 0.98, 0.98, 0.91, "99DCFF")
        pole(0, 0, 0.19, 1.01, 0.32, "E0DDFB")
        for v in [-1, 1]:
            line([(v * 0.68, -0.68, 0.31), (v * 0.5, -0.5, 0.825), (0, 0, 1.077)], 0.026, "E2F9FF")
        box(0, -0.93, 0.28, 0.42, 0.24, 0.59, white, 0.091)
        box(0, -1.021, 0.223, 0.318, 0.21, 0.48, "4748A5", 0.072)
        pole(0.24, 0, 1.375, 0.021, 0.77, "535192")
        ball(0.24, 0, 1.766, 0.093, 0.093, 0.093, scarlet)
    place()
    planet(-2.63, 8.42, 2.67, 1.41)
    for x, y in [(-6.4, -6), (6.3, -7), (-7, 1), (3.71, 2.13)]:
        for i in range(6):
            place(
                x + uniform(-0.4, 0.4),
                y + uniform(-0.35, 0.35),
                0,
                uniform(-0.6, 0.6),
                uniform(0.55, 1.48),
            )
            rings(
                [(0, 0.23, 0.23), (1.11, 0.19, 0.19), (1.45, 0.019, 0.019)],
                pick(["D75AF3", "6AEEFF", "A359E9"]),
                (0, 0, 0),
                6,
                0.036,
                (0, uniform(-0.36, 0.36), 0),
            )
    place()


def render(name):
    rand.seed(125 + sum(map(ord, name)))
    globals()[name]()
    camera(16, (0, 0, 2.08), 0.227)
    export("set-" + name, 1536, 864)


def tower(x, y, z, s, base, roof):
    place(x, y, z, 0.093, s)
    pole(0, 0, 0.85, 0.43, 1.7, base)
    pole(0, 0, 1.61, 0.51, 0.198, roof)
    for k in range(8):
        a = k * pi / 4
        box(0.44 * cos(a), 0.44 * sin(a), 1.76, 0.18, 0.159, 0.29, base, 0.036, (0, 0, a))
    rings(
        [(1.78, 0.572, 0.572), (1.86, 0.558, 0.558), (2.62, 0.081, 0.081), (2.72, 0.031, 0.031)], roof
    )
    ball(0, 0, 2.72, 0.099, 0.099, 0.099, honey)
    pole(0, 0, 2.914, 0.017, 0.466, "A14142")
    for r, c in [(0.176, "F7A557"), (0.128, "28799D")]:
        f = -0.389 if r > 0.13 else -0.425
        box(0, f, 1.02, r * 2, 0.1, 0.43, c, 0.047)
        pole(0, f, 1.218, r, 0.097, c, (pi / 2, 0, 0))
    box(0.208, 0, 3, 0.44, 0.045, 0.22, roof, 0.02, (0, -0.08, 0))
    place()


def sweets(x, y, s, c):
    place(x, y, 0, uniform(-0.38, 0.38), s)
    pole(0, 0, 0.881, 0.065, 1.76, white)
    pole(0, 0, 1.77, 0.594, 0.2, c, (pi / 2, 0, 0))
    pts = []
    for k in range(86):
        a = k / 85 * 5 * pi
        r = 0.023 + 0.49 * k / 85
        pts.append((r * cos(a), -0.087, 1.77 + r * sin(a)))
    line(pts, 0.06, white)
    ball(*pts[-1], 0.06, 0.06, 0.06, white)
    place()


def candy():
    ground("FF9CA3", "FFB7B5", ["FFDF95", "FFF4C5", "FF7A9E", "F38677"])
    ridge(["FFA1CF", "FECD95", "AE91F2", "94DBEC"], 0.58)
    for k in range(23):
        x = -8 + k * 0.746
        c = pick(["FFC253", "FE80AC", "FFA292", "61E1D4"])
        ball(x, 6.5, 0.23, 0.81, 1.15, uniform(0.7, 1.96), c)
    for x, y, s, c in [
        (-6.4, 3.4, 1.95, scarlet),
        (-3.72, 4, 1.09, "EC7EE0"),
        (-4.91, 2.2, 1.4, "66D2DD"),
        (6.93, 1.22, 1.06, berry),
        (-7.54, -4.59, 1.26, honey),
    ]:
        sweets(x, y, s, c)
    tower(4.72, 5.19, 0, 1.65, milk, berry)
    place(4.61, 4, 0)
    box(0, 0, 1.02, 2.94, 1.27, 2.1, "FFC765", 0.119)
    for i in range(8):
        box(i * 0.37 - 1.291, -0.4, 2.08, 0.23, 0.47, 0.39, cream, 0.056)
    for r, y, c in [(0.58, -0.63, "D36078"), (0.47, -0.7, "7F54B9")]:
        box(0, y, 0.474, r * 2, 0.161, 0.948, c, 0.03)
        pole(0, y, 0.91, r, 0.159, c, (pi / 2, 0, 0))
    tower(3.18, 3.53, 0, 1.29, white, "57C5E1")
    tower(6.054, 3.53, 0, 1.29, white, "57C5E1")
    for i in range(55):
        x, y = uniform(-8, 8), uniform(-9, 3)
        if abs(x) < 5.06 and y > -7:
            continue
        r = uniform(0.12, 0.59)
        ball(x, y, 0.11, r, r * 0.9, r, pick([honey, berry, white, "5CCDC5", "8C73E3"]))
    for i in range(74):
        x = uniform(-8, 8)
        ball(
            x,
            uniform(-8, 5),
            0.054,
            0.114,
            0.052,
            0.051,
            pick([berry, sky, milk, honey]),
            (0, 0, uniform(0, 3)),
        )
    for s, x, y in [(1, -6.38, -6.43), (-1, 6.34, -6.82)]:
        place(x, y, 0, 0.21 * s, 0.94)
        for i in range(3):
            z = 0.199 + i * 0.367
            pole(0, 0, z, 0.68, 0.392, pick(["FF7B96", "AA61DF", "55E4DD"]))
            pole(0, 0, z, 0.696, 0.082, white)
    place()


def snowperson(x=0, y=0, s=1):
    place(x, y, 0, 0.16, s)
    ball(0, 0, 0.47, 0.56, 0.56, 0.54, "F5FFFF")
    ball(0, 0, 1.15, 0.451, 0.451, 0.435, "F3FCFF")
    for d in [-1, 1]:
        ball(d * 0.181, -0.401, 1.225, 0.033, 0.04, 0.049, ink)
        ball(d * 0.245, -0.369, 1.13, 0.062, 0.033, 0.042, blush)
        line([(d * 0.482, 0, 0.664), (d * 0.71, 0, 0.778), (d * 0.83, 0, 0.96)], 0.038, chocolate)
        line([(d * 0.74, 0, 0.826), (d * 0.89, 0, 0.835)], 0.026, chocolate)
    rings([(0, 0.062, 0.062), (0.227, 0.014, 0.014)], "FF7600", (0, -0.433, 1.15), rot=(pi / 2, 0, 0))
    pole(0, 0, 1.485, 0.398, 0.13, scarlet)
    ball(0, 0, 1.535, 0.323, 0.323, 0.264, scarlet)
    ball(0.023, 0, 1.814, 0.115, 0.115, 0.115, white)
    pole(0, 0, 0.903, 0.397, 0.151, "009C9C")
    box(0.236, -0.413, 0.765, 0.156, 0.106, 0.43, "009C9C", 0.037, (0.44, -0.3, 0))
    for z in [0.356, 0.554, 0.744]:
        ball(0, -0.546 + (max(z - 0.532, 0) * 0.274), z, 0.051, 0.051, 0.054, ink)
    place()


def snow():
    ground("CCEEFF", "E6F5FF", ["A6D6F7", "E9FAFF", "FAFCFF"])
    ridge(["839FE6", "509FC6", "98B9EA"], 0.45)
    for i in range(9):
        x = -9 + i * 2.4
        s = uniform(2.1, 3.56)
        rings(
            [(0, 3, 3), (s, 0.12, 0.12), (s + 0.03, 0.021, 0.021)],
            "88C1F1",
            (x, 10.6, 0),
            n=8,
            bev=0.106,
        )
        rings(
            [(s * 0.656, 1.167, 1.167), (s, 0.18, 0.18), (s + 0.118, 0.021, 0.021)],
            "F4FFFF",
            (x, 10.6, 0),
            n=8,
            bev=0.121,
        )
    for i in range(20):
        spruce(uniform(-9, 9), uniform(5, 9), uniform(0.48, 1.4), ["388292", "277A8B", "72AEBC"], True)
    for x, y, s in [
        (-7.12, 4, 2.12),
        (-4.23, 4, 1.24),
        (6.84, 4, 2.08),
        (4.32, 2.7, 1.52),
        (-7.91, -4, 1.55),
        (7.39, -6, 0.96),
    ]:
        spruce(x, y, s, ["194765", "098084", "10918E"], True)
    ball(-4.37, 1.92, 0, 1.76, 1.76, 1.72, "F5FEFF")
    for j in range(3):
        r = (1.76**2 - (0.45 * (j + 1)) ** 2) ** 0.5
        pole(-4.37, 1.92, 0.45 * (j + 1), r + 0.011, 0.042, "C5E1EE")
    place(-4.34, 0.42, 0, 0.29)
    for i in range(8):
        a = i / 7 * pi
        box(0.64 * cos(a), 0, 0.566 + 0.64 * sin(a), 0.344, 1.29, 0.31, "F5FEFF", 0.044, (0, -a, 0))
    for d in [-1, 1]:
        box(d * 0.64, 0, 0.23, 0.34, 1.29, 0.59, "F5FEFF", 0.054)
    pole(0, 0, 0.56, 0.5, 1.13, "4F6FA3", (pi / 2, 0, 0))
    box(0, 0, 0.28, 1, 1.13, 0.56, "4F6FA3")
    place()
    snowperson(5.4, 0.21, 1.61)
    for _ in range(56):
        x, y = uniform(-8, 8), uniform(-11, 6)
        if abs(x) < 5.34 and -8 < y < 4:
            continue
        r = uniform(0.13, 0.88)
        ball(x, y, 0.01, r * 1.3, r, r, white)


def shore():
    place()
    box(0, 7, -0.37, 24, 21, 0.58, "3CCFDB", 0.103)
    for i in range(53):
        r = uniform(0.1, 0.81)
        ball(
            uniform(-9, 9),
            uniform(2, 16),
            -0.081,
            r,
            r * 0.13,
            0.016,
            pick(["6CF6F7", "D2FFFF", "16BDDD"]),
        )
    for i in range(64):
        x = -9 + i * 0.31
        y = 2.1 + sin(x * 0.56) * 0.637
        ball(x, y - 0.1, 0.009, 1.46, 0.753, 0.077, white)
        ball(x, y - 1.08, -0.07, 1.41, 1.45, 0.19, "FFE58B")
    box(0, -7.98, -0.32, 19, 19.76, 0.685, "FFE08B", 0.12)
    for i in range(95):
        x, y = uniform(-8.1, 8.1), uniform(-12, 1.5)
        r = uniform(0.04, 0.4)
        ball(x, y, 0.022, r, r * 0.692, 0.037, pick(["EFC371", "FFF6B6", "FCC576"]))
    for x, y, s in [(-5.49, 7.5, 2.52), (6.18, 11.11, 2.03), (0.5, 15, 1.52)]:
        place(x, y, 0, uniform(-0.34, 0.34), s)
        ball(0, 0, -0.049, 1.38, 1.22, 0.38, "45BC8A")
        for j in range(4):
            ball(
                uniform(-0.86, 0.86),
                uniform(-0.48, 0.48),
                0.345,
                0.39,
                0.56,
                uniform(0.36, 0.84),
                "1E997A",
            )
    place(-5.22, 6.53, 0.511, 0.37, 1.19)
    for i in range(5):
        r = 0.615 - i * 0.062
        rings(
            [(0, r, r), (0.51, r - 0.061, r - 0.061)], white if not i % 2 else scarlet, (0, 0, 0.51 * i)
        )
    pole(0, 0, 2.56, 0.53, 0.113, "287097")
    pole(0, 0, 2.83, 0.348, 0.48, "FFCE39")
    for j in range(5):
        a = j * pi * 2 / 5
        pole(0.34 * sin(a), 0.34 * cos(a), 2.82, 0.031, 0.497, "823C37")
    rings([(0, 0.53, 0.53), (0.09, 0.53, 0.53), (0.38, 0.094, 0.094)], scarlet, (0, 0, 3.06))
    pole(0, 0, 3.54, 0.032, 0.315, chocolate)
    for i in [1, 3]:
        pole(0, -0.584 + 0.062 * i, 0.25 + 0.51 * i, 0.112, 0.087, "224A6C", (pi / 2, 0, 0))
    place()
    for x, y, s in [(6.5, 0.26, 1.75), (5.1, 1.29, 1.03), (-7.7, -2.21, 1.15)]:
        place(x, y, 0, -0.41, s)
        line([(0, 0, 0), (-0.196, 0, 1.12), (0, 0, 2.07)], 0.136, "B37335")
        for i in range(9):
            a = i * 2 * pi / 9
            ball(
                0.55 * cos(a),
                0.55 * sin(a),
                2.12 + (i % 2) * 0.23,
                0.855,
                0.267,
                0.184,
                pick(["36AE67", "83D539", "0FB77F"]),
                (0, -0.16 if i % 2 else 0.38, a),
            )
        for i in range(3):
            ball(i * 0.17 - 0.2, -0.18, 1.87 + i * 0.082, 0.132, 0.166, 0.18, "A45C2B")
    for i in range(8):
        shell(
            pick([-1, 1]) * uniform(4.78, 7.95),
            uniform(-10, -1),
            uniform(0.4, 1.21),
            uniform(-0.52, 0.66),
        )
    place()
    for d in [-1, 1]:
        place(d * uniform(2, 3.1), uniform(8, 12), 0, d * 0.14, 0.92)
        ball(0, 0, 0.043, 0.747, 0.357, 0.324, scarlet)
        pole(0, 0, 0.257, 0.673, 0.099, white)
        pole(0, 0, 0.904, 0.038, 1.562, chocolate)
        vs = [
            (0.05, 0, 0.39),
            (0.738, 0, 0.39),
            (0.05, 0, 1.649),
            (-0.051, 0, 0.39),
            (-0.064, 0, 1.38),
            (-0.528, 0, 0.39),
        ]
        finish(geo("Sail", vs, [(0, 1, 2), (3, 4, 5)]), (0, 0, 0), (1, 1, 1), white)
    place()


def town():
    ground("DBB197", "E6BFA5", ["E7CAAD", "FFE1BA", "D39C75"])
    place()
    box(0, 2.86, 0.011, 18, 5.31, 0.105, "989CC2")
    for i in range(17):
        box(i - 8, 2.73, 0.091, 0.68, 0.176, 0.092, white, 0.015)
    for i in range(10):
        box(0.32, i * 0.45 + 0.51, 0.065, 2.17, 0.27, 0.05, white, 0.012)
    for j in range(2):
        for i in range(11):
            x, y = i * 1.87 - 9.42 + j * 0.93, 10 - j * 4
            h = uniform(2.16, 4.12) - j
            place(x, y, 0, 0.086)
            c = pick(["9C98E9", "FFAE84", "FFDA67", "7DE0DC", "85AEE9", "FF85AE"])
            box(0, 0, h / 2, 1.794, 1.685, h, c, 0.116)
            box(0, 0, h, 1.85, 1.755, 0.175, milk, 0.079)
            for w in [-0.51, 0, 0.51]:
                for k in range(1, int(h / 0.64)):
                    box(
                        w,
                        -0.837,
                        0.187 + k * 0.64,
                        0.34,
                        0.1,
                        0.422,
                        pick(["FFEB9A", "6272A2", "346E9D"]),
                        0.043,
                    )
            if j and i % 2:
                box(0, -0.954, 0.435, 0.452, 0.374, 0.917, "485387", 0.06)
            if j:
                for k in range(7):
                    box(
                        k * 0.24 - 0.728,
                        -1.001,
                        1.087,
                        0.241,
                        0.582,
                        0.227,
                        scarlet if k % 2 else milk,
                        0.081,
                        (0.28, 0, 0),
                    )
    place()
    for d in [-1, 1]:
        for i in range(3):
            place(d * 5.8 + uniform(-1.71, 1.86), uniform(-1.8, 0.12), 0, 0, uniform(0.71, 1.4))
            pole(0, 0, 0.941, 0.143, 1.873, chocolate)
            ball(0, 0, 1.98, 0.81, 0.625, 1.131, pick([leaf, "B6DB41", "F39636"]))
        place(d * 4.06, -0.068, 0)
        pole(0, 0, 1.124, 0.083, 2.324, "456699")
        pole(0, 0, 0.17, 0.196, 0.34, "456699")
        ball(0, 0, 2.34, 0.257, 0.257, 0.305, "FFFCCC")
        pole(0, 0, 2.625, 0.31, 0.07, "456699")
        place(d * 5.89, -5.015, 0.036, 0.49 * d)
        for i in [-1, 1]:
            box(i * 0.76, 0, 0.326, 0.124, 0.658, 0.65, "75629D", 0.038)
            box(i * 0.76, 0.27, 0.649, 0.124, 0.112, 1.11, "75629D", 0.038)
        for i in range(3):
            box(0, 0.18 * i - 0.22, 0.696, 1.97, 0.179, 0.141, "DB7F46", 0.046)
            box(0, 0.22, 0.806 + i * 0.176, 2, 0.141, 0.168, "EE9254", 0.038)
        place()
        for i in range(9):
            flower(
                d * uniform(5.57, 8.1),
                uniform(-8.65, -6.64),
                uniform(0.62, 1.7),
                pick([scarlet, berry, milk]),
            )


def desert():
    ground("FFA749", "FFBB57", ["FFD567", "EF983D", "FFE496"])
    ridge(["FD8641", "FB803B", "FF9748", "FFA645"], 0.49)
    for d in [-1, 1]:
        for i in range(4):
            x = uniform(2.46, 7.63) * d
            y = uniform(5.87, 8)
            s = uniform(0.59, 1.08)
            place(x, y, 0, uniform(-0.5, 0.5), s)
            for j in range(6):
                r = 1.42 - (j if j < 4 else 3) * 0.165 + (0.143 if j == 5 else 0)
                rings(
                    [(0, r, r), (0.741, r - 0.13, r - 0.13)],
                    ["C24D36", "DE5326", "F38743", "C83E20", "D9582C", "FFAA4C"][j],
                    (0, 0, j * 0.737),
                    n=9,
                    bev=0.066,
                )
        for x, y, s in [(5.569 * d, 1.99, 1.52), (7.335 * d, -4.85, 0.85), (3.256 * d, 4.92, 0.651)]:
            place(x, y, 0, 0.166 * d, s)
            for u in [-1, 1]:
                a = u * 0.17
                pts = [(0, 0, 0.55 + a), (0.62 * u, 0, 0.682 + a), (0.623 * u, 0, 1.17 + a)]
                line(pts, 0.156, "179261")
                ball(*pts[-1], 0.155, 0.155, 0.155, "179261")
            pole(0, 0, 0.926, 0.246, 1.858, "53B53B")
            ball(0, 0, 1.84, 0.246, 0.246, 0.215, "53B53B")
            for j in range(12):
                ball((j % 2 - 0.5) * 0.26, -0.217, 0.169 + j * 0.14, 0.031, 0.031, 0.051, "CCEF78")
            for j in range(5):
                ball(0.146 * sin(j * 1.256), 0.146 * cos(j * 1.256), 2.098, 0.098, 0.1, 0.097, berry)
    place()
    for _ in range(45):
        r = uniform(0.048, 0.516)
        x, y = uniform(-8, 8), uniform(-11, 5)
        if abs(x) < 4.31 and y > -6:
            continue
        box(
            x,
            y,
            0.12,
            r * 2,
            r * 1.33,
            r,
            pick(["C35833", "CE7745", "AF4B2D", "E1743F"]),
            r * 0.277,
            (0.21, 0.13, uniform(-1, 1)),
        )
    arch(3.86, 3.22, 1.412, "B94831")


def props():
    for name, build, width, z in [
        ("shell", shell, 1.57, 0.551),
        ("rocket", rocket, 2.16, 0.943),
        ("snowman", snowperson, 2.183, 0.947),
        ("planet", planet, 3.05, 0),
        ("coral", lambda: coral(0, 0, 1, "FF6048"), 2.015, 0.774),
        ("castle", lambda: tower(0, 0, 0, 1, milk, "F75368"), 3.596, 1.522),
    ]:
        place()
        build()
        camera(width, (0, 0, z), 0.178)
        export(name, 268, 268)
    # A curious yellow fish and a little jellyfish
    place()
    ball(0, 0, 0, 0.74, 0.49, 0.59, "FF941C")
    for i in [-1, 1]:
        ball(0.66, 0, i * 0.17, 0.33, 0.117, 0.135, "FF5F2B", (0, -i * 0.696, 0))
        ball(-0.041, 0, 0.479 * i, 0.296, 0.11, 0.203, "F9601F", (0, 0.33 * i, 0))
    ball(0.033, -0.443, -0.114, 0.263, 0.108, 0.15, "FFD657", (0, 0.333, 0))
    ball(-0.364, -0.389, 0.13, 0.064, 0.058, 0.087, ink)
    ball(-0.381, -0.438, 0.168, 0.019, 0.016, 0.02, white)
    ball(-0.46, -0.349, -0.021, 0.091, 0.038, 0.043, "FF6B63")
    camera(1.955, (0.09, 0, 0), 0.07)
    export("fish", 256, 256)
    ball(0, 0, 0.148, 0.823, 0.795, 0.719, "FF729F")
    for i in range(6):
        x = (i - 2.5) * 0.241
        line(
            [(x, 0, 0.243), (x - 0.032, 0, -0.311), (x + 0.095, 0, -0.615), (x - 0.038, 0, -0.781)],
            0.081,
            "FF7399",
        )
        ball(x - 0.038, 0, -0.781, 0.08, 0.08, 0.083, "FF7399")
    for d in [-1, 1]:
        ball(0.273 * d, -0.739, 0.261, 0.062, 0.064, 0.086, ink)
        ball(0.411 * d, -0.679, 0.138, 0.104, 0.044, 0.069, "FC4888")
    line([(-0.124, -0.808, 0.147), (0, -0.816, 0.083), (0.119, -0.808, 0.147)], 0.021, ink)
    camera(2, (0, 0, 0), 0.067)
    export("jelly", 256, 256)
    ball(0, 0, 0, 0.8, 0.8, 0.8, "FFD4B8")
    ball(-0.263, -0.676, 0.386, 0.191, 0.039, 0.117, "FFF9EF", (0.42, -0.443, -0.12))
    camera(1.885, (0, 0, 0), 0.075)
    export("pearl", 224, 224)
    rings(
        [(-0.84, 0.014, 0.014), (0.18, 0.815, 0.815), (0.472, 0.601, 0.601), (0.494, 0.572, 0.572)],
        "29D1FF",
        n=8,
        bev=0.041,
        rot=(0, -0.196, 0.325),
    )
    camera(1.781, (0, 0, -0.116), 0.431)
    export("gem", 224, 224)
    for d in [-1, 1]:
        ball(d * 0.27, 0, 0, 0.428, 0.304, 0.734, "FC365E", (0, d * 0.645, 0))
    camera(1.732, (0, 0, 0), 0.16)
    export("heart", 224, 224)
    for d in [-1, 1]:
        ball(d * 0.158, 0, 0.48, 0.459, 0.437, 0.476, "FF2F37")
    line([(0, 0, 0.757), (0.061, 0, 0.958), (0.18, 0, 1.146)], 0.059, chocolate)
    ball(-0.12, 0, 1.052, 0.225, 0.107, 0.096, "4DCA41", (0, 0.49, 0))
    camera(1.52, (0, 0, 0.611), 0.16)
    export("apple", 224, 224)
    for i in range(4):
        ball((i - 1.5) * 0.302, 0, 0.136 + (0.289 if i in (1, 2) else 0), 0.386, 0.322, 0.371, "514B82")
    for i in [-1, 0, 1]:
        ball(i * 0.32, 0, -0.479 - (1 - abs(i)) * 0.188, 0.095, 0.083, 0.212, "32B8FF", (0, 0.31, 0))
    camera(1.96, (0, 0, 0), 0.12)
    export("storm", 224, 224)
    rings(
        [
            (-0.768, 0.02, 0.02),
            (-0.56, 0.366, 0.366),
            (-0.28, 0.56, 0.56),
            (0.02, 0.567, 0.567),
            (0.667, 0.099, 0.099),
            (0.91, 0.021, 0.021),
        ],
        "359FFF",
        ripple=0.013,
    )
    ball(-0.27, -0.448, 0.063, 0.095, 0.062, 0.181, "E0FFFF", (0, 0.258, 0))
    camera(1.983, (0, 0, 0), 0.12)
    export("drop", 224, 224)


if __name__ == "__main__":
    sets = ["forest", "ocean", "space", "town", "snow", "candy", "desert", "shore"]
    for item in sys.argv[1:] or sets + ["props"]:
        if item in sets:
            render(item)
        elif item == "props":
            props()
