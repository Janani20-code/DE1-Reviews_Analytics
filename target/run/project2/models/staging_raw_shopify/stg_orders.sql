

  create or replace view `twinbirds-analytics`.`staging_raw_shopify`.`stg_orders`
  OPTIONS()
  as 


with src as (
    select *
    from `twinbirds-analytics`.`raw_shopify`.`orders`
),


cleaned as (
    select
        -- ORDER IDENTITY
        cast(o.id as int64)                                                      as order_id,
        safe_cast(
            json_value(o.customer, '$.default_address.customer_id') as int64
        )                                                                        as customer_id,

        -- ORDER STATUS & VALUE
        nullif(trim(cast(o.financial_status as string)), '')                     as financial_status,
        safe_cast(o.total_price as numeric)                                      as total_price,
        -- RENAMED: updated_date → order_date
        date(safe_cast(o.updated_at as timestamp))                               as order_date,

        -- PRODUCT QUANTITY
        (
            select sum(safe_cast(json_value(li, '$.quantity') as int64))
            from unnest(json_query_array(o.line_items, '$')) as li
        )                                                                        as line_items_quantity,

        -- -------------------------------------------------------
        -- RAW SHIPPING FIELDS
        -- -------------------------------------------------------
        upper(nullif(trim(
            json_value(o.shipping_address, '$.country_code')
        ), ''))                                                                  as ship_country_code_raw,

        nullif(trim(
            json_value(o.shipping_address, '$.country')
        ), '')                                                                   as ship_country_raw,

        nullif(trim(json_value(o.shipping_address, '$.city')),     '')          as ship_city,
        nullif(trim(json_value(o.shipping_address, '$.province')), '')          as ship_province,

        nullif(
        regexp_extract(
            regexp_replace(
                upper(trim(json_value(o.shipping_address, '$.zip'))),
            r'[^0-9]',
             ''  
            ),
        r'(\d{6})'
    ),
    ''
) as ship_zip,

        -- Shipping lat/long from Shopify JSON
        -- Used as fallback when pincode seed lat/long is NULL
        safe_cast(
            json_value(o.shipping_address, '$.latitude') as float64
        )                                                                        as ship_lat_raw,
        safe_cast(
            json_value(o.shipping_address, '$.longitude') as float64
        )                                                                        as ship_long_raw,

        -- -------------------------------------------------------
        -- RAW BILLING FIELDS
        -- -------------------------------------------------------
        upper(nullif(trim(
            json_value(o.billing_address, '$.country_code')
        ), ''))                                                                  as bill_country_code_raw,

        nullif(trim(
            json_value(o.billing_address, '$.country')
        ), '')                                                                   as bill_country_raw,

        nullif(trim(json_value(o.billing_address, '$.city')),     '')          as bill_city,
        nullif(trim(json_value(o.billing_address, '$.province')), '')          as bill_province,

        nullif(
            regexp_extract(
                regexp_replace(
                    upper(trim(json_value(o.billing_address, '$.zip'))),
                    r'[^0-9]', 
                    ''
                    ),
        r'(\d{6})'
    ),
    ''
     ) as bill_zip,
        -- Billing lat/long — extracted for international_user_purchase
        -- Tells us where the paying customer is geographically located
        -- even when the product ships to a different country
        safe_cast(
            json_value(o.billing_address, '$.latitude') as float64
        )                                                                        as bill_lat_raw,
        safe_cast(
            json_value(o.billing_address, '$.longitude') as float64
        )                                                                        as bill_long_raw

    from src o
),

