"""Export results of the Python reference simulator for tests/levels.test.ts.

Run from the repo root after changing levels or rules:  python3 scripts/export_reference.py
Reads levels.json, never writes it.
"""
import json, re
import build_levels as ref

OUT = "tests/fixtures/python-reference.json"

levels = json.load(open("src/levels/levels.json"))["levels"]
functions = {lv["name"]: lv["py"] for lv in ref.L}


def solution_fn(lv):
    f = functions[lv["name"]]
    if f: return f
    # The final boss solution is found by a scan in build_levels.main(): 0.02x^2 + <b>x
    b = float(re.fullmatch(r"0\.02x\^2 \+ (-?[\d.]+)x", lv["solution"]).group(1))
    return lambda x: 0.02*x**2 + b*x


def reason(why):
    """Python message -> reason name in docs/GAME_RULES.md."""
    if why == "": return None
    if why == "nan": return "undefined"
    if why.startswith("hit "): return why.split(" at ")[0]
    if why.startswith("fan "): return "fan"
    if why.startswith("ground "): return "ground"
    return why


def case(lv, expr, f, energy=None):
    energy = lv["energy"] if energy is None else energy
    status, why, length, t, got = ref.simulate(lv, f, energy)
    return {"level": lv["id"], "expr": expr, "energy": energy, "result": status, "reason": reason(why),
            "length": float(length), "time": float(t), "collected": sorted(got)}


by_id = {lv["id"]: lv for lv in levels}
zero = lambda x: 0*x
cases = [case(lv, lv["solution"], solution_fn(lv)) for lv in levels]
cases += [case(lv, "0", zero) for lv in levels if lv["solution"] != "0"]
cases += [
    case(by_id["4-3"], "x", lambda x: x),
    case(by_id["2-5"], "-0.1x^2 + 1.74x", lambda x: -0.1*x**2 + 1.74*x),
    # energy runs out on the segment that reaches the target (win) and one segment earlier (lose)
    case(by_id["1-1"], "0", zero, 9.498),
    case(by_id["1-1"], "0", zero, 9.493),
]
json.dump(cases, open(OUT, "w"), indent=2)
print(f"{len(cases)} cases -> {OUT}")
