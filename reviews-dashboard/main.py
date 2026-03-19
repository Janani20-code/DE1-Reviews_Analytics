from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
import os
import json

app = FastAPI(title="Reviews Analytics API")

@app.get("/health")
def health():
    return {"status": "ok", "cube_url": CUBE_URL}
# Allow Streamlit to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Cube.dev connection details ──────────────────────────
CUBE_URL  = "http://localhost:4000/cubejs-api/v1/load"
CUBE_TOKEN = "dd91b79d4c3bf7e40e611c02fd1bd7e40cc0e691d3abe8c682b47a38fa3e426d5fe9c39db615ea6fdaecfda418dde3871011db365fa535f8befb17931100014e"
HEADERS   = {"Authorization": f"Bearer {CUBE_TOKEN}"}

def query_cube(query: dict):
    """
    Sends query to Cube.dev as proper JSON string.
    Cube translates it into BigQuery SQL and returns rows.
    """
    try:
        response = requests.get(
            CUBE_URL,
            headers=HEADERS,
            params={"query": json.dumps(query)}  # proper JSON not str()
        )
        if response.status_code != 200:
            raise HTTPException(
                status_code=500,
                detail=f"Cube error: {response.text}"
            )
        data = response.json()
        return data.get("data", [])
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail="Cannot reach Cube.dev. Is it running on port 4000?"
        )



# ── Endpoint 1: Reviews count + avg rating by product ───
@app.get("/reviews/by-product")
def reviews_by_product():
    """
    Returns total reviews and average rating
    grouped by each product title.
    Used for: bar chart in Streamlit.
    """
    query = {
        "measures": [
            "stg_reviews.count",
            "stg_reviews.avgRating"
        ],
        "dimensions": [
            "stg_reviews.productTitle"
        ],
        "order": {
            "stg_reviews.count": "desc"
        }
    }
    return query_cube(query)


# ── Endpoint 2: Review trend over time ──────────────────
@app.get("/reviews/over-time")
def reviews_over_time():
    """
    Returns review count grouped by month.
    Falls back to grouping by year if month fails.
    """
    query = {
        "measures": [
            "stg_reviews.count"
        ],
        "timeDimensions": [
            {
                "dimension": "stg_reviews.reviewDate",
                "granularity": "month"
            }
        ]
    }
    try:
        result = query_cube(query)
        return result
    except Exception as e:
        # If time dimension fails, return grouped by rating instead
        raise HTTPException(
            status_code=500,
            detail=f"Time query failed: {str(e)}"
        )


# ── Endpoint 3: Verified vs unverified ──────────────────
@app.get("/reviews/verified")
def reviews_verified():
    """
    Returns count of verified vs unverified reviews
    per product. Used for: grouped bar or pie chart.
    """
    query = {
        "measures": [
            "stg_reviews.verifiedCount",
            "stg_reviews.unverifiedCount"
        ],
        "dimensions": [
            "stg_reviews.productTitle"
        ]
    }
    return query_cube(query)


# ── Endpoint 4: Rating distribution (1 to 5 stars) ──────
@app.get("/reviews/rating-distribution")
def rating_distribution():
    """
    Returns count of reviews grouped by star rating label.
    Used for: pie chart or donut chart.
    """
    query = {
        "measures": [
            "stg_reviews.count"
        ],
        "dimensions": [
            "stg_reviews.ratingLabel"
        ],
        "order": {
            "stg_reviews.ratingLabel": "asc"
        }
    }
    return query_cube(query)


# ── Endpoint 5: Product stats from fct_reviews ──────────
@app.get("/products/stats")
def product_stats():
    """
    Returns total reviews and avg rating per product
    from the fct_reviews cube (aggregated table).
    Used for: summary table in Streamlit.
    """
    query = {
        "measures": [
            "fct_reviews.totalReviews",
            "fct_reviews.avgRating",
            "fct_reviews.lowRatedProductCount"
        ],
        "dimensions": [
            "fct_reviews.productId",
            "fct_reviews.ratingBucket"
        ],
        "order": {
            "fct_reviews.totalReviews": "desc"
        }
    }
    return query_cube(query)