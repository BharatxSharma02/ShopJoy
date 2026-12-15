
-- SHOPJOY: Transaction-safe inventory adjustment
-- Draft only. Review against the actual schema before execution.

CREATE OR REPLACE FUNCTION public.adjust_product_inventory(
    p_product_id UUID,
    p_change INTEGER,
    p_reason TEXT
)
RETURNS TABLE (
    product_id UUID,
    previous_stock INTEGER,
    quantity_changed INTEGER,
    new_stock INTEGER,
    movement_id UUID
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_previous_stock INTEGER;
    v_new_stock INTEGER;
    v_movement_id UUID;
    v_admin_id UUID;
    v_reason TEXT;
BEGIN
    v_admin_id := auth.uid();
    v_reason := pg_catalog.btrim(p_reason);

    IF v_admin_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_change IS NULL OR p_change = 0 THEN
        RAISE EXCEPTION 'Stock change must not be zero';
    END IF;

    IF v_reason IS NULL OR v_reason = '' OR
       pg_catalog.length(v_reason) > 500 THEN
        RAISE EXCEPTION 'A valid adjustment reason is required';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.admin_roles AS ar
        WHERE ar.user_id = v_admin_id
          AND ar.role IN ('owner', 'admin', 'inventory_manager')
    ) THEN
        RAISE EXCEPTION 'Inventory permission denied';
    END IF;

    SELECT p.stock_quantity
    INTO v_previous_stock
    FROM public.products AS p
    WHERE p.id = p_product_id
      AND p.status <> 'archived'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product not found or archived';
    END IF;

    IF v_previous_stock + p_change < 0 THEN
        RAISE EXCEPTION 'Insufficient stock';
    END IF;

    v_new_stock := v_previous_stock + p_change;

    UPDATE public.products AS p
    SET stock_quantity = v_new_stock,
        updated_at = pg_catalog.now()
    WHERE p.id = p_product_id;

    INSERT INTO public.inventory_movements (
        product_id,
        change,
        previous_stock,
        new_stock,
        reason,
        created_by
    )
    VALUES (
        p_product_id,
        p_change,
        v_previous_stock,
        v_new_stock,
        v_reason,
        v_admin_id
    )
    RETURNING id INTO v_movement_id;

    RETURN QUERY
    SELECT
        p_product_id,
        v_previous_stock,
        p_change,
        v_new_stock,
        v_movement_id;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_product_inventory(
    UUID, INTEGER, TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.adjust_product_inventory(
    UUID, INTEGER, TEXT
) TO authenticated;
