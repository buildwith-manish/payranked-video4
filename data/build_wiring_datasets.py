"""Rebuilds the derived datasets used by video.project.json. Run from the repo root:
    python3 data/build_wiring_datasets.py [dataset ...]      (needs openpyxl)
Inputs: data/final_table.json, data/*.json, data/PayRanked_Daycare_Calculator.xlsx, scripts/lines.csv.
Every figure comes from those files; mismatches stop the build."""
import csv, json, re, sys
import openpyxl

load = lambda n: json.load(open(f"data/{n}.json"))
table = {r["city"]: r for r in load("final_table")}
lines = {r["id"]: r["text"] for r in csv.DictReader(open("scripts/lines.csv"))}
book = openpyxl.load_workbook("data/PayRanked_Daycare_Calculator.xlsx", data_only=True)
cities = {r[0]: r for r in book["Cities"].iter_rows(min_row=2, max_row=11, values_only=True)}
calc = book["Calculator"]
slug = lambda c: c.lower().replace(" ", "-")
usd = lambda v: f"${int(v):,}"
order = sorted(table.values(), key=lambda r: r["rank_left_after_tax"])  # 1 = least left
dc = table["Washington"]

def said(line, pattern):
    """A figure quoted in a script line. Fails if the line no longer says it."""
    m = re.search(pattern, lines[line])
    assert m, f"{line}: no match for {pattern}"
    return int(m.group(1).replace(",", ""))

for c, r in table.items():
    assert r["takehome_monthly"] - r["rent_monthly"] - r["daycare_monthly_2025"] == r["money_left_after_tax"], c
    assert cities[c][1] == r["rent_monthly"] and cities[c][2] == r["daycare_monthly_2025"], c

def budget_bar():
    assert said("p1-01", r"\$([\d,]+) a year") == round(cities["Washington"][4], -3)
    return {"annualIncomeStated": said("p1-01", r"\$([\d,]+) a year"), "annualIncome": cities["Washington"][4],
            "takeHomeMonthly": dc["takehome_monthly"], "rent": dc["rent_monthly"],
            "daycare": dc["daycare_monthly_2025"], "left": dc["money_left_after_tax"],
            "takeHomeNote": "From about $93,000 a year, after federal and payroll tax",
            "segments": [{"id": "rent", "label": "Rent", "value": dc["rent_monthly"]},
                         {"id": "daycare", "label": "Daycare", "value": dc["daycare_monthly_2025"]},
                         {"id": "left", "label": "Left per month", "value": "remainder"}]}

def countdown_cards():
    rows = [{"id": slug(r["city"]), "label": f"#{r['rank_left_after_tax']}  {r['city']}", "value": r["money_left_after_tax"],
             "takeHome": r["takehome_monthly"], "rent": r["rent_monthly"], "daycare": r["daycare_monthly_2025"],
             "detail": f"Left a month · Take-home {usd(r['takehome_monthly'])} · Rent {usd(r['rent_monthly'])} · Daycare {usd(r['daycare_monthly_2025'])}"}
            for r in order]
    assert [(r["id"], r["value"]) for r in rows] == [(r["id"], r["value"]) for r in load("money_left_after_tax")["rows"]]
    return {"rows": rows}

def dot_counts():
    over = [r["city"] for r in order if r["daycare_monthly_2025"] > r["rent_monthly"]]
    assert len(over) == said("p1-06", r"In (\d+) of them") and set(table) - set(over) == {"Miami"}
    return {"daycareOverRent": {"lit": len(over), "total": len(table), "hollow": list(range(len(over), len(table))), "exception": "Miami"},
            "subsidy": {"lit": said("p3-03", r"Only (\d+)%"), "total": 100}}

def dc_waterfall():
    d = load("dc_reality")
    tax = d["left"]["value"] - d["right"]["value"]
    assert tax == said("p2-11", r"take \$([\d,]+)") and d["right"]["value"] == dc["money_left_after_tax"]
    return {"start": {"id": "before", "label": d["left"]["label"], "value": d["left"]["value"]},
            "steps": [{"id": "taxes", "label": "Taxes", "delta": -tax}],
            "end": {"id": "after", "label": d["right"]["label"]}}

