import streamlit as st
import requests
import pandas as pd
import plotly.express as px

# ── Page config ──────────────────────────────────────────
st.set_page_config(
    page_title="Reviews Analytics Dashboard",
    page_icon="star",
    layout="wide"
)

st.title("Product Reviews Analytics Dashboard")
st.caption("Data source: BigQuery via Cube.dev and FastAPI")

FASTAPI_URL = "http://localhost:8000"

# ── Helper to call FastAPI ───────────────────────────────
def fetch(endpoint):
    """
    Calls a FastAPI endpoint and returns a DataFrame.
    If the call fails it shows an error in Streamlit.
    """
    try:
        response = requests.get(f"{FASTAPI_URL}{endpoint}")
        response.raise_for_status()
        return pd.DataFrame(response.json())
    except Exception as e:
        st.error(f"Failed to fetch {endpoint}: {e}")
        return pd.DataFrame()

# ── Row 1: Summary metrics ───────────────────────────────
st.subheader("Overview")
col1, col2, col3, col4 = st.columns(4)

df_product = fetch("/reviews/by-product")

if not df_product.empty:
    # Rename cube field names to readable labels
    df_product.columns = [
        c.replace("stg_reviews.", "") for c in df_product.columns
    ]
    total   = int(df_product["count"].sum())
    avg_rat = round(float(df_product["avgRating"].mean()), 2)
    products = len(df_product)

    col1.metric("Total Reviews",   total)
    col2.metric("Avg Rating",      f"{avg_rat} / 5")
    col3.metric("Total Products",  products)
    col4.metric("Top Product",     df_product.iloc[0]["productTitle"][:30])

# ── Row 2: Reviews by product + Avg rating ───────────────
st.subheader("Reviews by Product")
col_a, col_b = st.columns(2)

if not df_product.empty:
    df_product.columns = [
        c.replace("stg_reviews.", "") for c in df_product.columns
    ]
    # Shorten long product names to first 20 chars
    df_product["shortName"] = df_product["productTitle"].str[:20] + "..."

with col_a:
    if not df_product.empty:
        fig = px.bar(
            df_product,
            x="shortName",
            y="count",
            title="Total Reviews per Product",
            color="count",
            color_continuous_scale="Blues",
            labels={"count": "Reviews", "shortName": "Product"},
            hover_data={"productTitle": True}  # show full name on hover
        )
        fig.update_xaxes(tickangle=0)  # straight labels now
        st.plotly_chart(fig, use_container_width=True)

with col_b:
    if not df_product.empty:
        fig2 = px.bar(
            df_product,
            x="shortName",
            y="avgRating",
            title="Average Rating per Product",
            color="avgRating",
            color_continuous_scale="RdYlGn",
            range_color=[1, 5],
            labels={"avgRating": "Avg Rating", "shortName": "Product"},
            hover_data={"productTitle": True}
        )
        fig2.update_xaxes(tickangle=0)
        st.plotly_chart(fig2, use_container_width=True)

# ── Row 3: Review trend over time ────────────────────────
st.subheader("Review Trend Over Time")
df_time = fetch("/reviews/over-time")

if not df_time.empty:
    # Clean column names
    df_time.columns = [c.replace("stg_reviews.", "") for c in df_time.columns]

    # Find whichever column contains the date
    time_col = next(
        (c for c in df_time.columns if "review" in c.lower() or "date" in c.lower()),
        df_time.columns[0]  # fallback to first column
    )

    df_time[time_col] = df_time[time_col].astype(str)

    fig3 = px.line(
        df_time,
        x=time_col,
        y="count",
        title="Monthly Review Count",
        markers=True,
        labels={"count": "Reviews", time_col: "Month"}
    )
    st.plotly_chart(fig3, use_container_width=True)
else:
    st.info("No time data available yet.")

# ── Row 4: Verified vs Unverified + Rating distribution ──
st.subheader("Review Quality Breakdown")
col_c, col_d = st.columns(2)

with col_c:
    df_verified = fetch("/reviews/verified")
    if not df_verified.empty:
        # Clean ALL column names first
        df_verified.columns = [
            c.replace("stg_reviews.", "") for c in df_verified.columns
        ]

        # Shorten product names same as other charts
        df_verified["shortName"] = df_verified["productTitle"].str[:20] + "..."

        df_melt = df_verified.melt(
            id_vars=["shortName"],
            value_vars=["verifiedCount", "unverifiedCount"],
            var_name="Type",
            value_name="Count"
        )
        df_melt["Type"] = df_melt["Type"].replace({
            "verifiedCount": "Verified",
            "unverifiedCount": "Unverified"
        })
        fig4 = px.bar(
            df_melt,
            x="shortName",
            y="Count",
            color="Type",
            barmode="group",
            title="Verified vs Unverified Reviews",
            color_discrete_map={
                "Verified": "#2ecc71",
                "Unverified": "#e74c3c"
            },
            labels={"shortName": "Product", "Count": "Reviews"}
        )
        fig4.update_xaxes(tickangle=0)
        st.plotly_chart(fig4, use_container_width=True)
    else:
        st.info("No verified data available.")

with col_d:
    df_rating = fetch("/reviews/rating-distribution")
    if not df_rating.empty:
        df_rating.columns = [
            c.replace("stg_reviews.", "") for c in df_rating.columns
        ]
        fig5 = px.pie(
            df_rating,
            names="ratingLabel",
            values="count",
            title="Rating Distribution (1-5 Stars)",
            color_discrete_sequence=px.colors.qualitative.Set3
        )
        st.plotly_chart(fig5, use_container_width=True)

# ── Row 5: Product stats table ───────────────────────────
st.subheader("Product Stats Table")
df_stats = fetch("/products/stats")

if not df_stats.empty:
    df_stats.columns = [
        c.replace("fct_reviews.", "") for c in df_stats.columns
    ]
    st.dataframe(
        df_stats.style.background_gradient(
            subset=["avgRating"],
            cmap="RdYlGn"
        ),
        use_container_width=True
    )