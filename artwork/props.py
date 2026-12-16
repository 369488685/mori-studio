"""Additional icons and still life for starter projects. Run from the repository root."""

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
    place,
    pole,
    rings,
    uniform,
    white,
)


def star():
    place(0, 0, 0, -0.12)
    v = []
    faces = []
    for j, yy in enumerate([-0.16, 0.16]):
        for i in range(10):
            a = i * pi / 5 + 0.17
            r = 0.92 if i % 2 == 0 else 0.521
            v.append((sin(a) * r, yy, cos(a) * r))
            if j:
                faces.append((i, (i + 1) % 10, (i + 1) % 10 + 10, i + 10))
    faces.extend([tuple(reversed(range(10))), tuple(range(10, 20))])
    finish(geo("Little star", v, faces, False), (0, 0, 0), (1, 1, 1), "FFBD14", bevel=0.144)
    camera(2.04, (0, 0, 0), 0.075)
    export("star", 228, 228)


def coffee():
    place(0.2, -0.16, 0, -0.15)
    rings(
        [
            (0.0, 0.6, 0.6),
            (0.07, 1.22, 1.22),
            (0.13, 1.29, 1.29),
            (0.155, 1.30, 1.30),
            (0.169, 1.27, 1.27),
            (0.153, 0.98, 0.98),
            (0.11, 0.54, 0.54),
        ],
        "DC7133",
        n=72,
    )
    rings(
        [
            (0.115, 0.46, 0.46),
            (0.19, 0.532, 0.532),
            (0.4, 0.7, 0.7),
            (0.733, 0.788, 0.788),
            (0.92, 0.8, 0.8),
            (0.945, 0.777, 0.777),
            (0.915, 0.728, 0.728),
            (0.791, 0.69, 0.69),
        ],
        "FFF3CA",
        n=72,
    )
    line([(0.745, 0, 0.76), (1.16, 0, 0.73), (1.143, 0, 0.424), (0.68, 0, 0.316)], 0.099, "FFE9C0")
    pole(0, 0, 0.818, 0.719, 0.055, "913B1C")
    pole(0, 0, 0.846, 0.639, 0.018, "C76928")
    for j in range(5):
        for sign in [-1, 1]:
            a = 1 - j * 0.13
            line(
                [
                    (0.03 * sign, -0.34 + 0.15 * j, 0.861),
                    (0.28 * sign * a, -0.255 + 0.15 * j, 0.864),
                    (0.422 * sign * a, -0.09 + 0.145 * j, 0.863),
                    (0.387 * sign * a, 0.034 + 0.14 * j, 0.861),
                ],
                0.037 - 0.003 * j,
                cream,
            )
    line([(0, -0.57, 0.857), (0, 0.42, 0.858)], 0.02, cream)
    for i in range(6):
        x, y = [
            (0.787, 1.18),
            (0.99, 1.23),
            (1.27, 1.02),
            (-1.375, -0.47),
            (-1.31, -0.766),
            (-1.59, -0.54),
        ][i]
        a = uniform(-pi, pi)
        place(x, y, 0.04, a)
        ball(0, 0, 0, 0.154, 0.099, 0.081, "64260F")
        line([(-0.133, 0.02, 0.03), (0, -0.012, 0.08), (0.145, 0, 0.02)], 0.011, "34170E")
    camera(3.72, (0, 0, 0.23), 0.849)
    export("coffee", 660, 594)


def sweet():
    place(0, 0, 0, -0.26)
    for sign in (-1, 1):
        for a in (-0.5, 0, 0.5):
            box(0.65 * sign, 0, 0.088 * a, 0.5, 0.32, 0.284, "A480FE", 0.115, (0, a * sign, 0))
        pole(0.49 * sign, 0, 0, 0.218, 0.081, "FFD97C", (0, pi / 2, 0))
    ball(0, 0, 0, 0.52, 0.416, 0.434, "FC6082")
    for a in [-0.45, 0.32]:
        line(
            [
                (0.37 * sin(t) * 0.43 + a * 0.72, -0.4 * cos(t), 0.41 * sin(t))
                for t in [-1.25, -0.6, 0, 0.6, 1.25]
            ],
            0.07,
            white,
        )
    camera(2.1, (0, 0, 0), 0.2)
    export("candy", 310, 204)


def carrot():
    place(0, 0, 0, -0.23)
    rings(
        [
            (-0.64, 0.04, 0.04),
            (-0.44, 0.156, 0.156),
            (0.154, 0.35, 0.35),
            (0.301, 0.33, 0.33),
            (0.379, 0.24, 0.235),
            (0.39, 0.17, 0.14),
        ],
        "FE771E",
    )
    for i in (-0.6, 0, 0.6):
        ball(i * 0.21, 0, 0.521, 0.117, 0.11, 0.29, "53AC37", (0, i, 0))
    camera(1.6, (0, 0, 0.088), 0.21)
    export("carrot", 240, 240)


def clock():
    place(0, 0, 0, -0.26)
    pole(0, 0, 0, 1.0, 0.51, "F66645", (pi / 2, 0, 0))
    pole(0, -0.269, 0, 0.86, 0.05, cream, (pi / 2, 0, 0))
    for i in range(12):
        a = 2 * pi * i / 12
        ball(0.695 * sin(a), -0.302, 0.695 * cos(a), 0.038, 0.021, 0.039, "D8794E")
    line([(0, -0.32, 0.56), (0, -0.328, 0)], 0.044, "5C3136")
    line([(0, -0.334, 0), (0.36, -0.33, -0.152)], 0.044, "5C3136")
    ball(0, -0.354, 0, 0.116, 0.055, 0.111, "FF9A36")
    for s in [-1, 1]:
        line([(0.466 * s, 0, -0.66), (0.697 * s, 0, -1.012)], 0.087, ink)
        ball(0.588 * s, 0, 0.876, 0.41, 0.322, 0.209, "F66B3C", (0, s * 0.63, 0))
    pole(0, 0, 1.04, 0.114, 0.2, "FFBC27")
    camera(2.65, (0, 0, 0.059), 0.288)
    export("clock", 404, 404)


if __name__ == "__main__":
    for item in (star, coffee, sweet, carrot, clock):
        item()
