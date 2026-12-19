"""Turn levels.json into drawing specs (pixel space) for the Figma map frames.
Pixel mapping (also documented in docs/FIGMA.md):
  frame 1280 x 900, header 0..90, U = 54 px per world unit,
  origin (0,0) at (OX, OY) = (150, 660); y=10 -> 120 px, y=-3 -> 822 px.
"""
import json, math, sys
import numpy as np

ns = {"__name__": "geom"}
src = open("scripts/build_levels.py").read()
exec(src, ns)
L = ns["L"]; simulate = ns["simulate"]; wind_fn = ns["wind_fn"]

U, OX, OY = 54, 150, 660
def px(x, y): return (OX + x*U, OY - y*U)

levels_json = json.load(open("src/levels/levels.json"))["levels"]
by_id = {l["id"]: l for l in levels_json}

# python callables for solutions (same as build_levels)
pyf = {l["name"]: l["py"] for l in L}   # keyed by name: ids are renumbered by build_levels.main()
fb = by_id["4-5"]["solution"]  # "0.02x^2 + bx"
b = float(fb.split("+")[1].replace("x", ""))
pyf["The Final Toilet"] = lambda x, b=b: 0.02*x**2 + b*x

def stream_points(lid):
    lv = dict(by_id[lid]); lv.setdefault("modifiers", {})
    f = pyf[lv["name"]]
    DX = 0.005
    mods = lv["modifiers"]; wind = wind_fn(lv)
    xs = np.arange(0, 60, DX); ys = f(xs) + wind(xs)
    M = mods.get("mirrorX")
    X = np.where(xs <= M, xs, 2*M - xs) if M is not None else xs
    res = simulate(lv, f)
    assert res[0] == "win", (lid, res)
    target_len = res[2]
    pts = [(X[0], ys[0])]; length = 0.0; last = 0.0
    for i in range(1, len(xs)):
        length += math.hypot(X[i]-X[i-1], ys[i]-ys[i-1])
        if length - last >= 0.12 or length >= target_len:
            pts.append((X[i], ys[i])); last = length
        if length >= target_len: break
    # extend a little into the target so the stream visibly enters it
    return [px(x, y) for x, y in pts]

