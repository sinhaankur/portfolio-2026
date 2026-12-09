"""Render a realistic B-DNA pseudo-atom model to SVG (light + dark).

Geometry (Angstrom): rise 3.38/bp, twist 34.3 deg (10.5 bp/turn),
phosphate radius ~8.9, C1' radius ~5.9, minor-groove arc ~140 deg.
"""
import math, json, sys

RISE = 3.38
TWIST = math.radians(34.3)
R_P, R_OP, R_C1 = 8.9, 10.3, 5.9
MINOR = math.radians(140)

SEQ = "GATTACACGTAGCTTAGGCATCGATCCTAGGATCAGT"  # 37 bp, illustrative
SNP_INDEX = 18
COMP = {"A": "T", "T": "A", "G": "C", "C": "G"}
PUR = set("AG")


def atoms():
    out = []
    n = len(SEQ)
    def jit(k):
        return 1.0 + 0.07 * math.sin(k * 12.9898)
    cnt = 0
    for i in range(n):
        phi = i * TWIST
        zc = i * RISE
        b1 = SEQ[i]
        b2 = COMP[b1]
        snp = i == SNP_INDEX
        for s in (0, 1):
            base_th = phi + (0 if s == 0 else MINOR)
            dth = math.radians(-18 if s == 0 else 18)
            dz = 1.45 if s == 0 else -1.45
            thp = base_th + dth
            zp = zc + dz
            out.append((zp, R_P * math.cos(thp), R_P * math.sin(thp), 2.05, "phos", None))
            for k in (-1, 1):
                t2 = thp + math.radians(8 * k)
                out.append((zp + 1.0 * k, R_OP * math.cos(t2), R_OP * math.sin(t2), 1.55, "oxy", None))
            nxt = i + (1 if s == 0 else -1)
            if 0 <= nxt < n:
                phn = nxt * TWIST + (0 if s == 0 else MINOR) + dth
                zpn = nxt * RISE + dz
                for j in range(1, 6):
                    f = j / 6
                    r = R_P - 1.25 * math.sin(math.pi * f)
                    tt = thp + (phn - thp) * f
                    zz = zp + (zpn - zp) * f
                    cnt += 1
                    out.append((zz, r * math.cos(tt), r * math.sin(tt), 1.72 * jit(cnt), "sugar", None))
            for f, r in ((0.4, 7.4), (0.75, 6.6)):
                t3 = thp + (base_th - thp) * f
                z3 = zp + (zc - zp) * f
                cnt += 1
                out.append((z3, r * math.cos(t3), r * math.sin(t3), 1.65 * jit(cnt), "sugar", None))
            out.append((zc, R_C1 * math.cos(base_th), R_C1 * math.sin(base_th), 1.6, "sugar", None))
        a = (R_C1 * math.cos(phi), R_C1 * math.sin(phi))
        b = (R_C1 * math.cos(phi + MINOR), R_C1 * math.sin(phi + MINOR))
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        ml = math.hypot(mx, my) or 1
        px, py = -mx / ml, -my / ml
        split = 0.55 if b1 in PUR else 0.45
        steps = 10
        for k in range(steps):
            t = 0.08 + 0.84 * (k + 0.5) / steps
            first = t < split
            bb = b1 if first else b2
            mat = "snp" if snp else ("pur" if bb in PUR else "pyr")
            wide = bb in PUR
            rows = (0.0, 1.25, 2.4) if wide else (0.0, 1.25)
            bx = a[0] + (b[0] - a[0]) * t
            by = a[1] + (b[1] - a[1]) * t
            for off in rows:
                cnt += 1
                out.append((zc, bx + px * off, by + py * off, 1.62 * jit(cnt), mat, ("snp" if snp else None)))
    return out


THEMES = {
    "light": {
        "bg": (245, 245, 240),
        "fogmax": 0.42,
        "mats": {
            "phos": ((255, 255, 252), (226, 221, 208), (168, 162, 148)),
            "oxy": ((255, 255, 252), (214, 208, 194), (156, 150, 136)),
            "sugar": ((255, 255, 253), (236, 233, 224), (182, 178, 166)),
            "pur": ((150, 146, 136), (78, 75, 69), (36, 35, 32)),
            "pyr": ((180, 176, 166), (112, 108, 100), (58, 56, 52)),
            "snp": ((250, 222, 150), (207, 154, 44), (140, 96, 20)),
        },
        "stroke": (120, 116, 106),
        "shadow": (10, 10, 10, 0.10),
    },
    "dark": {
        "bg": (10, 10, 10),
        "fogmax": 0.55,
        "mats": {
            "phos": ((156, 154, 144), (86, 85, 79), (30, 30, 28)),
            "oxy": ((146, 144, 134), (74, 73, 68), (26, 26, 24)),
            "sugar": ((168, 166, 156), (98, 97, 90), (34, 34, 32)),
            "pur": ((255, 255, 250), (214, 210, 198), (128, 124, 114)),
            "pyr": ((246, 244, 236), (176, 172, 160), (100, 97, 89)),
            "snp": ((255, 234, 170), (233, 181, 69), (150, 104, 24)),
        },
        "stroke": (0, 0, 0),
        "shadow": (0, 0, 0, 0.0),
    },
}

