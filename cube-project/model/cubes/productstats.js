cube(`fct_reviews`, {
    sql: `SELECT * FROM \`bigquery-connection-airbyte.raw_reviews.fct_reviews\``,

    measures: {

        totalReviews: {
            sql: `total_reviews`,
            type: `sum`,
            title: `Total Reviews`
        },

        avgRating: {
            sql: `avg_rating`,
            type: `avg`,
            title: `Average Rating`
        },

        productCount: {
            type: `count`,
            title: `Total Products`
        },

        lowRatedProductCount: {
            sql: `CASE WHEN avg_rating < 3 THEN 1 ELSE 0 END`,
            type: `sum`,
            title: `Low Rated Products (below 3)`
        },

        highRatedProductCount: {
            sql: `CASE WHEN avg_rating >= 4 THEN 1 ELSE 0 END`,
            type: `sum`,
            title: `High Rated Products (4+)`
        }
    },

    dimensions: {

        productId: {
            sql: `product_id`,
            type: `string`,
            primaryKey: true,
            title: `Product ID`
        },

        ratingBucket: {
            type: `string`,
            case: {
                when: [
                    { sql: `${CUBE}.avg_rating >= 4.5`, label: `Excellent (4.5-5)` },
                    { sql: `${CUBE}.avg_rating >= 4.0`, label: `Good (4.0-4.4)` },
                    { sql: `${CUBE}.avg_rating >= 3.0`, label: `Average (3.0-3.9)` },
                    { sql: `${CUBE}.avg_rating >= 2.0`, label: `Poor (2.0-2.9)` }
                ],
                else: { label: `Very Poor (below 2)` }
            },
            title: `Rating Bucket`
        }
    }
});