NAVY = "#1D3557"
def rect_svg(o):
    x1, ytop = px(o["x1"], o["y2"]); x2, ybot = px(o["x2"], o["y1"])
    w, h = x2-x1, ybot-ytop
    s = o["sprite"]; parts = []
    def R(x, y, ww, hh, fill, rx=0, stroke=True, op=1):
        st = f' stroke="{NAVY}" stroke-width="3"' if stroke else ""
        return f'<rect x="{x:.1f}" y="{y:.1f}" width="{ww:.1f}" height="{hh:.1f}" rx="{rx}" fill="{fill}" fill-opacity="{op}"{st}/>'
    if s == "crates":
        parts.append(R(0, 0, w, h, "#E5484D", 6))
        rows = max(1, round(h/U)); cols = max(1, round(w/(1.4*U)))
        cw, ch = w/cols, h/rows
        for r in range(rows):
            for c in range(cols):
                parts.append(R(c*cw+3, r*ch+3, cw-6, ch-6, "#FF6B6B", 5))
                parts.append(R(c*cw+cw*0.28, r*ch+ch*0.35, cw*0.44, ch*0.2, "#8E2C3A", 4, False))
    elif s == "awning":
        n = max(2, int(w/(0.5*U)))
        sw = w/n
        for k in range(n):
            parts.append(R(k*sw, 0, sw, h, "#FF6B6B" if k % 2 == 0 else "#FFFBEE", 0, False))
        parts.append(R(0, 0, w, h, "none", 4))
    elif s in ("stall",):
        parts.append(R(0, 0, w, h, "#BFD7EA", 4))
        parts.append(R(w*0.25, 6, w*0.5, max(4, h-12), "#A7C5DD", 3, False))
    elif s == "glass":
        parts.append(R(0, 0, w, h, "#BDEBF5", 3, True, 0.75))
        parts.append(f'<path d="M{w*0.3:.1f} 10 L{w*0.3:.1f} {h-10:.1f}" stroke="#FFFFFF" stroke-width="3"/>')
    elif s in ("shelf", "counter"):
        parts.append(R(0, 0, w, h, "#B07A4A", 4))
        parts.append(R(0, 0, w, min(h, 10), "#8A5A33", 4, False))
    elif s == "pipe":
        parts.append(R(0, 0, w, h, "#9AA7B5", h/2))
    elif s == "bush":
        parts.append(R(0, h*0.15, w, h*0.85, "#5DBB63", 18))
        n = max(2, int(w/(0.6*U)))
        for k in range(n+1):
            cx = k*w/n; parts.append(f'<circle cx="{cx:.1f}" cy="{h*0.18:.1f}" r="{w/n*0.7:.1f}" fill="#6FCF6F" stroke="{NAVY}" stroke-width="3"/>')
    elif s == "branch":
        parts.append(R(w*0.35, 0, w*0.3, h, "#8A5A33", 4))
        for k in range(3):
            parts.append(f'<circle cx="{w*(0.2+0.3*k):.1f}" cy="{h-18:.1f}" r="{w*0.28:.1f}" fill="#5DBB63" stroke="{NAVY}" stroke-width="3"/>')
    elif s == "pole":
        parts.append(R(0, 0, w, h, "#FFFBEE", 4))
        band = 0.5*U; k = 0; y = 0
        while y < h:
            if k % 2 == 0: parts.append(R(1.5, y, w-3, min(band, h-y), "#FF6B6B", 0, False))
            y += band; k += 1
        parts.append(R(0, 0, w, h, "none", 4))
    elif s == "gate":
        parts.append(R(0, 0, w, h, "#2EC4B6", 4))
        parts.append(R(w*0.3, 0, w*0.4, h, "#25A99D", 0, False))
    elif s == "wall":
        parts.append(R(0, 0, w, h, "#C8553D", 4))
        bh = 0.4*U; r = 0; y = bh
        while y < h:
            parts.append(f'<path d="M0 {y:.1f} H{w:.1f}" stroke="#8E3A2A" stroke-width="2"/>')
            off = 0 if r % 2 == 0 else 0.6*U
            xx = off + 1.2*U
            while xx < w:
                parts.append(f'<path d="M{xx:.1f} {y-bh:.1f} V{y:.1f}" stroke="#8E3A2A" stroke-width="2"/>'); xx += 1.2*U
            y += bh; r += 1
        parts.append(R(0, 0, w, h, "none", 4))
    elif s == "barrier":
        n = max(2, int(w/(0.25*U)))
        for k in range(n): parts.append(R(k*w/n, 0, w/n, h, "#FFD52E" if k % 2 == 0 else "#1D3557", 0, False))
        parts.append(R(0, 0, w, h, "none", 4))
    elif s == "fan":
        parts.append(R(w/2-4, 0, 8, h-26, "#9AA7B5", 2))
        parts.append(f'<ellipse cx="{w/2:.1f}" cy="{h-16:.1f}" rx="{w/2:.1f}" ry="12" fill="#CBD5E1" stroke="{NAVY}" stroke-width="3"/>')
        parts.append(f'<circle cx="{w/2:.1f}" cy="{h-16:.1f}" r="7" fill="{NAVY}"/>')
    else:
        parts.append(R(0, 0, w, h, "#CBD5E1", 4))
    svg = f'<svg width="{w:.1f}" height="{h:.1f}" viewBox="0 0 {w:.1f} {h:.1f}" xmlns="http://www.w3.org/2000/svg">{"".join(parts)}</svg>'
    return {"svg": svg, "x": round(x1, 1), "y": round(ytop, 1), "name": f"Obstacle / {s}"}

