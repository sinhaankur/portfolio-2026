"""Expand theme tokens in artboard templates -> light + dark .dc.html files."""
import re, sys, json, os

ASSETS = {
    "light": {"HELIX": "/_blob/9ef09688019e729501a61c32e8a78ba6", "GLOBE": "/_blob/5eb8330a6ab917a85d0736e0edefda1a", "STRIP": "/_blob/4b97ef7c16127261e6db6f3f3da6d571", "STRIPA": "/_blob/8e96e1f29a4ba5c659b8e5c5c6096ade"},
    "dark": {"HELIX": "/_blob/bff8e7ef358a044486ef862e4b3429fc", "GLOBE": "/_blob/fa7945ad6433633872cb7466a80e3d4c", "STRIP": "/_blob/9fd2e989f34e31dc870b6c991d05c86f", "STRIPA": "/_blob/52dd4884d4684969c09dac8b47684aea"},
}

BASE = {
    "SERIF": "'Fraunces', Georgia, 'Times New Roman', serif",
    "SANS": "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
    "MONO": "'JetBrains Mono', ui-monospace, Menlo, monospace",
    "EYEBROW": "font-family: %%MONO%%; font-size: 11px; font-weight: 400; letter-spacing: 0.16em; text-transform: uppercase; color: %%MUTED%%; line-height: 1.3",
    "H": "margin: 0; font-family: %%SERIF%%; font-weight: 300; letter-spacing: -0.02em; color: %%INK%%",
    "P": "margin: 0; font-size: 14px; line-height: 1.6; color: %%INK2%%; text-wrap: pretty",
    "MONOS": "font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.04em; color: %%INK2%%",
    "CARD": "border: 1px solid %%LINE%%; border-radius: 20px; background: %%FILL%%; box-sizing: border-box",
    "GHOST": "height: 44px; padding: 0 16px; display: inline-flex; align-items: center; gap: 8px; border: 1px solid %%LINE%%; border-radius: 999px; background: transparent; color: %%INK%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer; white-space: nowrap",
    "LINK": "display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: %%ACCINK%%; text-decoration: none",
    "CHIP": "display: inline-flex; align-items: center; height: 24px; padding: 0 10px; border-radius: 999px; border: 1px solid %%LINE%%; background: %%BG%%; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: %%INK2%%; white-space: nowrap",
    "WRAP": "max-width: 1200px; margin: 0 auto; padding-left: 40px; padding-right: 40px; box-sizing: border-box",
}

THEMES = {
    "light": dict(BG="#f5f5f0", INK="#0a0a0a", INK2="#4a4a45", MUTED="#66665f", LINE="#dcdcd5", LINE2="#c6c6be",
                  FILL="#efefe8", FILL2="#e6e6de", RAISED="#fafaf7", ACC="#cf9a2c", ACCINK="#7f5a10",
                  ACCSOFT="#f0e4c7", ONACC="#0a0a0a", DOTOFF="#d0d0c8", SWEEP="rgba(207,154,44,0.22)", RED="#b8402c", GREEN="#5aa856", THEME="Light"),
    "dark": dict(BG="#0a0a0a", INK="#f5f5f0", INK2="#b4b4ac", MUTED="#8f8f88", LINE="#262624", LINE2="#3a3a35",
                 FILL="#111110", FILL2="#1a1a18", RAISED="#0f0f0e", ACC="#e9b545", ACCINK="#e9b545",
                 ACCSOFT="#2a2110", ONACC="#0a0a0a", DOTOFF="#33332f", SWEEP="rgba(233,181,69,0.20)", RED="#b8402c", GREEN="#6bbf5f", THEME="Dark"),
}

ICONS = {
    "play": '<polygon points="6 3 20 12 6 21 6 3"/>',
    "droplet": '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    "scissors": '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
    "flask": '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
    "pill": '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "scale": '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    "microscope": '<path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>',
    "stetho": '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    "arrowd": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    "dna": '<path d="m10 16 1.5 1.5"/><path d="m14 8-1.5-1.5"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="m16.5 10.5 1 1"/><path d="m17 6-2.891-2.891"/><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="m20 9 .891.891"/><path d="M3.109 14.109 4 15"/><path d="m6.5 12.5 1 1"/><path d="m7 18 2.891 2.891"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/>',
    "shield": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "upload": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
    "globe": '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    "sparkles": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    "cpu": '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    "file": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    "share": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98"/><path d="M15.41 6.51l-6.82 3.98"/>',
    "arrowur": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    "arrowr": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrowl": '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    "trash": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    "rotate": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    "book": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "database": '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    "lock": '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "eye": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "minus": '<path d="M5 12h14"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "pause": '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    "activity": '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
}


