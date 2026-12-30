"""Blender (bpy) scene: gold 300 on transparent film, lit to match the sunset photo.
usage: python scene.py OUT.png SCALE_PERCENT SAMPLES [y0 y1]   (y0..y1 = optional band, 0..1)"""
import bpy, math, random, sys, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
out, pct, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
random.seed(1727)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection


# ---------- materials ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


HAZE = lin("F4DBA6")


class Mat:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.n("ShaderNodeOutputMaterial"); s.b = s.n("ShaderNodeBsdfPrincipled")
        s.l(s.b.outputs[0], s.out.inputs[0])

    def n(s, k, **kw):
        x = s.t.nodes.new(k)
        for a, v in kw.items(): setattr(x, a, v)
        return x

    def l(s, a, b): s.t.links.new(a, b)

    def noise(s, scale, detail=6, rough=.6, vec=None):
        x = s.n("ShaderNodeTexNoise"); x.inputs["Scale"].default_value = scale
        x.inputs["Detail"].default_value = detail; x.inputs["Roughness"].default_value = rough
        c = vec or s.n("ShaderNodeTexCoord").outputs["Object"]
        s.l(c, x.inputs["Vector"]); return x.outputs[0]

    def ramp(s, fac, stops):
        r = s.n("ShaderNodeValToRGB"); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = c
        s.l(fac, r.inputs[0]); return r.outputs[0]

    def bump(s, h, strength, dist, prev=None):
        b = s.n("ShaderNodeBump"); b.inputs["Strength"].default_value = strength
        b.inputs["Distance"].default_value = dist; s.l(h, b.inputs["Height"])
        if prev: s.l(prev, b.inputs["Normal"])
        return b.outputs[0]

    def haze(s, near, far, top):
        cam = s.n("ShaderNodeCameraData"); mr = s.n("ShaderNodeMapRange")
        mr.inputs[1].default_value = near; mr.inputs[2].default_value = far
        mr.inputs[3].default_value = 0; mr.inputs[4].default_value = top
        s.l(cam.outputs["View Z Depth"], mr.inputs[0])
        ge = s.n("ShaderNodeNewGeometry"); sx = s.n("ShaderNodeSeparateXYZ"); s.l(ge.outputs["Position"], sx.inputs[0])
        mz = s.n("ShaderNodeMapRange"); mz.inputs[1].default_value = -1; mz.inputs[2].default_value = 9
        mz.inputs[3].default_value = .62; mz.inputs[4].default_value = .04; s.l(sx.outputs[2], mz.inputs[0])
        ad = s.n("ShaderNodeMath", operation="ADD", use_clamp=True); s.l(mr.outputs[0], ad.inputs[0]); s.l(mz.outputs[0], ad.inputs[1])
        em = s.n("ShaderNodeEmission"); em.inputs[0].default_value = HAZE
        mx = s.n("ShaderNodeMixShader"); s.l(ad.outputs[0], mx.inputs[0])
        s.l(s.b.outputs[0], mx.inputs[1]); s.l(em.outputs[0], mx.inputs[2]); s.l(mx.outputs[0], s.out.inputs[0])


def gold(name, orn=None, rough=.27):
    M = Mat(name); b = M.b
    b.inputs["Metallic"].default_value = 1
    b.inputs["Base Color"].default_value = lin("EDB85A")
    nz = M.noise(2.2, 8, .65)
    r = M.ramp(nz, [(.3, (rough - .06,) * 3 + (1,)), (.7, (rough + .12,) * 3 + (1,))])
    M.l(r, b.inputs["Roughness"])
    nrm = M.bump(M.noise(38, 4), .10, .02)
    if orn:
        uv = M.n("ShaderNodeUVMap"); uv.uv_map = "orn"
        im = M.n("ShaderNodeTexImage"); im.image = bpy.data.images.load(os.path.join(HERE, orn))
        im.image.colorspace_settings.name = "Non-Color"; im.extension = "EXTEND"
        M.l(uv.outputs[0], im.inputs[0])
        M.l(M.ramp(im.outputs[0], [(0, lin("8A5A1E")), (1, lin("F0BE66"))]), b.inputs["Base Color"])
        nrm = M.bump(im.outputs[0], .9, .035, nrm)
    M.l(nrm, b.inputs["Normal"])
    return M.m


