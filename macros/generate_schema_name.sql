{% macro generate_schema_name(custom_schema_name, node) -%}
  {#-
    Default dbt behavior is often: target.schema + '_' + custom_schema_name.
    We want schemas to be EXACTLY the custom schema when provided:
    - staging_raw_shopify
    - mart_raw_shopify
  -#}
  {%- if custom_schema_name is none -%}
    {{ target.schema }}
  {%- else -%}
    {{ custom_schema_name | trim }}
  {%- endif -%}
{%- endmacro %}

