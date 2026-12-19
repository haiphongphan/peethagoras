"""Build levels.json and verify every sample solution actually wins.
Mirrors the game rules described in docs/GAME_RULES.md.
"""
import json, math
import numpy as np

XMAX, YMIN, YMAX = 20.0, -3.0, 10.0
SPEED = 6.0          # world units per second along the stream
DX = 0.005

def R(x1, y1, x2, y2, sprite="block"):
    return {"type": "rect", "x1": x1, "y1": y1, "x2": x2, "y2": y2, "sprite": sprite}

def C(cx, cy, r, sprite="ball"):
    return {"type": "circle", "cx": cx, "cy": cy, "r": r, "sprite": sprite}

def T(kind, x, y, w=1.0, h=1.2):
    return {"type": kind, "x": x, "y": y, "w": w, "h": h}

# solution strings use math.js syntax; py is a python equivalent for verification
L = []
def add(**kw): L.append(kw)

# ---------- World 1: Dorm Restroom ----------
add(id="1-1", world=1, name="First Shot", nameVi="Phát súng đầu tiên", skill="constant",
    target=T("urinal", 10, 0), obstacles=[], collectibles=[],
    solution="0", py=lambda x: 0*x, hint="Hàm hằng: y luôn bằng một số.")
add(id="1-2", world=1, name="High Urinal", nameVi="Bồn treo cao", skill="linear-positive",
    target=T("urinal", 12, 3), obstacles=[], collectibles=[],
    solution="x/4", py=lambda x: x/4, hint="Đi 12 ngang thì phải lên 3.")
add(id="1-3", world=1, name="Floor Toilet", nameVi="Bồn cầu dưới đất", skill="linear-negative",
    target=T("toilet", 8, -2.5, 1.2, 1.0), obstacles=[R(2, 1, 6, 1.3, "pipe")], collectibles=[],
    solution="-3x/8", py=lambda x: -3*x/8, hint="Hệ số góc âm thì đường đi xuống.")
add(id="1-4", world=1, name="Stall Divider", nameVi="Vách ngăn", skill="linear-precision",
    target=T("urinal", 15, 4),
    obstacles=[R(5.8, -3, 6.2, 1, "stall"), R(5.8, 2, 6.2, 10, "stall")], collectibles=[],
    solution="4x/15", py=lambda x: 4*x/15, hint="Tại x = 6, tia phải nằm giữa y = 1 và y = 2.")
add(id="1-5", world=1, name="Aligned Paper", nameVi="Giấy vệ sinh thẳng hàng", skill="collinear",
    target=T("urinal", 10, 4), obstacles=[R(4, 4.5, 7, 4.8, "shelf")],
    collectibles=[{"x": 5, "y": 2}],
    solution="0.4x", py=lambda x: 0.4*x, hint="Gốc, cuộn giấy và bồn nằm trên một đường thẳng.")

# ---------- World 2: Beer Bar ----------
add(id="2-1", world=2, name="Beer Crate Jump", nameVi="Vượt két bia", skill="parabola-down",
    target=T("bucket", 10, -2.5, 1.2, 1.0), obstacles=[R(4, -3, 6, 2, "crates")],
    collectibles=[{"x": 5, "y": 3.5}],
    solution="-0.2x^2 + 1.7x", py=lambda x: -0.2*x**2 + 1.7*x, hint="a âm thì parabol úp xuống.")
add(id="2-2", world=2, name="Awning", nameVi="Mái hiên", skill="parabola-up",
    target=T("urinal", 12, 5), obstacles=[R(3, 3, 9, 3.4, "awning"), R(11.4, 4.0, 13, 4.3, "shelf")],
    collectibles=[],
    solution="0.035x^2", py=lambda x: 0.035*x**2, hint="Luồn dưới mái rồi mới vọt lên: a dương.")
add(id="2-3", world=2, name="Ceiling Bell", nameVi="Cái chuông trên trần", skill="vertex-form",
    target=T("bell", 6, 5, 0.8, 0.8), obstacles=[C(3, 2.5, 0.5, "lamp")], collectibles=[],
    solution="-5/36*(x-6)^2 + 5", py=lambda x: -5/36*(x-6)**2 + 5, hint="Dạng đỉnh a(x-h)^2 + k.")
add(id="2-4", world=2, name="Crowded Table", nameVi="Bàn nhậu đông người", skill="parabola-window",
    target=T("bucket", 13, -2.5, 1.2, 1.0),
    obstacles=[C(3, -1, 0.8, "uncle"), R(7.5, 3.5, 8.5, 10, "fan")],
    collectibles=[{"x": 5, "y": 2}],
    solution="-0.08x^2 + 0.8x", py=lambda x: -0.08*x**2 + 0.8*x, hint="Đỉnh parabol phải nằm giữa đầu ông chú và cái quạt.")