def adobe(name, a, c, haze=None):
    M = Mat(name)
    M.l(M.ramp(M.noise(.55, 9, .62), [(.3, lin(a)), (.72, lin(c))]), M.b.inputs["Base Color"])
    M.b.inputs["Roughness"].default_value = .95
    M.l(M.bump(M.noise(5, 10, .68), .6, .12), M.b.inputs["Normal"])
    if haze: M.haze(*haze)
    return M.m


def green():
    M = Mat("green")
    M.l(M.ramp(M.noise(.8, 12, .7), [(.3, lin("004A30")), (.8, lin("006341"))]), M.b.inputs["Base Color"])
    M.b.inputs["Roughness"].default_value = .42
    M.l(M.bump(M.noise(24, 6), .10, .02), M.b.inputs["Normal"])
    return M.m


GOLD = gold("gold", rough=.24); GREEN = green()
MUD = adobe("mud", "B5834F", "DDB381", (50, 125, .82)); MUDD = adobe("mudhole", "3A2413", "4A2F1A", (50, 125, .82))
SAND = adobe("sand", "C9A273", "DDBB8C", (42, 130, .95))
PALM = adobe("palm", "2C4A24", "47632F", (50, 125, .8)); TRUNK = adobe("trunk", "5C4128", "7A5836", (50, 125, .8))


# ---------- mesh helpers ----------
def mesh(name, v, f, mat, bevel=0):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(mat)
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3
    return o


def box(x0, x1, y0, y1, z0, z1, mat, bevel=0, t=0):
    """t = batter: how far each side leans in towards the top"""
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
         (x0 + t, y0 + t, z1), (x1 - t, y0 + t, z1), (x1 - t, y1 - t, z1), (x0 + t, y1 - t, z1)]
    return mesh("box", v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, bevel)


def prism(cx, z, w, h, y0, y1, mat, bevel=0):
    v = [(cx - w / 2, y, z) for y in (y0, y1)] + [(cx + w / 2, y, z) for y in (y0, y1)] + [(cx, y, z + h) for y in (y0, y1)]
    return mesh("tri", v, [(0, 2, 4), (1, 5, 3), (0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 1, 0)], mat, bevel)


def merlon(x, y, z, s):
    """stepped Najdi crenellation"""
    for i, (w, h) in enumerate(((1, .34), (.66, .34), (.34, .42))):
        z1 = z + h * s; box(x - w * s / 2, x + w * s / 2, y - .16 * s, y + .3 * s, z - .02, z1, MUD, .03 * s); z = z1


def building(x, y, w, d, h, t=None, tiers=1, merl=.9, step=None):
    t = h * .035 if t is None else t
    box(x - w / 2, x + w / 2, y, y + d, -1.2, h, MUD, .1, t)
    a, b = x - w / 2 + t, x + w / 2 - t
    n = max(2, round((b - a) / (step or merl * 1.9)) + 1)
    for i in range(n): merlon(a + merl / 2 + (b - a - merl) * i / (n - 1), y + t + .15, h, merl)
    # rows of triangular openings
    s = min(.42, w * .085)
    for r in range(tiers):
        zz = h - 1.25 - r * 2.3; k = max(3, int((b - a) / (s * 2.4)))
        lean = t * (zz + 1.2) / (h + 1.2)
        for i in range(k):
            xx = a + (b - a) * (i + .5) / k
            prism(xx, zz, s, s * 1.15, y + lean - .02, y + lean + .4, MUDD)


