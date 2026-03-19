cube(`stg_amazon_reviews_raw`, {
  sql_table: `raw_reviews.stg_amazon_reviews_raw`,
  
  data_source: `default`,
  
  joins: {
    
  },
  
  dimensions: {
    asin: {
      sql: `asin`,
      type: `string`
    },
    
    countratings: {
      sql: `countratings`,
      type: `string`
    },
    
    countreviews: {
      sql: `countreviews`,
      type: `string`
    },
    
    currentpage: {
      sql: `currentpage`,
      type: `string`
    },
    
    date: {
      sql: `date`,
      type: `string`
    },
    
    domaincode: {
      sql: `domaincode`,
      type: `string`
    },
    
    filters: {
      sql: `filters`,
      type: `string`
    },
    
    imageurllist: {
      sql: `imageurllist`,
      type: `string`
    },
    
    locale: {
      sql: `locale`,
      type: `string`
    },
    
    numberofhelpful: {
      sql: `numberofhelpful`,
      type: `string`
    },
    
    productrating: {
      sql: `productrating`,
      type: `string`
    },
    
    producttitle: {
      sql: `producttitle`,
      type: `string`
    },
    
    profilepath: {
      sql: `profilepath`,
      type: `string`
    },
    
    rating: {
      sql: `rating`,
      type: `string`
    },
    
    reviewid: {
      sql: `reviewid`,
      type: `string`
    },
    
    reviewsummary: {
      sql: `reviewsummary`,
      type: `string`
    },
    
    sortstrategy: {
      sql: `sortstrategy`,
      type: `string`
    },
    
    statuscode: {
      sql: `statuscode`,
      type: `string`
    },
    
    statusmessage: {
      sql: `statusmessage`,
      type: `string`
    },
    
    text: {
      sql: `text`,
      type: `string`
    },
    
    title: {
      sql: `title`,
      type: `string`
    },
    
    username: {
      sql: `username`,
      type: `string`
    },
    
    variationid: {
      sql: `variationid`,
      type: `string`
    },
    
    variationlist: {
      sql: `variationlist`,
      type: `string`
    },
    
    verified: {
      sql: `verified`,
      type: `string`
    },
    
    videourllist: {
      sql: `videourllist`,
      type: `string`
    },
    
    vine: {
      sql: `vine`,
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
