"""Amber 'reading window' variant of the seamless strip: same geometry, bases lit amber."""
import copy, sys
sys.path.insert(0, ".")
import helix as H
import helix_strip as S

AMBER = {
    "light": {
        "phos": ((255, 250, 236), (232, 214, 172), (176, 146, 86)),
        "oxy": ((255, 250, 236), (224, 204, 160), (166, 136, 78)),
        "sugar": ((255, 252, 240), (240, 226, 190), (190, 160, 100)),
        "pur": ((246, 196, 92), (186, 128, 22), (104, 70, 10)),
        "pyr": ((250, 214, 132), (207, 154, 44), (132, 92, 18)),
    },
    "dark": {
        "phos": ((190, 160, 96), (110, 88, 42), (40, 32, 14)),
        "oxy": ((180, 150, 88), (98, 78, 36), (34, 28, 12)),
        "sugar": ((204, 174, 108), (124, 100, 50), (44, 36, 16)),
        "pur": ((255, 236, 176), (240, 190, 84), (150, 104, 24)),
        "pyr": ((255, 230, 160), (222, 172, 64), (130, 90, 20)),
    },
}

if __name__ == "__main__":
    base = copy.deepcopy(H.THEMES)
    for t in ("light", "dark"):
        H.THEMES = copy.deepcopy(base)
        H.THEMES[t]["mats"].update(AMBER[t])
        s = S.strip(t)
        open(f"../assets/strip-amber-{t}.svg", "w").write(s)
        print(t, len(s))
