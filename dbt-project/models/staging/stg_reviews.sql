-- models/stg_reviews.sql

select
    reviewid as review_id,
    asin as product_id,
    username,
    title,
    text as review_text,

    -- convert rating
    safe_cast(regexp_extract(rating, r'\d+(?:\.\d+)?')as float64) as rating,

    -- convert helpful count
    safe_cast(numberofhelpful as int64) as helpful_count,

    -- extract date string and parse to date
    parse_date('%e %B %Y', regexp_extract(date, r'\d{1,2}\s+[a-zA-Z]+\s+\d{4}')) as review_date,

    verified,
    locale,
    producttitle as product_title,

    _airbyte_extracted_at

from `bigquery-connection-airbyte.raw_reviews.stg_amazon_reviews_raw`