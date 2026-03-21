# DE1 — Reviews Analytics Project

> A complete modern data stack project built during my internship, implementing two analytics paths from a single data source.

---

## Live Dashboard

- **Looker Studio Dashboard** → [View Live Report](https://lookerstudio.google.com/reporting/645b6985-2f20-4257-950d-8d6ab3664ef0/page/XoXsF)
- **Streamlit Dashboard** → `http://localhost:8501` (run locally)
- **FastAPI Docs** → `http://localhost:8000/docs` (run locally)

---

## Architecture Overview
```
Neon Postgres → Airbyte → BigQuery → dbt
                                      |
               ┌──────────────────────┴──────────────────────┐
               |                                              |
        Path A (Non-coder)                        Path B (Coder)
        Looker Studio                    Cube.dev → FastAPI → Streamlit
   Direct BigQuery connect                  Full Python dashboard
```

---

## Tech Stack

| Layer | Tool | Purpose | Path |
|---|---|---|---|
| Source | Neon Postgres | Cloud hosted source database | Both |
| Ingestion | Airbyte | Syncs Postgres data into BigQuery | Both |
| Storage | BigQuery | Cloud data warehouse | Both |
| Transformation | dbt | Cleans and models raw data into usable tables | Both |
| BI Dashboard | Looker Studio | Drag and drop dashboards for non-coders | Path A |
| Metrics Layer | Cube.dev | Defines reusable measures and dimensions | Path B |
| API Layer | FastAPI | REST API that exposes data to the dashboard | Path B |
| Visualization | Streamlit | Interactive Python dashboard for coders | Path B |

---

## Project Structure
```
DE1-Reviews_Analytics/
│
├── cube-project/              Cube.dev semantic layer
│   ├── model/
│   │   └── cubes/
│   │       ├── stg_reviews.js
│   │       └── fct_reviews.js
│   └── .env.example
│
├── reviews-dashboard/         Python application layer
│   ├── main.py                FastAPI server
│   ├── dashboard.py           Streamlit dashboard
│   └── requirements.txt
│
├── dbt-project/               Data transformation layer
│   ├── models/
│   │   ├── staging/
│   │   │   └── stg_reviews.sql
│   │   └── marts/
│   │       └── fct_reviews.sql
│   └── dbt_project.yml
│
├── keys/                      GCP keys (gitignored)
├── .gitignore
└── README.md
```

---

## Path A — Looker Studio (Non-coder)

For business users and team leads who want quick visual insights without writing code.

[View Live Looker Studio Dashboard](https://lookerstudio.google.com/reporting/645b6985-2f20-4257-950d-8d6ab3664ef0/page/XoXsF)

Steps to connect your own data:
1. Go to [lookerstudio.google.com](https://lookerstudio.google.com)
2. Click **Create → Report → Add data → BigQuery**
3. Select project **bigquery-connection-airbyte → raw_reviews**
4. Choose **stg_reviews** or **fct_reviews** table
5. Drag and drop fields to build charts instantly

---

## Path B — FastAPI + Streamlit (Coder)

For developers who want full control over the data pipeline and dashboard logic.

### How it works
```
BigQuery → dbt → Cube.dev (port 4000) → FastAPI (port 8000) → Streamlit (port 8501)
```

### Prerequisites
- Node.js 16+
- Python 3.10+
- BigQuery service account key in `keys/` folder
- Cube.dev, FastAPI and Streamlit running simultaneously

### Step 1 — Start Cube.dev
```bash
cd cube-project
cp .env.example .env
npm install
npm run dev
```
Cube starts at: http://localhost:4000

### Step 2 — Start FastAPI
```bash
cd reviews-dashboard
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API docs at: http://localhost:8000/docs

### Step 3 — Start Streamlit
```bash
streamlit run dashboard.py
```
Dashboard at: http://localhost:8501

---

## Dashboard Features

| Chart | Description |
|---|---|
| Overview metrics | Total reviews, avg rating, top product |
| Reviews by product | Bar chart of review count per product |
| Avg rating by product | Color coded rating comparison |
| Review trend over time | Monthly line chart |
| Verified vs unverified | Grouped bar chart |
| Rating distribution | Pie chart of 1 to 5 star ratings |
| Product stats table | Color gradient summary table |

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| /health | GET | Check if API is running |
| /reviews/by-product | GET | Review count and avg rating per product |
| /reviews/over-time | GET | Monthly review count trend |
| /reviews/verified | GET | Verified vs unverified breakdown |
| /reviews/rating-distribution | GET | Star rating breakdown |
| /products/stats | GET | Product summary from fct_reviews |

---

## Data Flow
```
1. Raw data lives in Neon Postgres (cloud database)
        |
2. Airbyte syncs it automatically into BigQuery
        |
3. dbt transforms raw tables into clean models
        stg_reviews  — cleaned review records
        fct_reviews  — aggregated product stats
        |
4. Cube.dev reads dbt models and exposes metrics via REST API
        |
5. FastAPI calls Cube and serves clean endpoints
        |
6. Streamlit calls FastAPI and renders interactive charts
```

---

## Security

- All credentials stored in `.env` files — never committed to git
- BigQuery service account key stored in `keys/` — gitignored
- dbt `profiles.yml` — gitignored
- See `.env.example` in each folder for required variables

---

## Quick Start
```bash
# 1. Clone the repo
git clone https://github.com/Janani20-code/DE1-Reviews_Analytics.git
cd DE1-Reviews_Analytics

# 2. Add your credentials
cp cube-project/.env.example cube-project/.env

# 3. Start Cube.dev
cd cube-project && npm install && npm run dev

# 4. Start FastAPI
cd ../reviews-dashboard
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 5. Start Streamlit
streamlit run dashboard.py
```

---
> Built by Janani | End-to-end Data Engineering Project | March 2026
