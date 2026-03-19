cube(`stg_reviews`, {
  sql: `SELECT * FROM \`bigquery-connection-airbyte.raw_reviews.stg_reviews\``,

  measures: {

    count: {
      type: `count`,
      title: `Total Reviews`
    },

    avgRating: {
      sql: `rating`,
      type: `avg`,
      title: `Average Rating`
    },

    totalHelpfulCount: {
      sql: `helpful_count`,
      type: `sum`,
      title: `Total Helpful Votes`
    },

    // verified is a STRING 'true'/'false' from dbt source
    verifiedCount: {
      sql: `CASE WHEN LOWER(CAST(verified AS STRING)) = 'true' THEN 1 ELSE 0 END`,
      type: `sum`,
      title: `Verified Reviews`
    },

    unverifiedCount: {
      sql: `CASE WHEN LOWER(CAST(verified AS STRING)) = 'false' THEN 1 ELSE 0 END`,
      type: `sum`,
      title: `Unverified Reviews`
    },

    fiveStarCount: {
      sql: `CASE WHEN rating = 5 THEN 1 ELSE 0 END`,
      type: `sum`,
      title: `5-Star Reviews`
    },

    lowRatingCount: {
      sql: `CASE WHEN rating < 3 THEN 1 ELSE 0 END`,
      type: `sum`,
      title: `Low Rating Reviews (below 3)`
    }
  },

  dimensions: {

    reviewId: {
      sql: `review_id`,
      type: `string`,
      primaryKey: true,
      title: `Review ID`
    },

    productId: {
      sql: `product_id`,
      type: `string`,
      title: `Product ID`
    },

    productTitle: {
      sql: `product_title`,
      type: `string`,
      title: `Product Name`
    },

    username: {
      sql: `username`,
      type: `string`,
      title: `Reviewer`
    },

    rating: {
      sql: `rating`,
      type: `number`,
      title: `Star Rating`
    },

    ratingLabel: {
      type: `string`,
      case: {
        when: [
          { sql: `${CUBE}.rating = 5`, label: `5 Stars` },
          { sql: `${CUBE}.rating = 4`, label: `4 Stars` },
          { sql: `${CUBE}.rating = 3`, label: `3 Stars` },
          { sql: `${CUBE}.rating = 2`, label: `2 Stars` },
          { sql: `${CUBE}.rating = 1`, label: `1 Star` }
        ],
        else: { label: `Unrated` }
      },
      title: `Rating Label`
    },

    verified: {
      sql: `LOWER(CAST(verified AS STRING))`,
      type: `string`,
      title: `Verified Purchase`
    },

    locale: {
      sql: `COALESCE(locale, 'Unknown')`,
      type: `string`,
      title: `Locale / Region`
    },

    // review_date is DATE from dbt — TIMESTAMP cast fixes time dimension
    reviewDate: {
      sql: `CAST(review_date AS TIMESTAMP)`,
      type: `time`,
      title: `Review Date`
    },

    title: {
      sql: `title`,
      type: `string`,
      title: `Review Title`
    }
  },

  joins: {
    fct_reviews: {
      sql: `${CUBE}.product_id = ${fct_reviews}.product_id`,
      relationship: `belongsTo`
    }
  }
});