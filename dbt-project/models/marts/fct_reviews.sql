select
    product_id,
    count(*) as total_reviews,
    avg(rating) as avg_rating
from {{ ref('stg_reviews') }}
group by 1