def dc_income_measure():
    other = -said("p2-12", r"-\$([\d,]+)")
    return {"youngFamilyIncome": dc["money_left_after_tax"], "allRenterIncome": other, "change": other - dc["money_left_after_tax"]}

def care_costs():
    rows = []
    saving = {r["id"]: r["value"] for r in load("home_saving_monthly")["rows"]}
    for r in order:
        c = r["city"]; center, home = cities[c][2], cities[c][3]
        assert abs((center - home) - saving[slug(c)]) <= 1, c
        rows.append({"label": c, "from": home, "to": center})
    home_left = cities["Washington"][15]
    assert home_left == said("p2-15", r"only \$([\d,]+) left")
    return {"chart": {"kind": "dumbbell", "items": rows, "fromLabel": "Home care", "toLabel": "Center care", "format": "usd"}, "dc": {"center": {"label": "Center care", "value": dc["money_left_after_tax"]},
                                  "home": {"label": "Home care", "value": home_left}}}

def toddler_change():
    def pair(city, a, b): return {"label": city, "from": a, "to": b}
    dc_to = said("p2-17", r"\$316 left to \$([\d,]+)")
    ny_from = said("p2-17", r"New York: \$([\d,]+)"); ny_to = said("p2-17", r"New York: \$875 to \$([\d,]+)")
    assert ny_from == table["New York"]["money_left_after_tax"]
    left = [pair("Washington", int(dc["money_left_after_tax"]), dc_to), pair("New York", ny_from, ny_to)]
    savings = [{"label": "Phoenix", "value": said("p3-01", r"Phoenix saves \$([\d,]+)")},
               {"label": "Chicago", "value": said("p3-01", r"Chicago saves \$([\d,]+)")},
               {"label": "Houston", "value": said("p3-01", r"saves \$([\d,]+) a month")}]
    return {"moneyLeftChart": {"kind": "dumbbell", "items": left, "fromLabel": "Infant", "toLabel": "Toddler", "format": "usd"},
            "savingsChart": {"kind": "bar", "orientation": "horizontal", "format": "usd", "data": savings},
            "houstonRanks": [{"id": "houston", "label": "Houston", "ranks": [said("p3-01", r"from (\d)th-worst"), said("p3-01", r"to (\d)rd-worst")]}]}

def childcare_help():
    fsa = said("p3-07", r"FSA saves \$([\d,]+)"); credit = said("p3-07", r"alone saves \$([\d,]+)")
    assert credit - fsa == said("p3-07", r"by \$([\d,]+)")
    return {"subsidyPercent": said("p3-03", r"Only (\d+)%"), "subsidyFiscalYear": 2022,
            "copayCapPercent": said("p3-04", r"at (\d+)% of income"),
            "copayGauge": {"kind": "gauge", "shape": "ring", "label": "Old federal cap, share of income", "value": said("p3-04", r"at (\d+)% of income"), "format": {"suffix": "%"}},
            "fsaLimit": said("p3-05", r"\$([\d,]+) pre-tax"),
            "fsa": {"label": "Dependent Care FSA", "value": fsa},
            "credit": {"label": "Child care credit", "value": credit}, "creditAdvantage": credit - fsa}

def income_needed():
    rows = sorted(({"id": slug(c), "label": c, "value": r["income_needed_50pct"]} for c, r in table.items()), key=lambda x: -x["value"])
    for r in rows:
        assert said("p3-11", r["label"] + r" \$([\d,]+)") == r["value"], r
    return {"rows": rows}

def calculator_example():
    assert calc["B9"].value == "Washington" and calc["B26"].value == dc["money_left_after_tax"]
    return {"city": calc["B9"].value, "careType": calc["B13"].value, "income": calc["B16"].value, "rent": calc["B17"].value,
            "daycare": calc["B18"].value, "takeHomeMonthly": calc["B25"].value, "moneyLeft": calc["B26"].value}

BUILDERS = [budget_bar, countdown_cards, dot_counts, dc_waterfall, dc_income_measure, care_costs, toddler_change, childcare_help, income_needed, calculator_example]
if __name__ == "__main__":
    want = sys.argv[1:]
    for f in BUILDERS:
        if want and f.__name__ not in want: continue
        with open(f"data/{f.__name__}.json", "w") as out:
            json.dump(f(), out, indent=2, ensure_ascii=False); out.write("\n")
        print("wrote", f.__name__)
