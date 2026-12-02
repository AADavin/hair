"""Fit and check the model numbers in js/hirisplex.js against the HIrisPlex-S web tool.

The tool does not publish its numbers. Two files hold its answers for made-up genotypes:

  data/hirisplex_webtool_2026-12-02.csv       IrisPlex form: 6 variants, eye colour (15 genotypes)
  data/hirisplex_hair_webtool_2026-12-02.csv  HIrisPlex form: 24 variants, eye colour, hair colour, hair shade (102 genotypes)

The page uses three models. Each is linear on the log-odds scale:

  eye    blue and intermediate against brown   (6 variants)
  hair   blond, red and black against brown    (22 variants)
  shade  light against dark                    (22 variants)

This script:

1. refits every number from the answers (weighted least squares on the log-odds),
2. checks that js/hirisplex.js holds the same numbers,
3. checks that they reproduce every answer to within 0.001 (the tool rounds to 3 decimals),
4. refits without the T rows (24 realistic genotypes) and checks it predicts them to within 0.002,
5. prints how far two older copies of the eye model are from the tool, for the record.

Three hair numbers cannot be fitted. Every genotype with N29insA (rs312262906) came back with 0 blond and 0 black,
and every genotype with Y152OCH (rs201326893) with 0 blond. Only a limit is known for those. The script finds the
limit and stores the value closest to zero that still reproduces the tool.

Run: python3 scripts/check_model.py            check only
     python3 scripts/check_model.py --write    also write the fitted numbers into js/hirisplex.js
Standard library only.
"""

import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL_FILE = ROOT / "js" / "hirisplex.js"
SD = 0.0005 / math.sqrt(3)  # the tool rounds to 3 decimals
LABELS = {"eye": ("blue", "intermediate", "brown"), "hair": ("blond", "red", "brown", "black"), "shade": ("light", "dark")}


# ---- Reading ----

def load_model():
    text = MODEL_FILE.read_text()
    start = text.index("/* JSON-START */") + len("/* JSON-START */")
    return json.loads(text[start:text.index("/* JSON-END */")])


def read_csv(path):
    lines = [l for l in path.read_text().splitlines() if not l.startswith("#")]
    return list(csv.DictReader(lines))


def load_answers(model):
    """Returns {model name: [(case, {rsid: copies of the counted allele}, {class: probability})]}."""
    tool = {v["tool"]: v["rsid"] for v in model["variants"]}
    out = {"eye": [], "hair": [], "shade": []}
    for r in read_csv(ROOT / "data" / "hirisplex_webtool_2026-12-02.csv"):
        x = {tool[c]: int(r[c]) for c in tool if c in r}
        out["eye"].append(("irisplex-" + r["case"], x, {k: float(r[k]) for k in LABELS["eye"]}))
    for r in read_csv(ROOT / "data" / "hirisplex_hair_webtool_2026-12-02.csv"):
        x = {tool[c]: int(r[c]) for c in tool}
        for name in out:
            out[name].append((r["case"], x, {k: float(r[f"{k}_{'eye' if name == 'eye' else 'hair'}"]) for k in LABELS[name]}))
    return out


# ---- The model ----

def probabilities(m, x):
    """m: one model ({classes, reference, alpha, beta}); x: {rsid: copies}."""
    z = {c: m["alpha"][c] + sum(b[c] * x.get(rs, 0) for rs, b in m["beta"].items()) for c in m["alpha"]}
    top = max(0.0, *z.values())
    e = {c: math.exp(v - top) for c, v in z.items()}
    total = math.exp(-top) + sum(e.values())
    p = {c: e[c] / total for c in e}
    p[m["reference"]] = math.exp(-top) / total
    return p


def gap(p, q):
    return max(abs(p[k] - q[k]) for k in q)


# ---- Fitting ----