def close_svg(s):
    return re.sub(r"<(path|circle|rect|ellipse|line|polyline)([^>]*?)/>", r"<\1\2></\1>", s)


def icon(name, size, color):
    body = close_svg(ICONS[name])
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
            f'style="flex: none; color: %%{color}%%">{body}</svg>')


def ev(n):
    dots = "".join(
        f'<span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: {"%%INK%%" if i < n else "%%DOTOFF%%"}; animation-delay: {300 + i * 90}ms"></span>'
        for i in range(3))
    label = {3: "Strong", 2: "Moderate", 1: "Early"}[n]
    return (f'<span style="display: inline-flex; align-items: center; gap: 8px"><span style="font-family: %%MONO%%; font-size: 10px; '
            f'letter-spacing: 0.12em; text-transform: uppercase; color: %%MUTED%%">{label}</span>'
            f'<span aria-label="{label} evidence" style="display: inline-flex; gap: 4px">{dots}</span></span>')


L2SETS = {
    0: ["At a glance", "Your plan", "Build type", "Traits", "You vs. average", "Origins"],
    1: ["How the engine works", "How DNA works", "Evolution", "Inheritance", "The helix", "Sources &amp; study material"],
}


def shell(l1, l2):
    l1 = int(l1); l2 = int(l2)
    tabs = []
    for i, (num, label, sub) in enumerate((("01", "Your DNA analysis", "What your file says"),
                                           ("02", "How DNA works &amp; sources", "How it works · where it comes from"))):
        on = i == l1
        tabs.append(
            f'<button{" aria-current=\"page\"" if on else ""} class="tab ghost" style="display: inline-flex; align-items: center; gap: 14px; min-height: 64px; '
            f'padding: 0 22px 0 18px; border: 1px solid {"%%LINE%%" if on else "transparent"}; border-radius: 18px; '
            f'background: {"%%FILL%%" if on else "transparent"}; color: {"%%INK%%" if on else "%%INK2%%"}; cursor: pointer; text-align: left">'
            f'<span style="font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; color: {"%%ACCINK%%" if on else "%%MUTED%%"}">{num}</span>'
            f'<span style="display: flex; flex-direction: column; gap: 2px"><span style="font-family: %%SERIF%%; font-weight: 300; font-size: 22px; line-height: 1.15; letter-spacing: -0.01em">{label}</span>'
            f'<span style="font-family: %%SANS%%; font-size: 12px; color: %%MUTED%%">{sub}</span></span></button>')
    subs = []
    for j, label in enumerate(L2SETS[l1]):
        on = j == l2
        subs.append(
            f'<button{" aria-current=\"page\"" if on else ""} class="tab uline{" on" if on else ""}" style="height: 48px; padding: 0; background: none; border: 0; '
            f'font-family: %%SANS%%; font-size: 14px; font-weight: {"500" if on else "400"}; color: {"%%INK%%" if on else "%%INK2%%"}; cursor: pointer; white-space: nowrap">{label}</button>')
    if l1 == 0:
        subs.append(f'<a href="#" class="nudge" style="display: inline-flex; align-items: center; gap: 4px; height: 48px; font-size: 14px; color: %%INK2%%; white-space: nowrap">DNA tools {icon("arrowur", 14, "INK2")}</a>')
    return f'''<header style="border-bottom: 1px solid %%LINE%%">
<div style="%%WRAP%%; padding-top: 10px; padding-bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap">
<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap">
<a href="#" style="display: flex; align-items: center; gap: 10px; color: %%INK%%; text-decoration: none">{icon("dna", 20, "INK")}<span style="font-family: %%SERIF%%; font-weight: 300; font-size: 20px; letter-spacing: -0.01em">Read your DNA</span></a>
<span style="width: 1px; height: 18px; background: %%LINE2%%"></span>
<span style="%%EYEBROW%%">MyHeritage file · 612,339 lines · read just now</span>
</div>
<div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
<span title="Everything runs in this tab. Nothing is uploaded." style="display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-radius: 999px; background: %%ACCSOFT%%; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: %%INK%%"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; color: %%ACC%%"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path class="draw" d="m9 12 2 2 4-4"></path></svg>On-device</span>
<span style="width: 1px; height: 18px; background: %%LINE%%; margin: 0 4px"></span>
<button class="ghost" title="Forget the file and every result in this tab" style="%%GHOST%%">{icon("trash", 15, "INK2")}Clear genome</button>
<button class="quiet" title="Remove cached map data and lesson progress from this browser" style="height: 44px; padding: 0 12px; border: 0; background: transparent; color: %%INK2%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px">{icon("rotate", 15, "INK2")}Clear cache</button>
</div>
</div>
</header>
<div style="%%WRAP%%; padding-top: 24px">
<nav aria-label="Sections" style="display: flex; gap: 8px; flex-wrap: wrap">{"".join(tabs)}</nav>
<nav aria-label="Views" style="margin-top: 16px; border-bottom: 1px solid %%LINE%%; display: flex; column-gap: 28px; flex-wrap: wrap">{"".join(subs)}</nav>
</div>'''


