
{{ config(materialized='view', schema='staging_raw_shopify') }}

with src as (
  select *
  from {{ source('raw_shopify', 'customers') }}
),

cleaned as (
  select
    cast(id as int64) as customer_id,
    safe_cast(total_spent as numeric) as total_spent,
    safe_cast(orders_count as int64) as orders_count,

    -- Customers table has a JSON object column `default_address`
    nullif(trim(json_value(default_address, '$.address1')), '') as default_address1,
    nullif(trim(json_value(default_address, '$.address2')), '') as default_address2,
    nullif(trim(json_value(default_address, '$.city')), '') as default_city,
    nullif(trim(json_value(default_address, '$.province')), '') as default_province,
    nullif(trim(json_value(default_address, '$.province_code')), '') as default_province_code,

    -- keep zip as string (some zips have leading zeros in some countries)
    nullif(regexp_replace(trim(json_value(default_address, '$.zip')), r'\s+', ''), '') as default_zip,

    -- country fields (your raw JSON uses both country_code and country_name)
    nullif(trim(json_value(default_address, '$.country')), '') as default_country,
    upper(nullif(trim(json_value(default_address, '$.country_code')), '')) as default_country_code,
    nullif(trim(json_value(default_address, '$.country_name')), '') as default_country_name,

    -- ids inside default_address
    safe_cast(json_value(default_address, '$.customer_id') as int64) as default_address_customer_id,
    safe_cast(json_value(default_address, '$.id') as int64) as default_customer_address_id
  from src
)

select * from cleaned