def circle_svg(o):
    cx, cy = px(o["cx"], o["cy"]); r = o["r"]*U; s = o["sprite"]
    d = 2*r + 8; c = d/2
    if s == "lamp":
        body = (f'<circle cx="{c}" cy="{c}" r="{r+3}" fill="#FFE98A" fill-opacity="0.5"/>'
                f'<circle cx="{c}" cy="{c}" r="{r}" fill="#FFD52E" stroke="{NAVY}" stroke-width="3"/>'
                f'<path d="M{c-r*0.4} {c-r*0.2} Q{c} {c+r*0.5} {c+r*0.4} {c-r*0.2}" stroke="#C8921A" stroke-width="2" fill="none"/>')
    elif s == "uncle":
        body = (f'<circle cx="{c}" cy="{c}" r="{r}" fill="#F7C9A3" stroke="{NAVY}" stroke-width="3"/>'
                f'<path d="M{c-r*0.5} {c-r*0.05} q{r*0.15} {r*0.15} {r*0.3} 0 M{c+r*0.2} {c-r*0.05} q{r*0.15} {r*0.15} {r*0.3} 0" stroke="{NAVY}" stroke-width="3" fill="none"/>'
                f'<ellipse cx="{c}" cy="{c+r*0.45}" rx="{r*0.22}" ry="{r*0.12}" fill="#8E2C3A"/>'
                f'<circle cx="{c-r*0.6}" cy="{c+r*0.25}" r="{r*0.15}" fill="#FF9AA2"/><circle cx="{c+r*0.6}" cy="{c+r*0.25}" r="{r*0.15}" fill="#FF9AA2"/>')
    elif s == "lantern":
        body = (f'<rect x="{c-r*0.5}" y="{c-r-2}" width="{r}" height="5" fill="#F2B632" stroke="{NAVY}" stroke-width="2"/>'
                f'<ellipse cx="{c}" cy="{c}" rx="{r}" ry="{r*0.85}" fill="#E5484D" stroke="{NAVY}" stroke-width="3"/>'
                f'<path d="M{c} {c-r*0.85} V{c+r*0.85}" stroke="#8E2C3A" stroke-width="2"/>'
                f'<rect x="{c-r*0.5}" y="{c+r*0.8}" width="{r}" height="5" fill="#F2B632" stroke="{NAVY}" stroke-width="2"/>')
    else:
        body = f'<circle cx="{c}" cy="{c}" r="{r}" fill="#CBD5E1" stroke="{NAVY}" stroke-width="3"/>'
    svg = f'<svg width="{d:.1f}" height="{d:.1f}" viewBox="0 0 {d:.1f} {d:.1f}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'
    return {"svg": svg, "x": round(cx-c, 1), "y": round(cy-c, 1), "name": f"Obstacle / {s}",
            "hangFrom": s == "lantern" or s == "lamp"}

COMP = {"urinal": "Target/Urinal", "toilet": "Target/Toilet", "bucket": "Target/Bucket",
        "bell": "Target/Bell", "golden-toilet": "Target/Golden toilet"}
WORLDS = {1: "DORM RESTROOM", 2: "STREET BEER BAR", 3: "CITY PARK", 4: "STADIUM"}