W, H = 1400, 440
BINS = 7


def mix(c, bg, f):
    return tuple(round(c[k] * (1 - f) + bg[k] * f) for k in range(3))


def hexc(c):
    return "#%02x%02x%02x" % c


def render(theme_name):
    th = THEMES[theme_name]
    pts = atoms()
    n = len(SEQ)
    length = (n - 1) * RISE
    # rotate: axis along screen x, tilt around screen-y (yaw) and roll
    yaw = math.radians(9)
    roll = math.radians(-5)
    spin = math.radians(-30)
    scale = 9.6
    fdist = 340.0
    proj = []
    for (ax, y, z, r, mat, tag) in pts:
        # spin around helix axis
        y2 = y * math.cos(spin) - z * math.sin(spin)
        z2 = y * math.sin(spin) + z * math.cos(spin)
        x = ax - length / 2
        # yaw: rotate x/z
        x3 = x * math.cos(yaw) + z2 * math.sin(yaw)
        z3 = -x * math.sin(yaw) + z2 * math.cos(yaw)
        y3 = y2
        # roll in screen plane
        x4 = x3 * math.cos(roll) - y3 * math.sin(roll)
        y4 = x3 * math.sin(roll) + y3 * math.cos(roll)
        p = fdist / (fdist + z3)
        sx = W / 2 + x4 * scale * p
        sy = H / 2 + y4 * scale * p
        proj.append((z3, sx, sy, r * scale * p, mat, tag))
    zs = [p[0] for p in proj]
    zmin, zmax = min(zs), max(zs)
    proj.sort(key=lambda p: -p[0])  # far first
    defs = []
    used = set()
    circles = []
    for (z, sx, sy, rr, mat, tag) in proj:
        d = (z - zmin) / (zmax - zmin)
        b = min(BINS - 1, int(d * BINS))
        key = f"{mat}{b}"
        used.add((mat, b))
        circles.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="{rr:.2f}" fill="url(#{key})"/>')
    for (mat, b) in sorted(used):
        hi, mid, lo = th["mats"][mat]
        f = th["fogmax"] * (b / (BINS - 1)) ** 1.25
        if mat == "snp":
            f *= 0.45
        hi, mid, lo = (mix(c, th["bg"], f) for c in (hi, mid, lo))
        defs.append(
            f'<radialGradient id="{mat}{b}" cx="0.36" cy="0.32" r="0.78">'
            f'<stop offset="0" stop-color="{hexc(hi)}"/>'
            f'<stop offset="0.45" stop-color="{hexc(mid)}"/>'
            f'<stop offset="1" stop-color="{hexc(lo)}"/></radialGradient>'
        )
    shadow = ""
    if th["shadow"][3] > 0:
        r_, g_, b_, a_ = th["shadow"]
        defs.append(
            f'<radialGradient id="cast" cx="0.5" cy="0.5" r="0.5">'
            f'<stop offset="0" stop-color="rgb({r_},{g_},{b_})" stop-opacity="{a_}"/>'
            f'<stop offset="1" stop-color="rgb({r_},{g_},{b_})" stop-opacity="0"/></radialGradient>'
        )
        shadow = f'<ellipse cx="{W/2}" cy="{H-34}" rx="{W*0.42}" ry="22" fill="url(#cast)"/>'
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
        f'<defs>{"".join(defs)}</defs>{shadow}<g>{"".join(circles)}</g></svg>'
    )
    return svg, proj


def landmarks():
    """Screen positions (fractions of W/H) for teaching labels."""
    _, proj = render("light")
    snp = [p for p in proj if p[5] == "snp"]
    sx = sum(p[1] for p in snp) / len(snp)
    sy = sum(p[2] for p in snp) / len(snp)
    turn_px = 10.5 * RISE * 9.6 * math.cos(math.radians(9)) * math.cos(math.radians(5))
    return {"snp": [round(sx / W, 4), round(sy / H, 4)], "turn_px": round(turn_px, 1)}


if __name__ == "__main__":
    outdir = sys.argv[1]
    for t in ("light", "dark"):
        svg, _ = render(t)
        with open(f"{outdir}/helix-{t}.svg", "w") as fh:
            fh.write(svg)
        print(t, len(svg))
    print(json.dumps(landmarks()))