# chromosome lengths / centromeres (Mb, GRCh38, rounded)
CHR = [("1", 248, 123), ("2", 242, 93), ("3", 198, 91), ("4", 190, 50), ("5", 181, 48), ("6", 171, 59), ("7", 159, 60),
       ("8", 145, 45), ("9", 138, 43), ("10", 134, 40), ("11", 135, 53), ("12", 133, 35), ("13", 114, 17), ("14", 107, 17),
       ("15", 102, 19), ("16", 90, 36), ("17", 83, 24), ("18", 80, 17), ("19", 59, 26), ("20", 64, 28), ("21", 47, 12),
       ("22", 51, 15), ("X", 156, 60)]
# (chr, Mb, rsid, gene, status) status: r=read, m=missing, h=highlight
MARKERS = [
    ("1", 11.8, "rs1801133", "MTHFR", "r"), ("1", 161.2, "rs5082", "APOA2", "r"), ("1", 248.0, "rs4481887", "OR2M7", "r"),
    ("2", 108.9, "rs3827760", "EDAR", "r"), ("2", 135.9, "rs4988235", "MCM6", "h"),
    ("3", 8.8, "rs53576", "OXTR", "r"), ("3", 12.4, "rs1801282", "PPARG", "r"),
    ("4", 23.8, "rs8192678", "PPARGC1A", "r"), ("4", 55.4, "rs1801260", "CLOCK", "m"), ("4", 71.7, "rs2282679", "GC", "r"), ("4", 99.3, "rs1229984", "ADH1B", "r"),
    ("5", 34.0, "rs16891982", "SLC45A2", "r"), ("5", 148.8, "rs1042713", "ADRB2", "r"),
    ("6", 0.4, "rs12203592", "IRF4", "r"), ("6", 154.1, "rs1799971", "OPRM1", "r"),
    ("7", 22.7, "rs1800795", "IL6", "r"), ("7", 141.9, "rs713598", "TAS2R38", "r"),
    ("8", 38.0, "rs4994", "ADRB3", "r"), ("8", 18.4, "rs1801280", "NAT2", "r"),
    ("9", 133.3, "rs8176719", "ABO", "r"),
    ("10", 94.8, "rs4244285", "CYP2C19", "r"),
    ("11", 6.9, "rs72921001", "OR6A2", "m"), ("11", 14.9, "rs10741657", "CYP2R1", "r"), ("11", 27.7, "rs6265", "BDNF", "r"),
    ("11", 61.8, "rs174537", "FADS1", "r"), ("11", 66.6, "rs1815739", "ACTN3", "r"), ("11", 71.4, "rs12785878", "DHCR7", "r"), ("11", 113.4, "rs1800497", "ANKK1", "r"),
    ("12", 47.9, "rs2228570", "VDR", "r"), ("12", 111.8, "rs671", "ALDH2", "r"),
    ("13", 28.0, "rs9536314", "KL", "r"),
    ("15", 28.1, "rs12913832", "HERC2", "r"), ("15", 48.1, "rs1426654", "SLC24A5", "r"), ("15", 74.7, "rs762551", "CYP1A2", "r"),
    ("16", 48.2, "rs17822931", "ABCC11", "r"), ("16", 53.8, "rs9939609", "FTO", "r"), ("16", 89.9, "rs1805007", "MC1R", "r"),
    ("17", 63.5, "rs4343", "ACE", "r"),
    ("18", 60.2, "rs17782313", "MC4R", "r"),
    ("19", 40.9, "rs1801272", "CYP2A6", "r"),
    ("22", 19.96, "rs4680", "COMT", "r"),
]
SCALE = 0.6


