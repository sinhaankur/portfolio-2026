"""Seamless, side-on B-DNA strip for a CSS screw-drift loop.

A helix rotating about its axis looks identical to one translating along it,
so translating this strip by exactly one period reads as a slow rotation.
Period = 21 bp = exactly two turns (twist 360/10.5 deg). Strip = 4 periods.
"""
import math, sys
sys.path.insert(0, ".")
import helix as H

H.TWIST = math.radians(360 / 10.5)
PERIOD_BP = 21
SEQ21 = "GATTACACGTAGCTTAGGCAT"
SCALE = 9.0
P_PX = PERIOD_BP * H.RISE * SCALE
W = round(4 * P_PX)
HGT = 250


def strip(theme):
    th = H.THEMES[theme]
    H.SEQ = "".join(SEQ21[i % PERIOD_BP] for i in range(-6, 4 * PERIOD_BP + 6))
    H.SNP_INDEX = -999
    pts = H.atoms()
    spin = math.radians(-30)
    proj = []
    for (ax, y, z, r, mat, tag) in pts:
        y2 = y * math.cos(spin) - z * math.sin(spin)
        z2 = y * math.sin(spin) + z * math.cos(spin)
        x = (ax - 6 * H.RISE) * SCALE  # index 6 in SEQ == strip x = 0
        sx = x
        sy = HGT / 2 + y2 * SCALE
        if sx < -30 or sx > W + 30:
            continue
        proj.append((z2, sx, sy, r * SCALE, mat))
    zs = [p[0] for p in proj]
    zmin, zmax = min(zs), max(zs)
    proj.sort(key=lambda p: -p[0])
    used, circles, defs = set(), [], []
    for (z, sx, sy, rr, mat) in proj:
        d = (z - zmin) / (zmax - zmin)
        b = min(H.BINS - 1, int(d * H.BINS))
        used.add((mat, b))
        circles.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="{rr:.2f}" fill="url(#{mat}{b})"/>')
    for (mat, b) in sorted(used):
        hi, mid, lo = th["mats"][mat]
        f = th["fogmax"] * (b / (H.BINS - 1)) ** 1.25
        hi, mid, lo = (H.mix(c, th["bg"], f) for c in (hi, mid, lo))
        defs.append(f'<radialGradient id="{mat}{b}" cx="0.36" cy="0.32" r="0.78"><stop offset="0" stop-color="{H.hexc(hi)}"/>'
                    f'<stop offset="0.45" stop-color="{H.hexc(mid)}"/><stop offset="1" stop-color="{H.hexc(lo)}"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {HGT}" width="{W}" height="{HGT}">'
            f'<defs>{"".join(defs)}</defs><g>{"".join(circles)}</g></svg>')


if __name__ == "__main__":
    for t in ("light", "dark"):
        s = strip(t)
        open(f"../assets/strip-{t}.svg", "w").write(s)
        print(t, len(s), W, HGT, round(P_PX, 2))
