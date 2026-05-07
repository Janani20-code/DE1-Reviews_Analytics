
{{ config(materialized='view', schema='staging_raw_shopify') }}

with src as (
  select *
  from {{ source('raw_shopify', 'customer_address') }}
),

cleaned as (
  select
    cast(id as int64) as customer_address_id,
    cast(customer_id as int64) as customer_id,
    -- `default` is a BigQuery reserved word, so quote the column name
    coalesce(cast(`default` as bool), false) as is_default,

    nullif(trim(address1), '') as address1,
    nullif(trim(address2), '') as address2,

    -- standardize city/state/country fields for mapping + slicers
    nullif(trim(city), '') as city,
    -- In your raw data, some rows have city missing and a city-like value in address2.
    -- Keep address2 untouched, but provide a fallback field for maps.
    case
      when nullif(trim(city), '') is null then nullif(trim(address2), '')
      else null
    end as city_inferred,
    nullif(trim(province), '') as province,
    upper(nullif(trim(province_code), '')) as province_code,

    -- zip as string (don’t cast to number)
    nullif(trim(zip), '') as zip,

    nullif(trim(country), '') as country,
    -- raw table column is `country_code` (not county_code)
    upper(nullif(trim(country_code), '')) as country_code,
    nullif(trim(country_name), '') as country_name
  from src
)

select * from cleaned