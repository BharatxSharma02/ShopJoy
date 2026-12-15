
-- ShopJoy: Atomic product and variant inventory adjustments.
-- Products without variants use products.stock_quantity.
-- Products with variants use product_variants.stock_quantity.

drop function if exists public.adjust_product_inventory(uuid, integer, text);
drop function if exists public.adjust_product_inventory(uuid, uuid, integer, text);

create or replace function public.adjust_product_inventory(
  p_product_id uuid,
  p_variant_id uuid,
  p_change integer,
  p_reason text
)
returns table (
  product_id uuid,
  variant_id uuid,
  quantity_change integer,
  previous_quantity integer,
  new_quantity integer,
  movement_id uuid
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_previous_quantity integer;
  v_new_quantity integer;
  v_has_variants boolean;
  v_movement_id uuid;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception using
      errcode = 'P0001',
      message = 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = v_user_id
      and ar.role in ('owner', 'admin', 'inventory_manager')
  ) then
    raise exception using
      errcode = 'P0001',
      message = 'Inventory permission required';
  end if;

  if p_product_id is null then
    raise exception using
      errcode = 'P0001',
      message = 'Product ID is required';
  end if;

  if p_change is null or p_change = 0 then
    raise exception using
      errcode = 'P0001',
      message = 'Stock change must be non-zero';
  end if;

  if p_reason is null
     or length(btrim(p_reason)) < 3
     or length(btrim(p_reason)) > 500 then
    raise exception using
      errcode = 'P0001',
      message = 'Reason must contain 3 to 500 characters';
  end if;

  -- Lock the parent product first to serialize adjustments.
  perform 1
  from public.products p
  where p.id = p_product_id
  for update;

  if not found then
    raise exception using
      errcode = 'P0001',
      message = 'Product not found';
  end if;

  select exists (
    select 1
    from public.product_variants pv
    where pv.product_id = p_product_id
  )
  into v_has_variants;

  if p_variant_id is null then

    if v_has_variants then
      raise exception using
        errcode = 'P0001',
        message = 'This product uses variant-level inventory';
    end if;

    select p.stock_quantity
    into v_previous_quantity
    from public.products p
    where p.id = p_product_id;

    v_new_quantity := v_previous_quantity + p_change;

    if v_new_quantity < 0 then
      raise exception using
        errcode = 'P0001',
        message = 'Stock cannot become negative';
    end if;

    update public.products
    set
      stock_quantity = v_new_quantity,
      updated_at = now()
    where id = p_product_id;

  else

    if not v_has_variants then
      raise exception using
        errcode = 'P0001',
        message = 'Product does not use variant-level inventory';
    end if;

    select pv.stock_quantity
    into v_previous_quantity
    from public.product_variants pv
    where pv.id = p_variant_id
      and pv.product_id = p_product_id
    for update;

    if not found then
      raise exception using
        errcode = 'P0001',
        message = 'Variant not found for this product';
    end if;

    v_new_quantity := v_previous_quantity + p_change;

    if v_new_quantity < 0 then
      raise exception using
        errcode = 'P0001',
        message = 'Stock cannot become negative';
    end if;

    update public.product_variants
    set
      stock_quantity = v_new_quantity,
      updated_at = now()
    where id = p_variant_id
      and product_id = p_product_id;

  end if;

  insert into public.inventory_movements (
    product_id,
    variant_id,
    quantity_change,
    previous_quantity,
    new_quantity,
    reason,
    created_by
  )
  values (
    p_product_id,
    p_variant_id,
    p_change,
    v_previous_quantity,
    v_new_quantity,
    btrim(p_reason),
    v_user_id
  )
  returning id into v_movement_id;

  return query
  select
    p_product_id,
    p_variant_id,
    p_change,
    v_previous_quantity,
    v_new_quantity,
    v_movement_id;
end;
$$;

revoke all on function public.adjust_product_inventory(uuid, uuid, integer, text)
from public;

grant execute on function public.adjust_product_inventory(uuid, uuid, integer, text)
to authenticated;