add(id="2-5", world=2, name="Bar Owner", nameVi="Boss: Ông chủ quán", skill="energy-efficiency",
    target=T("bucket", 19, -2.5, 1.2, 1.0), obstacles=[R(9, -3, 10, 1, "counter")], collectibles=[],
    solution="-0.03x^2 + 0.41x", py=lambda x: -0.03*x**2 + 0.41*x,
    hint="Đường càng thoải càng ít tốn năng lượng.")

# ---------- World 3: City Park ----------
add(id="3-1", world=3, name="Bush", nameVi="Bụi rậm", skill="abs",
    target=T("urinal", 12, 0), obstacles=[R(5, -3, 7, 2, "bush"), R(5, 4, 7, 10, "branch")],
    collectibles=[],
    solution="3 - 0.5*abs(x-6)", py=lambda x: 3 - 0.5*np.abs(x-6), hint="abs() tạo góc nhọn chữ V.")
add(id="3-2", world=3, name="Slalom", nameVi="Slalom", skill="sin",
    target=T("urinal", 11, -2),
    obstacles=[R(1.37, -3, 1.77, 0.5, "pole"), R(4.51, -0.5, 4.91, 10, "pole"), R(7.65, -3, 8.05, 0.5, "pole")],
    collectibles=[],
    solution="2sin(x)", py=lambda x: 2*np.sin(x), hint="Cột trên dưới xen kẽ, khoảng cách ≈ π.")
add(id="3-3", world=3, name="Amplitude & Period", nameVi="Biên độ và chu kỳ", skill="sin-ab",
    target=T("urinal", 12, 0), obstacles=[R(2.8, -3, 3.2, 1, "pole"), R(8.8, -1, 9.2, 10, "pole")],
    collectibles=[{"x": 6, "y": 0}],
    solution="2.5sin(pi*x/6)", py=lambda x: 2.5*np.sin(np.pi*x/6), hint="a·sin(bx): a là biên độ, b quyết định chu kỳ.")
add(id="3-4", world=3, name="Lanterns", nameVi="Đèn lồng", skill="trend-plus-wave",
    target=T("urinal", 16, 6.4),
    obstacles=[C(2, 0.8, 0.4, "lantern"), C(6, 2.4, 0.4, "lantern"), C(10, 4.0, 0.4, "lantern"), C(14, 5.6, 0.4, "lantern")],
    collectibles=[],
    solution="0.4x + 1.5sin(pi*x/4)", py=lambda x: 0.4*x + 1.5*np.sin(np.pi*x/4), hint="Xu hướng tăng + dao động.")
add(id="3-5", world=3, name="M Gates", nameVi="Boss: Cổng chữ M", skill="periodic-combo",
    target=T("urinal", 12, 0),
    obstacles=[R(2.85, -3, 3.15, 2.3, "gate"), R(2.85, 3.7, 3.15, 10, "gate"),
               R(5.85, -3, 6.15, -0.7, "gate"), R(5.85, 0.7, 6.15, 10, "gate"),
               R(8.85, -3, 9.15, 2.3, "gate"), R(8.85, 3.7, 9.15, 10, "gate")],
    collectibles=[],
    solution="1.5 - 1.5cos(pi*x/3)", py=lambda x: 1.5 - 1.5*np.cos(np.pi*x/3),
    alt=["(3/pi)*acos(cos(pi*x/3))"], hint="Đi qua (3,3), (6,0), (9,3), (12,0).")

# ---------- World 4: Stadium ----------
add(id="4-1", world=4, name="Headwind", nameVi="Gió ngược", skill="compensation",
    target=T("urinal", 10, 0), obstacles=[], collectibles=[],
    modifiers={"wind": "-0.05x^2"},
    solution="0.05x^2", py=lambda x: 0.05*x**2, hint="Gió kéo tia xuống -0.05x². Bù lại đi.")
add(id="4-2", world=4, name="Tunnel", nameVi="Đường hầm", skill="piecewise",
    target=T("bucket", 10, -2.5, 1.2, 1.0),
    obstacles=[R(2, -3, 8, 1, "wall"), R(2, 3, 8, 10, "wall")], collectibles=[],
    solution="x < 2 ? x : (x < 8 ? 2 : 2 - 1.25(x-8)^2)",
    py=lambda x: np.where(x < 2, x, np.where(x < 8, 2, 2 - 1.25*(x-8)**2)),
    hint="Dùng toán tử điều kiện: cond ? a : b")
