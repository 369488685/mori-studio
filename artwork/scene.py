"""Mori's original miniature set. Rebuild with bpy 4.5 in a separate Python 3.11 env."""

import random
import sys
from math import cos, pi, sin
from pathlib import Path

import bpy as b
from mathutils import Matrix, Vector
from PIL import Image

(Path.cwd() / ".local").mkdir(exist_ok=True)
(Path.cwd() / "web/public/art").mkdir(parents=True, exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
rand = random.Random(67)
pick, uniform = rand.choice, rand.uniform
sc.render.engine = "CYCLES"
sc.cycles.samples = 6 if "proof" in sys.argv else 24
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.render.film_transparent = True
sc.render.threads_mode = "FIXED"
sc.render.threads = 6
sc.view_settings.view_transform = "Khronos PBR Neutral"
sc.view_settings.exposure = -0.61
world = sc.world = b.data.worlds.new("Sky")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.73, 0.85, 1, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.1
mat = {}


def pigment(name):
    if name not in mat:
        m = b.data.materials.new(name)
        m.use_nodes = True
        shader = m.node_tree.nodes["Principled BSDF"]
        shader.inputs["Base Color"].default_value = tuple(
            (int(name[i : i + 2], 16) / 255) ** 2.2 for i in [0, 2, 4]
        ) + (1,)
        shader.inputs["Roughness"].default_value = 0.58
        shader.inputs["Specular IOR Level"].default_value = 0.24
        mat[name] = m
    return mat[name]


off = Vector((0, 0, 0))
R = Matrix.Identity(3)
scale = 1.0


def place(x=0, y=0, z=0, a=0, s=1):
    global off, R, scale
    off = Vector((x, y, z))
    R = Matrix.Rotation(a, 3, "Z")
    scale = s


unit = {}


def link(name, data):
    obj = b.data.objects.new(name, data)
    sc.collection.objects.link(obj)
    return obj


def geo(name, v, f, smooth=True):
    geo = b.data.meshes.new(name)
    geo.from_pydata(v, [], f)
    geo.update()
    if smooth:
        for p in geo.polygons:
            p.use_smooth = True
    return geo


def finish(mesh, xyz, dims, color, rot=(0, 0, 0), bevel=0):
    from mathutils import Euler

    if bevel:
        mesh = mesh.copy()
        mesh.transform(Matrix.Diagonal((*dims, 1)))
    obj = link("Set", mesh)
    obj.location = off + R @ Vector(xyz) * scale
    obj.rotation_euler = (R @ Euler(rot).to_matrix()).to_euler()
    obj.scale = Vector((1, 1, 1) if bevel else dims) * scale
    if not mesh.materials:
        mesh.materials.append(pigment(color))
    obj.material_slots[0].link = "OBJECT"
    obj.material_slots[0].material = pigment(color)
    if bevel:
        mod = obj.modifiers.new("Round edges", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.harden_normals = True
        obj.modifiers.new("Normal", "WEIGHTED_NORMAL")
    return obj


def ball(x, y, z, w, h, d, c, rot=(0, 0, 0)):
    if "orb" not in unit:
        v = []
        f = []
        n = 24
        for j in range(17):
            t = (j / 16 - 0.5) * pi
            for i in range(n):
                a = i * 2 * pi / n
                v.append((cos(a) * cos(t), sin(a) * cos(t), sin(t)))
                k = len(v) - 1
                q = k + 1 if i < n - 1 else k - n + 1
                if j:
                    f.append((k - n, q - n, q, k))
        unit["orb"] = geo("Ball", v, f)
    return finish(unit["orb"], (x, y, z), (w, h, d), c, rot)


def box(x, y, z, w, h, d, c, bev=0.05, rot=(0, 0, 0)):
    if "box" not in unit:
        unit["box"] = geo(
            "Cube",
            [(i / 2, j / 2, k / 2) for k in (-1, 1) for j in (-1, 1) for i in (-1, 1)],
            [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)],
            False,
        )
    return finish(unit["box"], (x, y, z), (w, h, d), c, rot, bev)


def rings(rs, c, center=(0, 0, 0), n=48, bev=0, rot=(0, 0, 0), ripple=0):
    v = []
    f = []
    for j, (z, x, y) in enumerate(rs):
        for i in range(n):
            t = i * 2 * pi / n
            a = 1 + ripple * (sin(5 * t + 0.3) * 0.51 + sin(7 * t + 1) * 0.38 + sin(13 * t) * 0.21)
            v.append((x * cos(t) * a, y * sin(t) * a, z))
            k = j * n + i
            q = j * n + (i + 1) % n
            if j:
                f.append((k - n, q - n, q, k))
    f += [tuple(reversed(range(n))), tuple(range(len(v) - n, len(v)))]
    return finish(geo("Turned", v, f, not bev), center, (1, 1, 1), c, rot, bev)


def pole(x, y, z, r, h, c, rot=(0, 0, 0)):
    return rings([(-h / 2, r, r), (h / 2, r, r)], c, (x, y, z), 24, min(0.035, r * 0.4), rot)


def line(pts, size, c):
    curve = b.data.curves.new("Stroke", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = size
    curve.bevel_resolution = 3
    curve.resolution_u = 12
    curve.use_fill_caps = True
    p = curve.splines.new("BEZIER")
    p.bezier_points.add(len(pts) - 1)
    for k, item in zip(p.bezier_points, pts):
        k.co = item
        k.handle_left_type = k.handle_right_type = "AUTO"
    obj = link("Stroke", curve)
    obj.location = off
    obj.rotation_euler = R.to_euler()
    obj.scale = (scale,) * 3
    curve.materials.append(pigment(c))


def light(loc, size, power, rgb):
    lamp = b.data.lights.new("Softbox", "AREA")
    lamp.shape = "DISK"
    lamp.size = size
    lamp.energy = power
    lamp.color = rgb
    o = link("Studio", lamp)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()


light((-5, -6, 10), 5.5, 1550, (1, 0.87, 0.7))
light((3, 4, 6), 4, 950, (1, 0.94, 0.79))
light((5, -6, 4), 7, 350, (0.66, 0.86, 1))
cam = sc.camera = link("Camera", b.data.cameras.new("Isometric"))
cam.data.type = "ORTHO"


def camera(width, center, angle=0.59):
    cam.location = Vector(center) + Vector((0, -20 * cos(angle), 20 * sin(angle)))
    cam.data.ortho_scale = width
    cam.rotation_euler = (pi / 2 - angle, 0, 0)


def export(name, w, h):
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 60 if "proof" in sys.argv else 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.filepath = str(Path.cwd() / ".local" / f"{name}.png")
    b.ops.render.render(write_still=True)
    im = Image.open(sc.render.filepath)
    im.save("web/public/art/" + name + ".webp", quality=95, method=6)
    for o in list(sc.objects):
        if o.type not in ["LIGHT", "CAMERA"]:
            b.data.objects.remove(o, do_unlink=True)
    place()


cream = "FFEFCA"
white = "FFF8E9"
red = "ED5336"
brown = "98502C"
ink = "372138"
teal = "187E86"


def tree(x, y, s, kind=1, a=0):
    place(x, y, 0, a, s)
    pole(0, 0, 0.62, 0.135, 1.28, "904C30")
    if kind == 1:
        for i, col in enumerate(("218A68", "39AD6A", "6EC44F")):
            r = 0.87 - i * 0.135
            rings(
                [
                    (0, r * 0.78, r * 0.78),
                    (0.03, r * 0.94, r * 0.94),
                    (0.13, r, r),
                    (0.25, r * 0.96, r * 0.96),
                    (0.95, r * 0.33, r * 0.33),
                    (1.2, 0.09, 0.09),
                    (1.21, 0.04, 0.04),
                ],
                col,
                (0, 0, 0.51 + i * 0.43),
                36,
                ripple=0.075,
            )
    else:
        for sign in (-1, 1):
            line([(0, 0, 0.49), (sign * 0.25, 0, 0.85), (sign * 0.4, 0, 1.13)], 0.071, brown)
        cols = {
            2: ["70BA3B", "87CF34", "A0D634"],
            3: ["ED7C26", "F6A51F", "FFCA32"],
            4: ["E95F71", "FD809B", "FFAAC2"],
        }[kind]
        for x1, y1, h, r, i in (
            (0, 0.16, 1.44, 0.95, 0),
            (-0.49, -0.13, 1.54, 0.66, 1),
            (0.48, -0.11, 1.57, 0.68, 1),
            (-0.02, -0.27, 1.97, 0.78, 2),
        ):
            ball(x1, y1, h, r, r * 0.91, r * 1.12, cols[i])
        if kind == 2:
            for x1, y1, z1 in ((-0.64, -0.77, 1.7), (0.07, -0.99, 2.1), (0.69, -0.74, 1.38)):
                ball(x1, y1, z1, 0.116, 0.116, 0.13, "F3402A")
                ball(x1 + 0.035, y1, z1 + 0.12, 0.068, 0.035, 0.11, "438433", (0, 0.8, 0))


def house(x, y, s=1):
    place(x, y, 0, 0.41, s)
    # Cottage body and rounded gables
    box(0, 0, 0.786, 2.25, 1.93, 1.58, "FFE4AB", 0.104)
    body = [(-1.11, 1.39), (1.11, 1.39), (0, 2.61)]
    verts = [(x, y, z) for y in (-0.96, 0.96) for x, z in body]
    finish(
        geo("Gable", verts, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (2, 1, 4, 5), (2, 5, 3, 0)], False),
        (0, 0, 0),
        (1, 1, 1),
        "FFE4AB",
        bevel=0.045,
    )
    box(0, 0, 0.1, 2.32, 2.01, 0.22, "CD8245", 0.065)
    box(0.63, 0.35, 2.28, 0.45, 0.48, 1.24, "CC7045", 0.058)
    box(0.63, 0.35, 2.85, 0.56, 0.58, 0.21, "F2AD68", 0.05)
    box(0.63, 0.35, 2.957, 0.39, 0.39, 0.02, brown, 0.009)
    for sign in [-1, 1]:
        a = sign * 0.77
        box(sign * 0.64, 0, 2.018, 1.99, 2.43, 0.22, "AB3C21", 0.095, (0, a, 0))
        box(sign * 0.638, -1.215, 2.01, 2, 0.14, 0.19, "FFF3C5", 0.07, (0, a, 0))
        for i in range(5):
            for j in range(7):
                box(
                    sign * (0.176 + i * 0.27),
                    (j - 3) * 0.35,
                    2.697 - i * 0.26,
                    0.505,
                    0.389,
                    0.15,
                    pick(["E84B27", "FA6434", "FE7231", "F45029"]),
                    0.07,
                    (0, a, 0),
                )
    line([(0, -1.22, 2.81), (0, 1.22, 2.81)], 0.104, red)
    for i, (r, y, c) in enumerate(((0.424, -0.991, brown), (0.355, -1.039, teal))):
        box(-0.23, y, 0.48, r * 2, 0.1, 0.95, c, 0.04)
        pole(-0.23, y + 0.006, 0.94, r, 0.096, c, (pi / 2, 0, 0))
    ball(0.015, -1.133, 0.65, 0.065, 0.065, 0.065, "FFC336")
    for j in range(2):
        box(-0.23, -1.06 - j * 0.19, 0.132 - j * 0.082, 0.99 + j * 0.16, 0.47, 0.14, "E6A866", 0.057)
    for r, y, c in ((0.296, -0.974, "DB8239"), (0.22, -1.007, "316C79")):
        pole(0, y, 1.937, r, 0.08, c, (pi / 2, 0, 0))
    box(0, -1.067, 1.94, 0.035, 0.04, 0.422, cream, 0.014)
    box(0, -1.067, 1.94, 0.42, 0.04, 0.036, cream, 0.014)
    for xp in (-0.878, 0.632):
        box(xp, -0.992, 0.862, 0.398, 0.09, 0.51, brown, 0.044)
        box(xp, -1.029, 0.862, 0.31, 0.05, 0.43, "478392", 0.02)
        box(xp, -1.069, 0.862, 0.03, 0.05, 0.43, cream, 0.015)
        box(xp, -1.069, 0.862, 0.31, 0.05, 0.03, cream, 0.012)
        box(xp, -1.065, 0.6, 0.51, 0.19, 0.09, "E28643", 0.027)
    box(-1.144, 0, 0.89, 0.07, 0.87, 0.82, teal, 0.03)
    for i in [-0.42, 0, 0.42]:
        box(-1.19, i, 0.89, 0.06, 0.052, 0.81, white, 0.022)
    box(-1.19, 0, 0.89, 0.06, 0.87, 0.048, white, 0.02)


def bush(x, y, s=1):
    place(x, y, 0, uniform(-0.6, 0.6), s)
    for x1, y1, r, c in (
        (-0.32, 0.06, 0.38, "47A950"),
        (0.31, 0.09, 0.36, "7BB83E"),
        (0, 0, 0.5, "66C342"),
    ):
        ball(x1, y1, 0.15, r, r, r, c)


def bloom(x, y, s=1, color=None):
    place(x, y, 0, uniform(-0.55, 0.55), s)
    c = color or pick([white, "F55440", "FD96B2", "FFCE26", white])
    line([(0, 0, 0), (0.01, 0, 0.28)], 0.022, "508536")
    ball(-0.06, 0, 0.11, 0.105, 0.043, 0.045, "58A933", (0, 0.7, 0))
    for j in range(5):
        a = j * 2 * pi / 5
        ball(0.094 * sin(a), -0.061 * cos(a), 0.274 + 0.08 * cos(a), 0.085, 0.067, 0.088, c)
    ball(0, -0.074, 0.34, 0.075, 0.065, 0.069, "F8A311")


def shroom(x, y, s):
    place(x, y, 0, 0.12, s)
    ball(0, 0, 0.17, 0.12, 0.12, 0.225, cream)
    ball(0, 0, 0.34, 0.27, 0.25, 0.195, "EB3C29")
    for t in (0, 1.21, 2.57, 3.98, 5.22):
        ball(0.158 * sin(t), 0.163 * cos(t), 0.474, 0.05, 0.05, 0.045, white)


def land():
    rings(
        [
            (-2.12, 2.5, 1.84),
            (-1.93, 3.58, 2.58),
            (-1.55, 4.17, 3.06),
            (-0.95, 4.52, 3.36),
            (-0.62, 4.85, 3.61),
            (-0.25, 4.96, 3.78),
            (-0.18, 4.88, 3.78),
        ],
        "B56C42",
        n=144,
        ripple=0.062,
    )
    rings(
        [
            (-0.82, 4.62, 3.43),
            (-0.66, 4.86, 3.66),
            (-0.48, 4.98, 3.78),
            (-0.27, 5, 3.8),
            (-0.22, 4.96, 3.77),
        ],
        "E2A060",
        n=144,
        ripple=0.062,
    )
    rings(
        [
            (-0.45, 4.97, 3.77),
            (-0.4, 5.08, 3.84),
            (-0.26, 5.15, 3.91),
            (-0.13, 5.13, 3.89),
            (-0.015, 4.94, 3.77),
            (0, 4.85, 3.67),
        ],
        "88C440",
        n=144,
        ripple=0.062,
    )
    # floating pebbles
    for i in range(34):
        a = uniform(3.2, 6.18)
        r = uniform(0.04, 0.115)
        ball(4.51 * cos(a), 3.32 * sin(a), uniform(-1.29, -0.83), r * 1.35, r, r * 0.79, "D68C52")
    for i in range(6):
        x, y, z = (
            (-4, 0.2, -1.7),
            (-3.2, -1.8, -1.52),
            (4.1, -0.8, -1.87),
            (3.6, -1.85, -1.44),
            (-2.87, -1.96, -1.97),
            (3.95, 0.3, -1.52),
        )[i]
        box(x, y, z, 0.32 - i * 0.034, 0.29 - i * 0.03, 0.32 - i * 0.03, "CC8854", 0.09, (0.3, 0.4, i))
    for j in range(110):
        x = uniform(-4.9, 4.9)
        y = uniform(-3.55, 3.55)
        if x * x / 22 + y * y / 12 > 1:
            continue
        r = uniform(0.06, 0.32)
        ball(x, y, -0.035, r, r * 0.64, 0.042, pick(["85C936", "A5D935", "BADA44"]))

    # winding river and falls
    def bank(y):
        return 1.825 - 0.54 * sin(y * 1.64 + 0.75)

    for i in range(42):
        y = 2.61 - i * 0.144
        x = bank(y)
        w = 0.67 + 0.09 * sin(y * 2)
        ball(x, y, 0.012, w, 0.436, 0.059, "30C4DE")
        if i % 4 == 0:
            ball(x + uniform(-0.32, 0.32), y, 0.065, uniform(0.094, 0.22), 0.038, 0.017, "AAFCFF")
        if i % 2 == 0:
            sgn = pick([-1, 1])
            r = uniform(0.06, 0.18)
            ball(x + (w + 0.01) * sgn, y, 0.044, r, r * 0.8, r * 0.8, "B1BBA2")
    ball(2.06, 2.27, 0.015, 1.28, 0.94, 0.085, "35D4DE")
    for i in range(12):
        x = 1.21 + i * 0.111
        h = uniform(1.42, 1.81)
        line(
            [
                (x + 0.23, -2.65, -0.018),
                (x, -3.39, 0.006),
                (x, -3.58, -0.16),
                (x, -3.72, -0.68),
                (x, -3.79, -h),
            ],
            0.112,
            pick(["4DDDEF", "37C8ED", "78ECF8"]),
        )
        ball(x, -3.79, -h, 0.114, 0.11, 0.14, "8AEFFF")
        if i % 3 == 0:
            ball(x, -3.74, -h - 0.42, 0.058, 0.056, 0.084, "50D7F2")
    # warm footpath
    for i in range(18):
        t = i / 17
        x = -1.24 + 0.56 * t + 0.38 * sin(6.6 * t)
        y = -0.46 - 3.1 * t
        ball(x, y, -0.009, 0.489, 0.38, 0.037, "EED488")
        if i % 3 == 0:
            ball(x + uniform(-0.19, 0.25), y, 0.019, 0.19, 0.132, 0.034, "FFF2C6")
    # footbridge over river
    place(1.48, -0.04, 0.045, -0.41)
    for i in range(-4, 5):
        z = 0.242 - 0.01 * i * i
        box(
            i * 0.224,
            0,
            z,
            0.215,
            1,
            0.115,
            pick(["C97838", "E69847", "EAA44C"]),
            0.027,
            (0, i * 0.085, 0),
        )
    for sign in (-1, 1):
        for x in (-0.81, 0.81):
            pole(x, 0.443 * sign, 0.338, 0.075, 0.604, "99522C")
            pole(x, 0.443 * sign, 0.625, 0.088, 0.05, "F5BC6B")
        line(
            [(-0.815, 0.45 * sign, 0.562), (0, 0.45 * sign, 0.46), (0.815, 0.45 * sign, 0.562)],
            0.046,
            "CC7540",
        )
    place()
    # fence
    for i in range(6):
        box(
            -3.33 + i * 0.432,
            -1.71 - i * 0.111,
            0.269,
            0.152,
            0.147,
            0.647,
            cream,
            0.041,
            (0, 0.044, -0.19),
        )
    for z in (0.176, 0.407):
        box(-2.25, -2, z, 2.49, 0.082, 0.10, cream, 0.032, (0, 0, -0.254))
    for x, y in [
        (-3.1, -0.11),
        (-3.8, -0.96),
        (-2, -2.7),
        (-3.7, 1.22),
        (3.6, -0.81),
        (3.9, -0.15),
        (2.9, -1.62),
        (-0.57, 2.2),
        (0.63, 1.97),
        (3.87, 1.43),
    ]:
        bush(x, y, uniform(0.56, 0.95))
    for x, y, s, k in [
        (-3.57, 0.81, 0.97, 1),
        (-3, 1.99, 1.22, 1),
        (-2.2, 2.94, 0.76, 1),
        (-0.09, 2.44, 1.21, 1),
        (0.67, 2.67, 0.88, 1),
        (3.36, 1.08, 1.03, 4),
        (4.13, 0.14, 0.67, 2),
        (-4.08, -0.489, 0.64, 3),
        (3.51, -1.62, 0.72, 1),
    ]:
        tree(x, y, s, k)
    house(-1.27, 1.04, 1.08)
    for x, y in [
        (-3.69, -1.82),
        (-1.6, -2.96),
        (-3.52, -1.66),
        (2.87, -2.44),
        (0.79, -2.38),
        (3.53, -0.7),
        (-2.195, -0.73),
    ]:
        shroom(x, y, uniform(0.55, 1.02))
    for x, y in [
        (-2.9, -1.41),
        (-2.5, -2.41),
        (0.49, -2.88),
        (0.788, -3.26),
        (-0.055, -2.389),
        (0.397, 0.58),
        (-3.11, -0.59),
        (-3.5, -2.2),
        (3.34, -2.197),
        (4.213, -0.97),
        (3.3, 0.15),
        (2.762, 1.307),
        (-2.294, 0),
        (0.28, 1.44),
        (-1.4, -3.25),
    ]:
        for i in range(4):
            bloom(x + uniform(-0.24, 0.24), y + uniform(-0.184, 0.18), uniform(0.43, 0.88))
    for i in range(98):
        x = uniform(-4.8, 4.8)
        y = uniform(-3.64, 3.64)
        if x * x / 22 + y * y / 13 > 1 or abs(x - bank(y)) < 0.86 or (-1.89 < x < 0.78):
            continue
        place(x, y, 0, uniform(-1, 1), uniform(0.59, 0.89))
        for sign in [-1, 0, 1]:
            ball(0.064 * sign, 0, 0.077, 0.045, 0.04, 0.162, "76AE2F", (0, 0.52 * sign, 0))
    place()
    camera(12, (0, 0, 0.45))
    export("island", 1800, 1350)


def bunny():
    place(0, 0, 0, -0.18)
    for s in (-1, 1):
        ball(0.232 * s, 0, 1.582, 0.138, 0.133, 0.505, white, (0, s * 0.183, 0))
        ball(0.232 * s, -0.056, 1.608, 0.077, 0.086, 0.371, "FFA0A3", (0, s * 0.183, 0))
        ball(s * 0.198, -0.107, 0.11, 0.179, 0.221, 0.111, white)
    ball(0.3, 0.18, 0.247, 0.135, 0.138, 0.135, white)
    ball(0, 0, 0.479, 0.341, 0.31, 0.421, white)
    ball(0, 0, 1.04, 0.527, 0.481, 0.471, white)
    for s in (-1, 1):
        ball(0.192 * s, -0.451, 1.128, 0.045, 0.045, 0.075, ink)
        ball(0.192 * s - 0.012, -0.491, 1.155, 0.012, 0.013, 0.012, white)
        ball(0.304 * s, -0.382, 1.006, 0.082, 0.038, 0.049, "FFA198", (0, 0, s * 0.63))
        ball(0.32 * s, -0.146, 0.486, 0.105, 0.118, 0.218, white, (0.24, s * 0.45, 0))
    ball(0, -0.48, 1.06, 0.04, 0.035, 0.023, ink)
    line(
        [
            (-0.059, -0.467, 1),
            (-0.037, -0.481, 0.987),
            (0, -0.483, 1.023),
            (0.037, -0.481, 0.987),
            (0.059, -0.467, 1),
        ],
        0.009,
        ink,
    )
    # little yellow scarf
    ball(0, 0, 0.666, 0.378, 0.348, 0.112, "FF9B16")
    box(0.197, -0.32, 0.491, 0.143, 0.082, 0.36, "FF9B16", 0.029, (0.31, -0.34, 0))
    camera(2.39, (0, 0, 0.985), 0.263)
    export("momo", 500, 500)


def extras():
    for k in (1, 2, 4):
        tree(0, 0, 0.9, k)
        camera(3.1, (0, 0, 1.1))
        export("tree" + str(k), 300, 300)
    house(0, 0, 0.91)
    camera(4.12, (0, 0, 1.04))
    export("hut", 400, 400)
    shroom(0.12, 0.06, 1.55)
    shroom(-0.22, -0.1, 0.87)
    camera(1.3, (0, 0, 0.36))
    export("mushroom", 200, 200)
    for i in range(5):
        bloom(0.27 * sin(i * 1.4), 0.287 * cos(i * 1.4), 1.25)
    camera(1.32, (0, 0, 0.232))
    export("flowers", 220, 220)
    for x, y, z, r in [
        (-0.72, 0, 0, 0.46),
        (0.07, 0, 0.31, 0.716),
        (0.704, 0, 0.05, 0.444),
        (-0.312, -0.197, 0.02, 0.49),
        (0.35, -0.08, -0.02, 0.37),
    ]:
        ball(x, y, z, r, r * 0.88, r * 0.87, white)
    camera(2.627, (0, 0, 0.24), 0.186)
    export("puff", 400, 240)


if __name__ == "__main__":
    if "parts" in sys.argv:
        extras()
    elif "momo" in sys.argv:
        bunny()
    else:
        land()
        bunny()
        if "proof" not in sys.argv:
            extras()
