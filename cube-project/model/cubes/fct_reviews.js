cube(`fct_reviews`, {
  sql_table: `raw_reviews.fct_reviews`,
  
  data_source: `default`,
  
  joins: {
    
  },
  
  dimensions: {
    avg_rating: {
      sql: `avg_rating`,
      type: `string`
    },
    
    product_id: {
      sql: `product_id`,
      type: `string`
    },
    
    total_reviews: {
      sql: `total_reviews`,
      type: `string`
    }
  },
  
  measures: {
    count: {
      type: `count`
    }
  },
  
  pre_aggregations: {
    // Pre-aggregation definitions go here.
    // Learn more in the documentation: https://cube.dev/docs/caching/pre-aggregations/getting-started
  }
});
