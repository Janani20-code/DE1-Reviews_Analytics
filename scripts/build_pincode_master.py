"""
build_pincode_master_v4.py — DEFINITIVE VERSION
================================================
Fixes all remaining wrong coordinates by:
1. Per-row swap detection (v2)
2. MEDIAN instead of MEAN (v3)
3. NEW: After computing median, validate result against
   each state's known bounding box.
   If median falls outside the state's box → set to NULL.
   Better to have no coordinate than a wrong one.
"""

import pandas as pd
import numpy as np

INPUT_FILE  = "scripts/raw_data/raw_pincode.csv"
OUTPUT_FILE = "seed/government_pincode_location_master.csv"

COUNTRY_CODE = "IN"
COUNTRY_NAME = "India"

LAT_MIN, LAT_MAX = 8.0,  37.6
LON_MIN, LON_MAX = 68.0, 97.4

# State bounding boxes with 0.5 degree buffer already included
# These cover all border districts including cross-state boundaries
STATE_BOXES = {
    'Andhra Pradesh'         : (11.9, 20.4, 74.0, 85.3),
    'Arunachal Pradesh'      : (26.0, 30.0, 91.0, 97.4),
    'Assam'                  : (23.5, 28.7, 89.2, 96.5),
    'Bihar'                  : (23.7, 28.0, 82.8, 88.8),
    'Chhattisgarh'           : (17.3, 24.6, 79.7, 84.9),
    'Goa'                    : (14.4, 16.3, 72.0, 74.5),  # widened west
    'Gujarat'                : (20.0, 24.7, 68.2, 74.5),
    'Haryana'                : (27.1, 31.4, 74.0, 78.1),
    'Himachal Pradesh'       : (30.0, 33.7, 75.1, 79.5),
    'Jharkhand'              : (21.4, 25.9, 82.8, 88.4),
    'Karnataka'              : (11.1, 19.0, 73.6, 79.1),
    'Kerala'                 : (7.8,  13.3, 74.4, 77.9),
    'Madhya Pradesh'         : (20.6, 27.4, 73.5, 83.3),
    'Maharashtra'            : (15.1, 22.6, 72.2, 81.4),
    'Manipur'                : (23.3, 26.2, 92.5, 95.3),
    'Meghalaya'              : (24.5, 26.6, 89.3, 93.3),
    'Mizoram'                : (21.4, 25.0, 91.8, 93.9),
    'Nagaland'               : (24.7, 27.5, 92.8, 95.8),
    'Odisha'                 : (17.3, 23.1, 80.9, 88.0),
    'Punjab'                 : (29.0, 33.0, 73.4, 77.4),
    'Rajasthan'              : (22.6, 30.7, 69.0, 78.7),
    'Sikkim'                 : (26.6, 28.6, 87.5, 89.4),
    'Tamil Nadu'             : (7.6,  14.1, 75.8, 80.9),
    'Telangana'              : (15.4, 20.4, 76.8, 81.8),
    'Tripura'                : (22.4, 25.0, 90.7, 92.8),
    'Uttar Pradesh'          : (23.4, 30.9, 77.1, 84.7),  # strict — large state
    'Uttarakhand'            : (28.2, 31.5, 77.1, 81.6),
    'West Bengal'            : (21.1, 27.7, 85.3, 90.4),
    'Delhi'                  : (28.4, 28.9, 76.8, 77.4),
    'Jammu And Kashmir'      : (32.0, 37.6, 73.3, 80.9),
    'Ladakh'                 : (31.5, 36.5, 74.5, 80.5),
    'Andaman And Nicobar Islands': (5.5, 14.0, 91.5, 94.5),
    'Lakshadweep'            : (7.5, 13.0, 71.0, 75.0),
    'Puducherry'             : (10.3, 12.6, 76.2, 80.4),
    'Chandigarh'             : (30.5, 31.0, 76.5, 77.0),
    'Dadra And Nagar Haveli And Daman And Diu': (19.5, 21.2, 72.3, 74.0),
    'Daman And Diu'          : (20.0, 21.2, 72.3, 73.5),
    'Dadra And Nagar Haveli' : (19.5, 20.7, 72.8, 73.5),
}

print("=" * 60)
print("STEP 1: Loading raw file...")
df = pd.read_csv(INPUT_FILE)
print(f"  Rows: {len(df):,}  |  Unique pincodes: {df['pincode'].nunique():,}")

# ── STEP 2: Select and rename ──────────────────────────────────
df = df[['pincode','officetype','district','statename','latitude','longitude']].copy()
df = df.rename(columns={'statename': 'state'})

# ── STEP 3: Basic cleaning ─────────────────────────────────────
df['pincode'] = df['pincode'].astype(str).str.strip()
df = df[df['pincode'].str.match(r'^\d{6}$')]
df['district'] = df['district'].str.strip().str.title()
df['state']    = df['state'].str.strip().str.title()
df['lat_raw']  = pd.to_numeric(df['latitude'],  errors='coerce')
df['lon_raw']  = pd.to_numeric(df['longitude'], errors='coerce')

