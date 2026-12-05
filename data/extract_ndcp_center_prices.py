"""Writes data/ndcp_center_prices.json: weekly median CENTER-based prices (infant, toddler, preschool) for the 10 principal
counties, from the Labor Department's NDCP county workbook. Run from the repo root:
    python3 data/extract_ndcp_center_prices.py /path/to/NDCP2022.xlsx      (needs pandas, openpyxl)
Study year is 2022 for every city except Philadelphia (2020: Pennsylvania has no 2021 or 2022 values).
New York uses the Bronx row; the script stops if the five NYC counties differ. The `cpi` block of the output is kept as is."""
import json, sys
import pandas as pd

COUNTIES = [("Washington", "DC", "District of Columbia", 2022), ("New York", "NY", "Bronx County", 2022),
            ("Chicago", "IL", "Cook County", 2022), ("Houston", "TX", "Harris County", 2022),
            ("Los Angeles", "CA", "Los Angeles County", 2022), ("Phoenix", "AZ", "Maricopa County", 2022),
            ("Miami", "FL", "Miami-Dade County", 2022), ("Dallas", "TX", "Dallas County", 2022),
            ("Atlanta", "GA", "Fulton County", 2022), ("Philadelphia", "PA", "Philadelphia County", 2020)]
NYC = ["Bronx County", "Kings County", "New York County", "Queens County", "Richmond County"]
COLS = {"MCINFANT": "infantWeekly", "MCTODDLER": "toddlerWeekly", "MCPRESCHOOL": "preschoolWeekly"}

df = pd.read_excel(sys.argv[1], dtype=str)
def row(state, county, year):
    r = df[(df.STATE_ABBREVIATION == state) & (df.COUNTY_NAME == county) & (df.STUDYYEAR == str(year))]
    assert len(r) == 1, (state, county, year, len(r))
    return {v: float(r.iloc[0][k]) for k, v in COLS.items()}
nyc = [row("NY", c, 2022) for c in NYC]
assert all(x == nyc[0] for x in nyc), "NYC counties differ"
cities = [{"city": c, "county": cn, "state": st, "studyYear": y, **row(st, cn, y)} for c, st, cn, y in COUNTIES]
doc = {"source": "US Department of Labor, National Database of Childcare Prices (NDCP2022.xlsx, county level), median weekly center-based price, USD",
       "cities": cities}
try: doc["cpi"] = json.load(open("data/ndcp_center_prices.json"))["cpi"]
except FileNotFoundError: pass
json.dump(doc, open("data/ndcp_center_prices.json", "w"), indent=2); open("data/ndcp_center_prices.json", "a").write("\n")
print("wrote", len(cities), "cities")