add(id="4-3", world=4, name="Spinning Fan", nameVi="Quạt quay", skill="arc-length-timing",
    target=T("urinal", 14, 0),
    obstacles=[], collectibles=[],
    modifiers={"fan": {"x1": 7.8, "x2": 8.2, "period": 4.0, "openFrom": 2.5, "openTo": 3.5}},
    solution="1.6sin(2x)", py=lambda x: 1.6*np.sin(2*x),
    hint="Đường thẳng tới quá sớm. Làm đường dài ra để tới đúng lúc quạt hở.")
add(id="4-4", world=4, name="Mirror", nameVi="Gương", skill="reflection",
    target=T("urinal", 4, 4), obstacles=[R(3, 1, 3.3, 10, "glass")], collectibles=[],
    modifiers={"mirrorX": 10},
    solution="x/4", py=lambda x: x/4, hint="Sau khi chạm gương, tia quay ngược lại nhưng x vẫn tiếp tục tăng.")
add(id="4-5", world=4, name="The Final Toilet", nameVi="Final Boss: Cái bồn cuối cùng", skill="everything",
    target=T("golden-toilet", 18, 2),
    obstacles=[R(8, -3, 9, 0.5, "barrier")], collectibles=[{"x": 4, "y": 0.25}, {"x": 13, "y": 0.82}],
    modifiers={"wind": "-0.02x^2", "movingTarget": {"axis": "y", "amplitude": 2, "omega": 1.2}},
    solution=None, py=None, hint="Bồn di chuyển theo thời gian. Tính thời gian bay = độ dài cung / tốc độ.")

def wind_fn(lv):
    w = lv.get("modifiers", {}).get("wind")
    if w == "-0.05x^2": return lambda x: -0.05*x**2
    if w == "-0.02x^2": return lambda x: -0.02*x**2
    return lambda x: 0*x

def seg_rect(p, q, r):
    # Liang-Barsky segment vs AABB
    x1, y1 = p; x2, y2 = q
    dx, dy = x2-x1, y2-y1
    t0, t1 = 0.0, 1.0
    for pp, qq in ((-dx, x1-r["x1"]), (dx, r["x2"]-x1), (-dy, y1-r["y1"]), (dy, r["y2"]-y1)):
        if pp == 0:
            if qq < 0: return False
        else:
            t = qq/pp
            if pp < 0: t0 = max(t0, t)
            else: t1 = min(t1, t)
            if t0 > t1: return False
    return True

def seg_circle(p, q, c):
    (x1, y1), (x2, y2) = p, q
    dx, dy = x2-x1, y2-y1
    L2 = dx*dx+dy*dy
    t = 0 if L2 == 0 else max(0, min(1, ((c["cx"]-x1)*dx + (c["cy"]-y1)*dy)/L2))
    px, py = x1+t*dx, y1+t*dy
    return (px-c["cx"])**2 + (py-c["cy"])**2 <= c["r"]**2

def target_rect(lv, t):
    tg = dict(lv["target"])
    mt = lv.get("modifiers", {}).get("movingTarget")
    if mt: tg["y"] = tg["y"] + mt["amplitude"]*math.sin(mt["omega"]*t)
    return {"x1": tg["x"]-tg["w"]/2, "x2": tg["x"]+tg["w"]/2, "y1": tg["y"]-tg["h"]/2, "y2": tg["y"]+tg["h"]/2}

def simulate(lv, f, energy=1e9, path=None):
    mods = lv.get("modifiers", {})
    wind = wind_fn(lv)
    mirror = mods.get("mirrorX")
    fan = mods.get("fan")
    xs = np.arange(0, 60, DX)
    ys = f(xs) + wind(xs)
    if mirror is not None:
        X = np.where(xs <= mirror, xs, 2*mirror - xs)
    else:
        X = xs
    if abs(ys[0]) > 0.1: return ("lose", "f(0) != 0", 0, 0, set())
    length = 0.0
    got = set()
    for i in range(1, len(xs)):
        p, q = (X[i-1], ys[i-1]), (X[i], ys[i])
        if not np.isfinite(q[1]): return ("lose", "nan", length, length/SPEED, got)
        d = math.hypot(q[0]-p[0], q[1]-p[1])
        if abs(q[1]-p[1]) > 50*DX + 0.5: return ("lose", "discontinuity", length, length/SPEED, got)
        length += d
        t = length/SPEED
        if path is not None: path.append((float(q[0]), float(q[1]), t))
        for k, c in enumerate(lv["collectibles"]):
            if seg_circle(p, q, {"cx": c["x"], "cy": c["y"], "r": 0.4}): got.add(k)
        # target before energy: running dry on the very segment that reaches the target still wins
        if seg_rect(p, q, target_rect(lv, t)): return ("win", "", length, t, got)
        if length > energy: return ("lose", "energy", length, t, got)
        for o in lv["obstacles"]:
            if (o["type"] == "rect" and seg_rect(p, q, o)) or (o["type"] == "circle" and seg_circle(p, q, o)):
                return ("lose", f"hit {o['sprite']} at x={q[0]:.2f}", length, t, got)
        if fan:
            ph = t % fan["period"]
            closed = not (fan["openFrom"] <= ph < fan["openTo"])
            if closed and seg_rect(p, q, {"x1": fan["x1"], "x2": fan["x2"], "y1": YMIN, "y2": YMAX}):
                return ("lose", f"fan closed at t={t:.2f}", length, t, got)
        if q[1] < YMIN: return ("lose", f"ground at x={q[0]:.2f}", length, t, got)
        if q[1] > YMAX or q[0] > XMAX or q[0] < 0: return ("lose", "out", length, t, got)
    return ("lose", "end", length, length/SPEED, got)