def chroms():
    cols = []
    k = [0]
    def dl():
        k[0] += 1
        return f"animation-delay: {200 + k[0] * 28}ms"
    for name, ln, cen in CHR:
        h = round(ln * SCALE)
        p = round(cen * SCALE) - 2
        dots = []
        for (c, mb, rs, gene, st) in MARKERS:
            if c != name:
                continue
            y = round(mb * SCALE)
            if st == "h":
                dots.append(f'<span class="pulse" style="position: absolute; left: 50%; top: {y}px; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box; opacity: 0.5"></span>')
                dots.append(f'<span class="pop" title="{rs} · {gene}" style="position: absolute; left: 50%; top: {y}px; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: %%ACC%%; {dl()}"></span>')
            elif st == "m":
                dots.append(f'<span class="pop" title="{rs} · {gene} — not on your chip" style="{dl()}; position: absolute; left: 50%; top: {y}px; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; background: %%BG%%; border: 1.5px solid %%INK2%%; box-sizing: border-box"></span>')
            else:
                dots.append(f'<span class="pop" title="{rs} · {gene}" style="{dl()}; position: absolute; left: 50%; top: {y}px; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: %%INK%%"></span>')
        cols.append(
            f'<div style="display: flex; flex-direction: column; align-items: center; gap: 10px">'
            f'<div style="position: relative; width: 12px; height: {h}px; display: flex; flex-direction: column; gap: 4px">'
            f'<div style="height: {p}px; flex: none; border-radius: 6px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box"></div>'
            f'<div style="flex: 1; border-radius: 6px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box"></div>'
            f'{"".join(dots)}</div>'
            f'<span style="font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">{name}</span></div>')
    return "".join(cols)