specs = {}
for l in levels_json:
    t = l["target"]
    hx1, hy1 = px(t["x"]-t["w"]/2, t["y"]+t["h"]/2)
    hit = {"x": round(hx1, 1), "y": round(hy1, 1), "w": round(t["w"]*U, 1), "h": round(t["h"]*U, 1)}
    obs = [rect_svg(o) if o["type"] == "rect" else circle_svg(o) for o in l["obstacles"]]
    pts = stream_points(l["id"])
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    cols = [{"x": round(px(c["x"], c["y"])[0], 1), "y": round(px(c["x"], c["y"])[1], 1)} for c in l["collectibles"]]
    mods = l.get("modifiers", {})
    m = {}
    if "wind" in mods: m["wind"] = mods["wind"]
    if "mirrorX" in mods: m["mirrorPx"] = round(px(mods["mirrorX"], 0)[0], 1)
    if "fan" in mods:
        fn = mods["fan"]; m["fan"] = {"x": round(px(fn["x1"], 0)[0], 1), "w": round((fn["x2"]-fn["x1"])*U, 1),
                                     "label": f'OPEN {fn["openFrom"]}–{fn["openTo"]}s every {fn["period"]}s'}
    if "movingTarget" in mods: m["moveAmpPx"] = mods["movingTarget"]["amplitude"]*U
    stars = l["stars"]
    star3 = (f"★★★ collect {len(l['collectibles'])} roll(s)" if l["collectibles"] else f"★★★ ≤ {stars['formulaMaxLen']} chars")
    specs[l["id"]] = {
        "id": l["id"], "world": l["world"], "worldName": WORLDS[l["world"]],
        "name": l["name"], "nameVi": l["nameVi"], "skill": l["skill"], "hint": l["hint"],
        "chips": [f"#{l['difficulty']['rank']} {l['difficulty']['tier'].upper()}" + (" BOSS" if l['difficulty']['boss'] else ""),
                  f"ENERGY {l['energy']}", f"★★ ≤ {stars['energy2']}", star3],
        "solution": l["solution"], "target": {"comp": COMP[t["type"]], "type": t["type"], **hit},
        "obstacles": obs, "stream": d, "end": [round(pts[-1][0], 1), round(pts[-1][1], 1)],
        "collectibles": cols, "mods": m,
    }

import os
os.makedirs("build/figma", exist_ok=True)

# ---- compact export for the Figma drawing script ----
def rdp(pts, eps):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2-x1, y2-y1; Ln = math.hypot(dx, dy) or 1
    dmax, idx = 0, 0
    for i, (x, y) in enumerate(pts[1:-1], 1):
        d = abs(dy*x - dx*y + x2*y1 - y2*x1)/Ln
        if d > dmax: dmax, idx = d, i
    if dmax > eps: return rdp(pts[:idx+1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]
def compact(s):
    lv = by_id[s["id"]]
    obs = []
    for o in lv["obstacles"]:
        if o["type"] == "rect":
            x1, yt = px(o["x1"], o["y2"]); x2, yb = px(o["x2"], o["y1"])
            obs.append(["r", o["sprite"], round(x1), round(yt), round(x2-x1), round(yb-yt)])
        else:
            cx, cy = px(o["cx"], o["cy"]); obs.append(["c", o["sprite"], round(cx), round(cy), round(o["r"]*U)])
    pts = stream_points(s["id"])
    keep = [pts[0]]
    for p in pts[1:]:
        if math.hypot(p[0]-keep[-1][0], p[1]-keep[-1][1]) >= 12: keep.append(p)
    keep.append(pts[-1])
    if "mirrorX" not in lv.get("modifiers", {}):
        keep = rdp(keep, 0.8)
    flat = [v for p in keep for v in (round(p[0]), round(p[1]))]
    t = s["target"]
    return {"id": s["id"], "w": s["world"], "wn": s["worldName"], "n": s["name"], "nv": s["nameVi"],
            "sk": s["skill"], "hint": s["hint"], "chips": s["chips"], "sol": s["solution"],
            "tg": [t["type"], round(t["x"]), round(t["y"]), round(t["w"]), round(t["h"])],
            "obs": obs, "st": flat, "col": [[round(c["x"]), round(c["y"])] for c in s["collectibles"]],
            "m": s["mods"]}

for w in (1, 2, 3, 4):
    data = [compact(s) for s in specs.values() if s["world"] == w]
    js = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    open(f"build/figma/world{w}.json", "w").write(js)
    print(f"build/figma/world{w}.json", len(js), "chars -> paste into scripts/figma_draw_world.js as __DATA__")
