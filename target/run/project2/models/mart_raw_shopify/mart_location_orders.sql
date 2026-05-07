
  
    

    create or replace table `twinbirds-analytics`.`mart_raw_shopify`.`mart_location_orders`
      
    
    

    
    OPTIONS()
    as (
      
with base as (
    select 
        order_id, 
        customer_id, 
        order_date, 
        extract(year from order_date) as order_year, 
        extract(month from order_date) as order_month, 
        format_date('%B', order_date) as order_month_name, 
        line_items_quantity as product_quantity, 
        total_price as revenue, 
        ship_country, 
        ship_state, 
        ship_district, 
        ship_zip, 
        ship_latitude, 
        ship_longitude, 
        bill_country, 
        bill_country_code, 
        bill_state, 
        bill_district, 
        bill_latitude, 
        bill_longitude 
    from `twinbirds-analytics`.`staging_raw_shopify`.`stg_orders` 
    where lower(financial_status) = 'paid' 
      and customer_id is not null 
      and ship_zip is not null
),

-- India-only subset — reused by state_agg, pincode_agg, global_kpi
india_base as (
    select * 
    from base 
    where ship_country = 'India'
),

district_centroids as (
    select 
        ship_country, 
        ship_state, 
        ship_district, 
        -- Use APPROX_QUANTILES for Median in BigQuery
        APPROX_QUANTILES(ship_latitude, 2)[OFFSET(1)] as fixed_latitude, 
        APPROX_QUANTILES(ship_longitude, 2)[OFFSET(1)] as fixed_longitude 
    from india_base 
    where ship_latitude is not null 
      and ship_longitude is not null 
      and ship_district is not null 
    group by ship_country, ship_state, ship_district
),

state_centroids as (
    select 
        ship_state, 
        avg(ship_latitude) as state_lat, 
        avg(ship_longitude) as state_long 
    from india_base 
    where ship_latitude is not null 
      and ship_longitude is not null 
      and ship_state is not null 
    group by ship_state
),

global_kpi as (
    select 
        'global' as geo_level, 
        cast(null as string) as country, 
        cast(null as string) as state, 
        cast(null as string) as district, 
        cast(null as float64) as latitude, 
        cast(null as float64) as longitude, 
        cast(null as string) as district_location, 
        count(distinct order_id) as total_orders, 
        sum(product_quantity) as total_items_sold, 
        sum(revenue) as total_revenue, 
        order_year, 
        order_month, 
        order_month_name 
    from base 
    group by order_year, order_month, order_month_name
),

state_agg as (
    select 
        'state' as geo_level, 
        ship_country as country, 
        ship_state as state, 
        cast(null as string) as district, 
        cast(null as float64) as latitude, 
        cast(null as float64) as longitude, 
        cast(null as string) as district_location, 
        count(distinct order_id) as total_orders, 
        sum(product_quantity) as total_items_sold, 
        sum(revenue) as total_revenue, 
        order_year, 
        order_month, 
        order_month_name 
    from india_base 
    group by ship_country, ship_state, order_year, order_month, order_month_name
),

district_agg as (
    select 
        'district' as geo_level, 
        b.ship_country as country, 
        b.ship_state as state, 
        b.ship_district as district, 
        max(coalesce(c.fixed_latitude,  s.state_lat))  as latitude,
        max(coalesce(c.fixed_longitude, s.state_long)) as longitude,
        max(concat(
            cast(round(coalesce(c.fixed_latitude,  s.state_lat),  6) as string),
            ', ',
            cast(round(coalesce(c.fixed_longitude, s.state_long), 6) as string)
            )) as district_location,
        count(distinct b.order_id) as total_orders, 
        sum(b.product_quantity) as total_items_sold, 
        sum(b.revenue) as total_revenue, 
        b.order_year, 
        b.order_month, 
        b.order_month_name 
    from india_base b 
    left join district_centroids c 
        on c.ship_district = b.ship_district 
       and c.ship_state = b.ship_state 
    left join state_centroids s 
        on s.ship_state = b.ship_state 
    where b.ship_district is not null 
    group by 
        b.ship_country, 
        b.ship_state, 
        b.ship_district, 
        b.order_year, 
        b.order_month, 
        b.order_month_name
)

select * from district_agg
    );
  