HELMET = '''<helmet>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap" rel="stylesheet">
<style>
body{margin:0;background:%%BG%%}
a{color:%%ACCINK%%;text-decoration:none}a:hover{color:%%INK%%}
button{font:inherit}
:focus-visible{outline:2px solid %%ACC%%;outline-offset:3px;border-radius:10px}
.rise{animation:rise .6s cubic-bezier(0.16,1,0.3,1) both}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.lift{transition:transform .5s cubic-bezier(0.16,1,0.3,1),border-color .3s,background-color .3s}
.lift:hover{transform:translateY(-3px);border-color:%%LINE2%%}
.nudge svg{transition:transform .35s cubic-bezier(0.16,1,0.3,1)}
.nudge:hover svg{transform:translate(2px,-2px)}
.nudge-r svg{transition:transform .35s cubic-bezier(0.16,1,0.3,1)}
.nudge-r:hover svg{transform:translateX(3px)}
.cta{transition:transform .2s cubic-bezier(0.16,1,0.3,1),filter .25s,box-shadow .4s}
.cta:hover{filter:brightness(1.05);box-shadow:0 0 0 6px %%ACCSOFT%%}
.cta:active,.ghost:active,.chip:active{transform:scale(.97)}
.ghost{transition:background-color .25s,border-color .25s,transform .2s cubic-bezier(0.16,1,0.3,1)}
.ghost:hover{background:%%FILL%%;border-color:%%LINE2%%}
.quiet:hover{color:%%INK%%}
.tab{transition:color .25s}
.tab:hover{color:%%INK%%}
.uline{position:relative}
.uline::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:2px;background:%%ACC%%;transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(0.16,1,0.3,1)}
.uline:hover::after{transform:scaleX(.3)}
.uline.on::after{transform:scaleX(1);animation:grow .7s cubic-bezier(0.16,1,0.3,1) .25s both}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.dot{animation:dotin .5s cubic-bezier(0.16,1,0.3,1) both}
@keyframes dotin{from{transform:scale(0)}to{transform:scale(1)}}
.pop{animation:pop .55s cubic-bezier(.34,1.56,.64,1) both}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
.pulse{animation:pulse 2.8s cubic-bezier(0.16,1,0.3,1) infinite}
@keyframes pulse{0%{transform:scale(.6);opacity:.8}100%{transform:scale(1.9);opacity:0}}
.ring{transform-box:fill-box;transform-origin:center}
.drift{animation:drift 18s linear infinite;will-change:transform}
.drift-slow{animation:drift 52s linear infinite;will-change:transform}
.glow{animation:glow 3.2s ease-in-out infinite}
@keyframes glow{50%{box-shadow:0 0 0 5px %%ACCSOFT%%}}
.wipe{animation:wipe 1.8s cubic-bezier(0.16,1,0.3,1) .15s both}
@keyframes wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.sweep{animation:sweep 7s cubic-bezier(0.45,0,0.55,1) infinite}
@keyframes sweep{0%{transform:translateX(-30%);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translateX(1150%);opacity:0}}
.fillup{transform-origin:bottom;animation:fillup 1.8s cubic-bezier(0.16,1,0.3,1) .2s both}
@keyframes fillup{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.bubble{animation:bubble 3.2s ease-in infinite}
@keyframes bubble{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-110px);opacity:0}}
.burst{animation:burst 1.2s cubic-bezier(0.16,1,0.3,1) both}
@keyframes burst{0%{transform:scale(1);opacity:1}60%{opacity:.6}100%{transform:scale(1.5);opacity:0}}
.unfurl{stroke-dasharray:160;animation:unfurl 1.6s cubic-bezier(0.16,1,0.3,1) both}
@keyframes unfurl{from{stroke-dashoffset:160;opacity:0}to{stroke-dashoffset:0;opacity:1}}
.scatter{animation:scatter 1.4s cubic-bezier(0.16,1,0.3,1) both}
@keyframes scatter{from{transform:translate(0,0);opacity:1}to{transform:translate(var(--dx),var(--dy));opacity:0}}
.upward{animation:upward 2.2s cubic-bezier(0.16,1,0.3,1) both}
@keyframes upward{from{transform:translateY(34px);opacity:0}to{transform:none;opacity:1}}
.dock{animation:dock 1.6s cubic-bezier(0.16,1,0.3,1) both}
@keyframes dock{from{transform:translateY(-70px);opacity:0}to{transform:none;opacity:1}}
.gap{animation:gap 1.2s cubic-bezier(0.16,1,0.3,1) both}
@keyframes gap{from{transform:translateX(var(--sx))}to{transform:none}}
.lin{transform-origin:left;animation:lin linear both}
@keyframes lin{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.tick{animation:tick .45s cubic-bezier(0.16,1,0.3,1) both}
@keyframes tick{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-25%)}}
.march{animation:march 2.6s linear infinite}
@keyframes march{to{stroke-dashoffset:-26}}
.fill{transform-origin:left;animation:fill 1.6s cubic-bezier(0.16,1,0.3,1) .3s both}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.scan{animation:scan 2.4s cubic-bezier(0.45,0,0.55,1) infinite}
@keyframes scan{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
.draw{stroke-dasharray:30;animation:draw .9s cubic-bezier(0.16,1,0.3,1) .5s both}
@keyframes draw{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
.breathe{animation:breathe 4s ease-in-out infinite}
@keyframes breathe{50%{opacity:.45}}
.float{animation:float 8s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-6px)}}
.chip{transition:background-color .25s,color .25s,border-color .25s,transform .2s cubic-bezier(0.16,1,0.3,1)}
.chip:hover{border-color:%%LINE2%%}
.row{transition:background-color .3s}
.row:hover{background:%%FILL%%}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</helmet>'''


DEFAULT_SCRIPT = """class Component extends DCLogic {
  renderVals() {
    return {};
  }
}"""