def solve(a, b):
    """Solve a x = b by Gaussian elimination with partial pivoting."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(m[r][c]))
        m[c], m[p] = m[p], m[c]
        for r in range(n):
            if r != c:
                f = m[r][c] / m[c][c]
                m[r] = [x - f * y for x, y in zip(m[r], m[c])]
    return [m[i][n] / m[i][i] for i in range(n)]


def fit_one(answers, cls, ref, rsids):
    """Weighted least squares on log(p_cls / p_ref), over the answers where both are above 0.
    Returns (alpha, {rsid: beta or None}); None marks a variant no usable answer carries."""
    used = [(x, p) for _, x, p in answers if p[cls] > 0 and p[ref] > 0]
    cols = [rs for rs in rsids if any(x.get(rs, 0) for x, _ in used)]
    n = len(cols) + 1
    xtx = [[0.0] * n for _ in range(n)]
    xty = [0.0] * n
    for x, p in used:
        row = [1.0] + [x.get(rs, 0) for rs in cols]
        y = math.log(p[cls] / p[ref])
        w = 1 / ((SD / p[cls]) ** 2 + (SD / p[ref]) ** 2)
        for i in range(n):
            xty[i] += w * row[i] * y
            for j in range(n):
                xtx[i][j] += w * row[i] * row[j]
    c = solve(xtx, xty)
    return c[0], {rs: (c[1 + cols.index(rs)] if rs in cols else None) for rs in rsids}


def limit(m, answers, cls, rs):
    """The largest beta for (cls, rs) that keeps every answer carrying rs within rounding of the tool."""
    carriers = [(x, p) for _, x, p in answers if x.get(rs, 0)]

    def ok(b):
        m["beta"][rs][cls] = b
        return all(abs(probabilities(m, x)[cls] - p[cls]) <= 0.0005 for x, p in carriers)

    lo, hi = -40.0, 40.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if ok(mid) else (lo, mid)
    return lo


def fit(model, name, answers):
    """Fit one model. Returns it in the layout of js/hirisplex.js, and the variants it could only bound."""
    old = model[name]
    rsids = list(old["beta"])
    m = {"classes": old["classes"], "reference": old["reference"], "alpha": {}, "beta": {rs: {} for rs in rsids}}
    unknown = []
    for cls in old["alpha"]:
        a, b = fit_one(answers, cls, old["reference"], rsids)
        m["alpha"][cls] = round(a, 4)
        for rs in rsids:
            if b[rs] is None:
                unknown.append((cls, rs))
                b[rs] = 0.0
            m["beta"][rs][cls] = round(b[rs], 4)
    bounded = {}
    for cls, rs in unknown:
        lim = limit(m, answers, cls, rs)
        m["beta"][rs][cls] = min(0.0, math.floor(lim * 10) / 10)
        bounded.setdefault(rs, {})[cls] = round(lim, 2)
    return m, bounded


# ---- Writing ----

def model_json(model):
    """The model as readable JSON: one line per variant and per weight row."""
    def line(d):
        return json.dumps(d, ensure_ascii=False)

    out = ["{", f'  "name": {line(model["name"])},', '  "variants": [']
    out.append(",\n".join("    " + line(v) for v in model["variants"]))
    out.append("  ],")
    for name in ("eye", "hair", "shade"):
        m = model[name]
        out.append(f'  "{name}": {{')
        out.append(f'    "classes": {line(m["classes"])}, "reference": {line(m["reference"])},')
        out.append(f'    "alpha": {line(m["alpha"])},')
        out.append('    "beta": {')
        out.append(",\n".join(f"      {line(rs)}: {line(b)}" for rs, b in m["beta"].items()))
        out.append("    }")
        out.append("  },")
    out.append(f'  "bounded": {line(model["bounded"])}')
    out.append("}")
    return "\n".join(out)


def write_model(model):
    text = MODEL_FILE.read_text()
    start = text.index("/* JSON-START */") + len("/* JSON-START */")
    end = text.index("/* JSON-END */")
    MODEL_FILE.write_text(text[:start] + "\n" + model_json(model) + "\n" + text[end:])


# ---- Two older copies of the eye model, for the record ----
# Both in this page's coding (forward strand, counted alleles as in js/hirisplex.js), brown as reference.
# Walsh counts G at rs12896399. Counting T instead flips that weight and moves 2 x the weight into the constant.
EYE_ORDER = ["rs12913832", "rs1800407", "rs16891982", "rs12896399", "rs1393350", "rs12203592"]


def eye_copy(alpha, betas):
    return {"reference": "brown", "alpha": {"blue": alpha[0], "intermediate": alpha[1]},
            "beta": {rs: {"blue": b[0], "intermediate": b[1]} for rs, b in zip(EYE_ORDER, betas)}}


WALSH_2011 = (eye_copy((3.94 - 2 * 0.58, 0.65 - 2 * 0.03),
                       [(-4.81, -1.79), (1.40, 0.87), (-1.30, -0.50), (0.58, 0.03), (0.47, 0.27), (0.70, 0.73)]),
              "Walsh et al. 2011, as read from the UCSD CSE185 course sheet")
# github.com/brianbhsu/eye-color, blue as reference; converted: blue/brown = -brown/blue, inter/brown = inter/blue - brown/blue.
_B = [(5.412669, 3.1627512), (-1.3480642, -0.3869865), (1.464204, 0.5304902), (-0.7537442, -0.5080515),
      (-0.4246789, -0.2088037), (-0.6515579, -0.0019755)]
HIRISPLEX_COPY = (eye_copy((2.6415884, -2.3640093 + 2.6415884), [(-b, i - b) for b, i in _B]),
                  "HIrisPlex copy in github.com/brianbhsu/eye-color")


# ---- Main ----

def main(write):
    model = load_model()
    answers = load_answers(model)

    fitted = {"bounded": {}}
    for name in ("eye", "hair", "shade"):
        fitted[name], bounded = fit(model, name, answers[name])
        if bounded:
            fitted["bounded"][name] = bounded

    if write:
        for name in ("eye", "hair", "shade"):
            model[name] = fitted[name]
        model["bounded"] = fitted["bounded"]
        write_model(model)
        print(f"wrote the fitted numbers into {MODEL_FILE.relative_to(ROOT)}")
        model = load_model()

    # 1-2. The stored numbers are the fitted ones.
    worst = 0.0
    for name in ("eye", "hair", "shade"):
        s, f = model[name], fitted[name]
        assert s["alpha"].keys() == f["alpha"].keys() and s["beta"].keys() == f["beta"].keys(), name
        worst = max(worst, *(abs(s["alpha"][c] - f["alpha"][c]) for c in f["alpha"]),
                    *(abs(s["beta"][rs][c] - f["beta"][rs][c]) for rs in f["beta"] for c in f["alpha"]))
    assert worst < 0.0005, worst
    assert model["bounded"] == fitted["bounded"], (model["bounded"], fitted["bounded"])
    print(f"js/hirisplex.js holds the fitted numbers (largest difference {worst:.5f})")
    for name, b in model["bounded"].items():
        for rs, lims in b.items():
            for cls, lim in lims.items():
                print(f"  {name} {rs} {cls}: the tool only gives a limit, {lim}; stored {model[name]['beta'][rs][cls]}")

    # 3. Every answer.
    for name in ("eye", "hair", "shade"):
        w, case = max((gap(probabilities(model[name], x), p), c) for c, x, p in answers[name])
        assert w < 0.001, (name, w, case)
        print(f"{name:5s} reproduces all {len(answers[name])} tool answers; largest gap {w:.4f}")

    # 4. Held out: the T rows are realistic genotypes.
    for name in ("eye", "hair", "shade"):
        train = [a for a in answers[name] if not (a[0][0] == "T" and a[0][1:].isdigit())]
        test = [a for a in answers[name] if a not in train]
        m, _ = fit(model, name, train)
        w = max(gap(probabilities(m, x), p) for _, x, p in test)
        assert w < 0.002, (name, w)
        print(f"{name:5s} fitted without the {len(test)} T rows predicts them to within {w:.4f}")

    # 5. The older eye copies.
    for m, label in (WALSH_2011, HIRISPLEX_COPY):
        w = max(gap(probabilities(m, x), p) for _, x, p in answers["eye"])
        print(f"largest gap to the tool, {label}: {w:.3f}")

    print("all checks passed")


if __name__ == "__main__":
    main("--write" in sys.argv[1:])
