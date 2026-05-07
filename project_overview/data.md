📊 PROJECT OVERVIEW — LOCATION ANALYTICS PIPELINE
🔹 1. Objective

This project builds a location-based analytics pipeline on Shopify order data to answer:

Where are customers from?
Where are orders coming from?
How many products are sold per location?
How much revenue is generated per location?

It supports:

KPI cards (customers, orders, revenue, items)
Geographic maps (India + global)
Drilldown: Country → State → District → Pincode
🔹 2. Architecture Overview
RAW DATA (Shopify Orders)
        ↓
STAGING (stg_orders)
        ↓
MART (mart_location_orders)
        ↓
LOOKER STUDIO DASHBOARD
🔹 3. Project Structure
project2/
│
├── models/
│   ├── staging_raw_shopify/
│   │   └── stg_orders.sql
│   └── mart_raw_shopify/
│       └── mart_location_orders.sql
│
├── seeds/
│   ├── government_pincode_location_master.csv
│   └── iso_country_master.csv
│
├── scripts/
│   ├── raw_data/
│   │   └── raw_pincode.csv
│   └── build_pincode_master_v4.py
│
├── macros/
│   └── generate_schema_name.sql
│
└── dbt_project.yml
🔹 4. STAGING LAYER — stg_orders

📄 Source:

🎯 Purpose
Clean raw Shopify data
Extract JSON fields
Standardize country mapping
Classify purchase type
Map pincode → district/state/lat-long
🔸 Key Transformations
1. JSON Extraction
json_value(o.shipping_address, '$.zip')

Extracts:

zip
country
city
province
latitude / longitude
2. ZIP Cleaning
regexp_extract(..., r'(\d{6})')

✔ Keeps only valid Indian 6-digit pincodes
❌ Removes junk like: ZIP560001

3. Country Mapping

Uses:

{{ ref('iso_country_master') }}

✔ Resolves country_code ↔ country_name
✔ Handles missing values using fallback logic

4. Purchase Type Classification
case
  when ship_country = bill_country and ship_zip = bill_zip → Direct Purchase
  when ship_country = bill_country and ship_zip != bill_zip → Domestic Gifting
  when ship_country != bill_country → International User Purchase
5. Pincode Enrichment
{{ ref('government_pincode_location_master') }}

Adds:

district
state
latitude
longitude
6. Latitude/Longitude Fix (Critical)

India bounding box applied:

lat between 8.0 and 37.6
lon between 68.0 and 97.4

✔ Prevents wrong mapping (e.g., Finland, Africa)

✅ Output Columns
order_id
customer_id
order_date
purchase_type
country_final
ship_state
ship_district
ship_zip
ship_latitude / longitude
🔹 5. MART LAYER — mart_location_orders

📄 Source:

🎯 Purpose

Prepare data for dashboard usage

🔸 Aggregation Levels
1. GLOBAL KPI
geo_level = 'global'

Used for:

Total Customers
Total Orders
Total Revenue
Total Items
2. STATE LEVEL
geo_level = 'state'

Used for:

India map (Region level)
3. PINCODE LEVEL
geo_level = 'pincode'

Used for:

District drilldown
Accurate map plotting
4. INTERNATIONAL LEVEL
geo_level = 'international'

Used for:

Global map
International orders only
⚠️ Important Design Rule
Each geo_level must be filtered in Looker

Otherwise:
❌ Double counting happens

🔹 6. SEEDS
1. iso_country_master
country_code
country_name

Used for:
✔ Country standardization

2. government_pincode_location_master

Generated using script:

📄 Source:

Contains:

pincode
district
state
latitude
longitude
country_code
country_name
🔹 7. PINCODE CLEANING SCRIPT
File: build_pincode_master_v4.py
🎯 Purpose

Fix inaccurate government data

🔸 Key Fixes
1. Swap detection

Fix lat/long swapped values

2. Median calculation
median instead of mean

✔ Avoids outliers

3. State bounding validation

Each state has allowed coordinates

✔ If outside → set NULL
✔ Prevents wrong map plotting

🔹 8. MACROS
generate_schema_name

Overrides dbt default:

❌ default:

dev_staging_raw_shopify

✅ now:

staging_raw_shopify
🔹 9. DASHBOARD LOGIC
KPI Buttons
Total Customers
Total Orders
Total Items Sold
Total Revenue
Map Behavior
Level	Field Used
Country	country
State	state
District	pincode
Drilldown Flow
India → State → Pincode
🔹 10. CURRENT KNOWN ISSUES
Some pincodes appear outside India


🔹  11.🎯 Final Output (Dashboard Goal)

The dashboard should behave similar to:

👉 https://www.incovid19.org/

UI Behavior Requirement

Just like Incovid dashboard:

Incovid	Your Dashboard
Confirmed	Total Customers
Active	Total Orders
Recovered	Items Sold
Deceased	Total Revenue
✅ Interaction Logic
4 KPI buttons at top:
Total Customers
Total Orders
Items Sold
Total Revenue

👉 When user clicks a KPI:

Map updates dynamically
Bubble size changes based on selected metric
✅ Drilldown Behavior

Same as Incovid:

India → State → District

Your version:

Country → State → District (via pincode)
🔥 Important Design Decision
Display → District
Plot → Pincode or better suggestion to show District because if we shows each pincode location then it looks clumpsy to avoid better suggestion
to show district but best logic

✔ District used for readability
✔ Pincode used for accuracy (avoids wrong country mapping)

🔹 12. FUTURE FEATURES
1. Time Filters
Monthly view
Yearly view
2. Purchase Type Filter
Direct Purchase
Domestic Gifting
International Purchase
3. Advanced Dashboard
Toggle-based metrics
Drilldown hierarchy
Better UX like Incovid