def main():
    # find a solution for final boss: line in actual space y = b x + c wind-compensated, b scanned
    fb = L[-1]
    best = None
    for b in np.arange(-0.3, 0.6, 0.0005):
        f = (lambda b: (lambda x: 0.02*x**2 + b*x))(b)
        r = simulate(fb, f)
        if r[0] == "win":
            best = round(float(b), 3); break
    fb["solution"] = f"0.02x^2 + {best}x"
    fb["py"] = (lambda b: (lambda x: 0.02*x**2 + b*x))(best)

    # ---- difficulty curve: play order 1..20, each level a bit harder than the last ----
    # (old id -> new id). World order teaches one idea at a time; bosses close each world.
    ORDER = ["1-1", "1-2", "1-3", "1-5", "1-4",      # constant, +slope, -slope, collinear, precision (boss)
             "2-2", "2-1", "2-3", "2-4", "2-5",      # a*x^2, a*x^2+bx, vertex form, window, efficiency (boss)
             "3-1", "3-2", "3-3", "3-4", "3-5",      # abs, sin, a*sin(bx), trend+wave, combo (boss)
             "4-1", "4-2", "4-4", "4-3", "4-5"]      # wind, piecewise, mirror, timing, everything (final)
    by_old = {lv["id"]: lv for lv in L}
    L[:] = [by_old[o] for o in ORDER]
    TIERS = ["Tutorial"]*3 + ["Easy"]*5 + ["Medium"]*6 + ["Hard"]*5 + ["Final"]
    # bosses (x-5) get a tighter energy budget so a lazy high arc runs dry
    PREVIEW = {1: 4.0, 2: 3.0, 3: 2.0, 4: 1.0}   # dashed preview length (world units) shown while typing
    for i, lv in enumerate(L):
        lv["id"] = f"{lv['world']}-{i % 5 + 1}"

    ok = True
    out = []
    n = len(L)
    for i, lv in enumerate(L):
        d = i/(n-1)                       # 0 at the first level, 1 at the final boss
        res = simulate(lv, lv["py"])
        status, why, length, t, got = res
        boss = i % 5 == 4
        factor = 1.6 - 0.48*d - (0.12 if boss and i < n-1 else 0)   # 160% -> 112%, bosses get an extra squeeze
        star2 = 1.15 - 0.10*d             # 2-star threshold: 115% -> 105%
        lv["difficulty"] = {"rank": i+1, "tier": TIERS[i],
                            "previewUnits": 0.0 if i == n-1 else PREVIEW[lv["world"]],
                            "energyFactor": round(factor, 3), "boss": boss}
        lv["energy"] = round(math.ceil(length*factor*10)/10, 1)
        lv["stars"] = {"energy2": round(math.ceil(length*star2*10)/10, 1),
                       "formulaMaxLen": len(lv["solution"].replace(" ", "")) + 2}
        # re-verify with budget
        status2 = simulate(lv, lv["py"], lv["energy"])[0]
        allc = len(got) == len(lv["collectibles"])
        print(f"{lv['id']:4} {status:4} {status2:4} len={length:6.2f} t={t:5.2f} coll={len(got)}/{len(lv['collectibles'])} {why}  sol={lv['solution']}")
        ok &= status == "win" and status2 == "win" and allc
        lv.pop("py")
        lv.setdefault("modifiers", {})
        out.append(lv)

    print("ALL OK" if ok else "SOME FAILED")
    json.dump({"version": 1, "world": {"xMin": 0, "xMax": XMAX, "yMin": YMIN, "yMax": YMAX, "streamSpeed": SPEED},
               "levels": out}, open("src/levels/levels.json", "w"), ensure_ascii=False, indent=2)

if __name__ == '__main__':
    main()