def palm(x, y, h, seed):
    rnd = random.Random(seed); V = []; F = []
    lean = rnd.uniform(-.5, .5); N = 14; R = 8
    for i in range(N + 1):
        q = i / N; r = .24 - .08 * q + (.03 if i % 2 else 0)
        for j in range(R):
            a = 2 * math.pi * j / R; V.append((x + lean * q * q + r * math.cos(a), y + r * math.sin(a), -1.2 + (h + 1.2) * q))
    for i in range(N):
        for j in range(R): F.append((i * R + j, i * R + (j + 1) % R, (i + 1) * R + (j + 1) % R, (i + 1) * R + j))
    mesh("trunk", V, F, TRUNK)
    V = []; F = []; top = Vector((x + lean, y, h))
    for k in range(46):
        az = k * 2.39996; el = math.radians(82 - 115 * (k / 46) ** .9); L = rnd.uniform(2.7, 3.4)
        p = top.copy(); hd = Vector((math.cos(az), math.sin(az), 0)); sd = Vector((-math.sin(az), math.cos(az), 0))
        M = 34
        for i in range(M):
            q = i / M; e = el - q * q * 1.5 - q * .25
            dr = hd * math.cos(e) + Vector((0, 0, math.sin(e))); nx = p + dr * L / M
            up = sd.cross(dr)
            ll = .62 * math.sin(math.pi * min(1, .12 + q * .92)) ** .7 + .04
            for sg in (-1, 1):
                tip = p + (sd * sg * .72 + dr * .62 - up * -.0 + Vector((0, 0, -.28))) * ll
                b0 = len(V); V += [p, p + dr * .05, tip]; F.append((b0, b0 + 1, b0 + 2))
            b0 = len(V); V += [p - sd * .02, p + sd * .02, nx + sd * .015, nx - sd * .015]; F.append((b0, b0 + 1, b0 + 2, b0 + 3))
            p = nx
    mesh("fronds", V, F, PALM)


# ---------- the 300: every stroke is three parallel bands, one per century ----------
from shapely.geometry import box as rect
from shapely.ops import unary_union
W1, HT, BW, GP = 2.75, 5.6, .27, .10          # digit width, height, band, gap
ST = 3 * BW + 2 * GP


def rr(x0, y0, x1, y1, r): return rect(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, quad_segs=48)


def ring(x0, y0, x1, y1, r, k):
    o = k * (BW + GP); i = o + BW
    return rr(x0 + o, y0 + o, x1 - o, y1 - o, r - o).difference(rr(x0 + i, y0 + i, x1 - i, y1 - i, r - i))


def zero(): return [ring(0, 0, W1, HT, W1 / 2 - .001, k) for k in range(3)]


def three():
    R = 1.36; mid = HT / 2; cut = rect(-9, -9, .10, 99)
    lo = (0 - 1.6, 0, W1, mid + ST / 2); up = (0 - 1.6, mid - ST / 2, W1, HT)
    L = [ring(*lo, R, k).difference(cut) for k in range(3)]
    keep = rr(*lo, R).buffer(GP, quad_segs=32)
    # the middle arm is shorter than the outer two
    L = [g.difference(rect(-9, mid - ST / 2 - .01, .75, mid + ST / 2 + .01)) for g in L]
    return L + [ring(*up, R, k).difference(cut).difference(keep) for k in range(3)]


def solid(polys, x):
    cu = bpy.data.curves.new("d", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = .55; cu.bevel_depth = .035; cu.bevel_resolution = 3; cu.offset = -.035
    for g in polys:
        for q in getattr(g, "geoms", [g]):
            for rg in [q.exterior, *q.interiors]:
                c = list(rg.simplify(.0008).coords)[:-1]
                sp = cu.splines.new("POLY"); sp.points.add(len(c) - 1); sp.use_cyclic_u = True
                for pt, (u, v) in zip(sp.points, c): pt.co = (u, v, 0, 1)
    o = bpy.data.objects.new("d", cu); col.objects.link(o); cu.materials.append(GOLD)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, 0, 0)


SP = .30; X = -(3 * W1 + 2 * SP) / 2
solid(three(), X); solid(zero(), X + W1 + SP); solid(zero(), X + 2 * (W1 + SP))

# ---------- light ----------
def light(kind, loc, tgt, e, c, size=1, sy=None):
    d = bpy.data.lights.new("l", kind); d.energy = e; d.color = lin(c)[:3]
    if kind == "SUN": d.angle = math.radians(size)
    else: d.shape = "RECTANGLE"; d.size = size; d.size_y = sy or size
    o = bpy.data.objects.new("l", d); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