def wrap(title, body, w, h, script=None):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
{HELMET}
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
{script or DEFAULT_SCRIPT}
</script>
</body>
</html>
'''


GLOBE = json.loads(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "globe.json")).read().strip().splitlines()[-1])


SEQ21 = "GATTACACGTAGCTTAGGCAT"


def drift(pct, cap):
    """Animated helix strip.
    cap 0 plain · 1 reading window (amber copy clipped to a capsule, glow) ·
    2 hero (window + faint parallax helix behind + entrance wipe + letter row) ·
    3 window + letter row.  Every moving layer shares the same 18s screw-drift,
    so the amber copy and the letters stay locked to the base pairs."""
    pct = int(pct)
    win = cap in ("1", "2", "3")
    letters = cap in ("2", "3")
    mask = ('-webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%); '
            'mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)')
    clip = "clip-path: inset(0 calc(50% - 15px) 0 calc(50% - 15px))"
    parts = []
    if cap == "2":
        back = round(pct * 0.46)
        parts.append(f'<div style="position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-58%); opacity: 0.16; filter: blur(0.6px)">'
                     f'<div class="drift-slow" style="width: {back}%"><img src="%%STRIP%%" alt="" style="display: block; width: 100%; height: auto"></div></div>')
    parts.append(f'<div class="drift" style="position: relative; width: {pct}%"><img src="%%STRIP%%" alt="" style="display: block; width: 100%; height: auto"></div>')
    if win:
        parts.append(f'<div style="position: absolute; left: 0; right: 0; top: 0; height: auto; {clip}">'
                     f'<div class="drift" style="width: {pct}%"><img src="%%STRIPA%%" alt="" style="display: block; width: 100%; height: auto"></div></div>')
    if letters:
        def row(color, extra):
            spans = "".join(
                f'<span style="position: absolute; left: {k * 100 / 84:.4f}%; top: 0; width: 20px; margin-left: -10px; text-align: center">{SEQ21[k % 21]}</span>'
                for k in range(84))
            return (f'<div class="drift" style="position: relative; width: {pct}%; height: 20px; font-family: %%MONO%%; font-size: 11px; line-height: 20px; color: {color}{extra}">{spans}</div>')
        parts.append(f'<div style="position: relative; margin-top: 8px; padding-bottom: 2px">{row("%%MUTED%%", "")}'
                     f'<div style="position: absolute; inset: 0; {clip}">{row("%%ACCINK%%", "; font-weight: 500")}</div></div>')
    if win:
        bottom = "36px" if letters else "4%"
        parts.append(f'<span class="glow" style="position: absolute; left: 50%; top: 4%; bottom: {bottom}; width: 30px; margin-left: -15px; '
                     f'border: 1px solid %%ACC%%; border-radius: 15px; box-sizing: border-box"></span>')
        if letters:
            parts.append('<span style="position: absolute; left: 50%; bottom: 0; width: 30px; height: 24px; margin-left: -15px; '
                         'border: 1px solid %%ACC%%; border-radius: 8px; box-sizing: border-box"></span>')
    wipe = ' class="wipe"' if cap == "2" else ""
    return (f'<div aria-hidden="true"{wipe} style="position: relative; overflow: hidden; {mask}">' + "".join(parts) + '</div>')


def expand(text, theme):
    toks = dict(BASE); toks.update(THEMES[theme]); toks.update(ASSETS[theme])
    for i, r in enumerate(GLOBE["routes"]):
        toks[f"ROUTE{i}"] = r
    text = re.sub(r"%%SHELL:(\d):(\d)%%", lambda m: shell(m.group(1), m.group(2)), text)
    text = re.sub(r"%%DRIFT:(\d+):(\d)%%", lambda m: drift(m.group(1), m.group(2)), text)
    text = text.replace("%%CHROMS%%", chroms())
    text = re.sub(r"%%EV:(\d)%%", lambda m: ev(int(m.group(1))), text)
    text = re.sub(r"%%I:(\w+):(\d+):(\w+)%%", lambda m: icon(m.group(1), m.group(2), m.group(3)), text)
    for _ in range(4):
        text = re.sub(r"%%([A-Z0-9]+)%%", lambda m: toks.get(m.group(1), m.group(0)), text)
    left = re.findall(r"%%[^%]+%%", text)
    if left:
        raise SystemExit(f"unexpanded tokens: {set(left)}")
    return text


if __name__ == "__main__":
    # usage: build.py template stem title w h
    tpl, stem, title, w, h = sys.argv[1:6]
    src = open(tpl).read()
    script = None
    if "\n---SCRIPT---\n" in src:
        src, script = src.split("\n---SCRIPT---\n", 1)
    out = "../project"
    os.makedirs(out, exist_ok=True)
    for theme, name in (("light", stem), ("dark", stem + "Dark" if stem != "Main" else "LandingDark")):
        body = expand(src, theme)
        doc = wrap(f"{title} — {THEMES[theme]['THEME']}", body, w, h, script)
        open(f"{out}/{name}.dc.html", "w").write(doc)
        print(name, len(doc))