country_mapped as (
    select
        c.*,

        -- SHIPPING COUNTRY NAME (final clean value)
        case
            when c.ship_country_raw     is null and c.ship_country_code_raw is not null then cm1.country_name
            when c.ship_country_code_raw is null and c.ship_country_raw      is not null then cm2.country_name
            when c.ship_country_raw     is null and c.ship_country_code_raw is null      then null
            else cm1.country_name
        end                                                                      as ship_country,

        -- SHIPPING COUNTRY CODE (final clean value)
        case
            when c.ship_country_raw     is null and c.ship_country_code_raw is not null then cm1.country_code
            when c.ship_country_code_raw is null and c.ship_country_raw      is not null then cm2.country_code
            when c.ship_country_raw     is null and c.ship_country_code_raw is null      then null
            else cm1.country_code
        end                                                                      as ship_country_code,

        -- BILLING COUNTRY NAME
        case
            when c.bill_country_raw     is null and c.bill_country_code_raw is not null then cm3.country_name
            when c.bill_country_code_raw is null and c.bill_country_raw      is not null then cm4.country_name
            when c.bill_country_raw     is null and c.bill_country_code_raw is null      then null
            else cm3.country_name
        end                                                                      as bill_country,

        -- BILLING COUNTRY CODE
        case
            when c.bill_country_raw     is null and c.bill_country_code_raw is not null then cm3.country_code
            when c.bill_country_code_raw is null and c.bill_country_raw      is not null then cm4.country_code
            when c.bill_country_raw     is null and c.bill_country_code_raw is null      then null
            else cm3.country_code
        end                                                                      as bill_country_code

    from cleaned c

    left join `twinbirds-analytics`.`staging_raw_shopify`.`iso_country_master` cm1
        on c.ship_country_code_raw = cm1.country_code
    left join `twinbirds-analytics`.`staging_raw_shopify`.`iso_country_master` cm2
        on lower(c.ship_country_raw) = lower(cm2.country_name)
    left join `twinbirds-analytics`.`staging_raw_shopify`.`iso_country_master` cm3
        on c.bill_country_code_raw = cm3.country_code
    left join `twinbirds-analytics`.`staging_raw_shopify`.`iso_country_master` cm4
        on lower(c.bill_country_raw) = lower(cm4.country_name)
),

enriched as (
    select
        o.*,
        p1.district  as ship_district_seed,
        p1.state     as ship_state_seed,
        p1.latitude  as ship_lat_seed,
        p1.longitude as ship_long_seed,

        p2.district  as bill_district_seed,
        p2.state     as bill_state_seed,
        p2.latitude  as bill_lat_seed,
        p2.longitude as bill_long_seed

    from country_mapped o

    left join `twinbirds-analytics`.`staging_raw_shopify`.`government_pincode_location_master` p1
        on  o.ship_zip          = cast(p1.pincode as string)
        and  o.ship_country_code = p1.country_code

    left join `twinbirds-analytics`.`staging_raw_shopify`.`government_pincode_location_master` p2
    on  o.bill_zip          = cast(p2.pincode as string)
    and o.bill_country_code = p2.country_code
    and o.bill_country_code = 'IN'
),

final_resolved as (
    select
        e.*,
        e.ship_state_seed    as ship_state_final,
        e.ship_district_seed as ship_district_final,
        case
    when e.ship_country_code = 'IN' then
        coalesce(
            e.ship_lat_seed,
            case
                when e.ship_lat_raw  between 8.0  and 37.6
                 and e.ship_long_raw between 68.0 and 97.4
                then e.ship_lat_raw
            end
        )
    else e.ship_lat_raw
end as ship_latitude,

    case
    when e.ship_country_code = 'IN' then
        coalesce(
            e.ship_long_seed,
            case
                when e.ship_lat_raw  between 8.0  and 37.6
                 and e.ship_long_raw between 68.0 and 97.4
                then e.ship_long_raw
            end
        )
    else e.ship_long_raw
end as ship_longitude,
        e.bill_state_seed    as bill_state_final,
        e.bill_district_seed as bill_district_final,
        e.bill_lat_seed      as bill_latitude,
        e.bill_long_seed     as bill_longitude
    from enriched e
)

select
    order_id,
    customer_id,
    order_date,
    financial_status,
    total_price,
    line_items_quantity,

    ship_country_code,
    ship_country,
    ship_state_final                                     as ship_state,
    ship_district_final  as ship_district,
    ship_zip,
    ship_latitude,
    ship_longitude,

    bill_country_code,
    bill_country,
    bill_state_final    as bill_state,
    bill_district_final as bill_district,
    bill_zip,
    bill_latitude,
    bill_longitude

from final_resolved;

