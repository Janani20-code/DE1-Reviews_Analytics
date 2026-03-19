# Antigravity Analytics Project

A complete modern data stack project implementing two analytics paths.

## Architecture

\\\
Neon Postgres → Airbyte → BigQuery → dbt
                                      |
               ┌──────────────────────┴───────────────────────┐
               |                                               |
           Path A (Non-coder)                        Path B (Coder)
           Looker Studio                      Cube.dev → FastAPI → Streamlit
      Direct BigQuery connect                    Full Python dashboard
\\\

## Tech Stack

| Tool | Purpose | Path |
|---|---|---|
| Neon Postgres | Source database | Both |
| Airbyte | Data ingestion to BigQuery | Both |
| BigQuery | Cloud data warehouse | Both |
| dbt | Data transformation | Both |
| Looker Studio | BI dashboard for non-coders | Path A |
| Cube.dev | Semantic metrics layer | Path B |
| FastAPI | REST API layer | Path B |
| Streamlit | Interactive Python dashboard | Path B |

## Project Structure

\\\
antigravity-analytics/
├── cube-project/          Cube.dev semantic layer
│   ├── model/cubes/       Cube definitions
│   │   ├── stg_reviews.js
│   │   └── fct_reviews.js
│   └── .env.example       Credentials template
├── reviews-dashboard/     Python application
│   ├── main.py            FastAPI server
│   ├── dashboard.py       Streamlit dashboard
│   └── requirements.txt
├── dbt-project/           Data transformation
│   ├── models/staging/    stg_reviews.sql
│   └── models/marts/      fct_reviews.sql
├── keys/                  GCP keys (gitignored)
├── .gitignore
└── README.md
\\\

## Path A — Looker Studio

1. Go to lookerstudio.google.com
2. Add data → BigQuery
3. Select bigquery-connection-airbyte → raw_reviews
4. Build charts with drag and drop

## Path B — FastAPI + Streamlit

### Prerequisites
- Node.js 16+
- Python 3.10+
- BigQuery service account key
- Cube.dev running on port 4000

### Run Cube.dev
\\\ash
cd cube-project
cp .env.example .env
npm install
npm run dev
\\\

### Run FastAPI
\\\ash
cd reviews-dashboard
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
\\\

### Run Streamlit
\\\ash
streamlit run dashboard.py
\\\

### Open dashboard
\\\
http://localhost:8501
\\\

## API Endpoints

| Endpoint | Description |
|---|---|
| GET /health | Check API status |
| GET /reviews/by-product | Reviews per product |
| GET /reviews/over-time | Monthly trend |
| GET /reviews/verified | Verified vs unverified |
| GET /reviews/rating-distribution | Star rating breakdown |
| GET /products/stats | Product summary table |

## Security

All credentials are in .env files and the keys/ folder.
These are gitignored and never committed.
See .env.example files for required variables.