light("SUN", (24, 20, 9), (0, 0, 2), 7, "FFC670", 1.5)               # low sunset sun, behind right as in the photo
light("AREA", (-7, -10, 9), (0, 0, 3), 650, "FFE3B8", 4, 7)
light("AREA", (9, -8, 3), (2, 0, 3), 300, "FFD39A", 3, 8)
light("AREA", (-1, -14, 10), (0, 0, 7), 420, "FFE9C2", 17, 4.5)       # panel mirrored in the upper faces: gives a sheen that falls off downwards
light("AREA", (0, 8, 10), (0, 0, 4), 900, "FFD690", 10, 4)

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
N = lambda k: nt.nodes.new(k); L = nt.links.new
tc = N("ShaderNodeTexCoord"); lp = N("ShaderNodeLightPath"); wo = N("ShaderNodeOutputWorld")
# what the camera sees: luminous halo where the emblem sits
mp = N("ShaderNodeVectorMath"); mp.operation = "SUBTRACT"; mp.inputs[1].default_value = (.5, .80, 0); L(tc.outputs["Window"], mp.inputs[0])
ms = N("ShaderNodeVectorMath"); ms.operation = "MULTIPLY"; ms.inputs[1].default_value = (1, 1.15, 0); L(mp.outputs[0], ms.inputs[0])
ln = N("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L(ms.outputs[0], ln.inputs[0])
rp = N("ShaderNodeValToRGB"); L(ln.outputs["Value"], rp.inputs[0]); e = rp.color_ramp.elements; e.new(.5)
for q, (p, c) in zip(e, [(.12, "FFFAEC"), (.38, "F8E4BA"), (.72, "E8BE86")]): q.position = p; q.color = lin(c)
bg1 = N("ShaderNodeBackground"); L(rp.outputs[0], bg1.inputs[0])
# what lights and reflections see: bright warm sky, dark ground, dim behind the camera
sp = N("ShaderNodeSeparateXYZ"); L(tc.outputs["Generated"], sp.inputs[0])
r2 = N("ShaderNodeValToRGB"); mr = N("ShaderNodeMapRange"); mr.inputs[1].default_value = -1; L(sp.outputs[2], mr.inputs[0]); L(mr.outputs[0], r2.inputs[0])
e = r2.color_ramp.elements; e.new(.5); e.new(.5)
for q, (p, c) in zip(e, [(.40, "2A1C0E"), (.50, "8A6236"), (.60, "F0D3A0"), (1, "8FA0A0")]): q.position = p; q.color = lin(c)
bg2 = N("ShaderNodeBackground"); bg2.inputs[1].default_value = .75; L(r2.outputs[0], bg2.inputs[0])
mx = N("ShaderNodeMixShader"); L(lp.outputs["Is Camera Ray"], mx.inputs[0]); L(bg2.outputs[0], mx.inputs[1]); L(bg1.outputs[0], mx.inputs[2]); L(mx.outputs[0], wo.inputs[0])

# ---------- camera & render ----------
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); col.objects.link(co); sc.camera = co
co.location = (0, -30, -1.5); co.rotation_euler = (math.pi / 2, 0, 0); cam.shift_y = (2.65 + 1.5) / 10.6; cam.clip_end = 1000
cam.sensor_fit = "HORIZONTAL"; cam.sensor_width = 36; cam.lens = 36 * 29.2 / 10.6
r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y, r.resolution_percentage = 2400, 1400, pct
if len(sys.argv) > 5:
    r.use_border = True; r.use_crop_to_border = False
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, float(sys.argv[4]), float(sys.argv[5])
c = sc.cycles; c.device = "CPU"; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 5; c.sample_clamp_indirect = 4
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
r.image_settings.file_format = "PNG"; r.image_settings.color_depth = "16"; r.image_settings.color_mode = "RGBA"; r.film_transparent = True
r.filepath = os.path.abspath(out)
bpy.ops.render.render(write_still=True)