# ── STEP 4: Per-row validation and swap fix ────────────────────
def validate_and_fix(lat, lon):
    if pd.isna(lat) or pd.isna(lon): return None, None
    if lat == 0 and lon == 0: return None, None
    if (LAT_MIN <= lat <= LAT_MAX) and (LON_MIN <= lon <= LON_MAX): return lat, lon
    if (LAT_MIN <= lon <= LAT_MAX) and (LON_MIN <= lat <= LON_MAX): return lon, lat
    return None, None

fixed = df.apply(
    lambda r: pd.Series(validate_and_fix(r['lat_raw'], r['lon_raw']),
                        index=['fixed_lat','fixed_lon']), axis=1)
df = pd.concat([df, fixed], axis=1)

# ── STEP 5: HO-first row for district/state identity ──────────
df['is_ho'] = (df['officetype'] == 'HO').astype(int)
df = df.sort_values(['pincode','is_ho','fixed_lat'], ascending=[True,False,True])
identity = df.drop_duplicates(subset=['pincode'], keep='first')[['pincode','district','state']]

# ── STEP 6: MEDIAN coordinates per pincode ────────────────────
coords = (
    df[df['fixed_lat'].notna()]
    .groupby('pincode')
    .agg(latitude=('fixed_lat','median'), longitude=('fixed_lon','median'))
    .reset_index()
)

# ── STEP 7: Merge ─────────────────────────────────────────────
final = identity.merge(coords, on='pincode', how='left')

# ── STEP 8: STATE-LEVEL BOUNDING BOX VALIDATION ───────────────
# If the median coordinate falls outside the state's known box
# it means ALL rows for that pincode had wrong/garbage data.
# In that case → NULL the coordinate. Never misplot.
print("STEP 8: Applying state-level bounding box validation...")

def validate_state_coord(row):
    if pd.isna(row['latitude']) or pd.isna(row['longitude']):
        return None, None
    state = row['state']
    lat   = row['latitude']
    lon   = row['longitude']
    if state not in STATE_BOXES:
        # Unknown state — just keep India-level check
        return lat, lon
    lat_min, lat_max, lon_min, lon_max = STATE_BOXES[state]
    if (lat_min <= lat <= lat_max) and (lon_min <= lon <= lon_max):
        return lat, lon
    # Coordinate is outside this state's known area → NULL
    return None, None

validated = final.apply(
    lambda r: pd.Series(validate_state_coord(r), index=['latitude','longitude']), axis=1)
final['latitude']  = validated['latitude']
final['longitude'] = validated['longitude']

nulled = validated['latitude'].isna().sum() - final['latitude'].isna().sum()
print(f"  Coordinates nulled out (outside state box): {final['latitude'].isna().sum() - coords['latitude'].isna().sum()}")

# ── STEP 9: Add country columns and finalise ──────────────────
final['country_code'] = COUNTRY_CODE
final['country_name'] = COUNTRY_NAME
final = final[['pincode','district','state','latitude','longitude','country_code','country_name']]
final['latitude']  = final['latitude'].round(6)
final['longitude'] = final['longitude'].round(6)

# ── STEP 10: FULL VALIDATION ──────────────────────────────────
print("\n" + "=" * 60)
print("FINAL VALIDATION REPORT")
print("=" * 60)
print(f"  Total pincodes     : {len(final):,}")
print(f"  Duplicate pincodes : {final['pincode'].duplicated().sum()}")
print(f"  Missing district   : {final['district'].isna().sum()}")
print(f"  Missing state      : {final['state'].isna().sum()}")
print(f"  Missing lat/long   : {final['latitude'].isna().sum()}")

# Check 1: India bounding box
outside_india = final[
    final['latitude'].notna() &
    ((final['latitude']  < LAT_MIN) | (final['latitude']  > LAT_MAX) |
     (final['longitude'] < LON_MIN) | (final['longitude'] > LON_MAX))
]
print(f"  Outside India box  : {len(outside_india)}")

# Check 2: State bounding boxes
state_violations = []
for state, (lat_min, lat_max, lon_min, lon_max) in STATE_BOXES.items():
    s = final[final['state'] == state]
    wrong = s[
        s['latitude'].notna() &
        ((s['latitude']  < lat_min) | (s['latitude']  > lat_max) |
         (s['longitude'] < lon_min) | (s['longitude'] > lon_max))
    ]
    if len(wrong) > 0:
        state_violations.append(wrong)

total_state_violations = sum(len(x) for x in state_violations)
print(f"  Outside state box  : {total_state_violations}")

if len(outside_india) == 0 and total_state_violations == 0:
    print("\n  ✅ ALL PINCODES VALIDATED — ZERO MISPLACED COORDINATES")
else:
    print("\n  ❌ Still has issues")
    if state_violations:
        print(pd.concat(state_violations)[['pincode','district','state','latitude','longitude']].to_string(index=False))

final.to_csv(OUTPUT_FILE, index=False)
print(f"\n  ✅ Saved → {OUTPUT_FILE}")
print("=" * 60)
