
# SHOPJOY — INVENTORY API

## 1. Status

Status: Initial implementation created.
Database: Not connected.
SQL function: Draft created, not executed.
Deployment: Not completed.
Testing: Deferred until final integration.

## 2. Endpoint Files

Location:
backend/supabase/functions/admin-inventory/

| File | Method | Purpose |
|---|---|---|
| index.ts | GET | Inventory listing and filters |
| details.ts | GET | Individual product inventory |
| adjust.ts | POST | Transactional stock adjustment |
| history.ts | GET | Inventory movement history |

## 3. Authorization

Required permissions:

- inventory:read
- inventory:write

All endpoints use the shared admin authorization utility.

## 4. Inventory Listing

Supports:

- Pagination
- Product name search
- In-stock filter
- Low-stock filter
- Out-of-stock filter
- Product status exclusion for archived products

Current low-stock threshold: 5 units.

## 5. Inventory Details

Returns:

- Product identity
- SKU
- Category
- Stock quantity
- Stock status
- Product status
- Latest 10 inventory movements

## 6. Stock Adjustment

The adjust endpoint calls the database function:

adjust_product_inventory

It requires:

- Product UUID
- Non-zero integer stock change
- Adjustment reason

The intended database transaction updates stock and creates a movement record atomically.

## 7. Movement History

Supports:

- Product-specific history
- Pagination
- Newest-first ordering
- Previous stock
- Quantity changed
- New stock
- Reason
- Admin identity
- Timestamp

## 8. Important Inventory Rules

- Stock must never become negative.
- Every manual adjustment must have a reason.
- Every adjustment must create an audit record.
- Concurrent changes must be serialized safely.
- Products with variants must use variant-level stock.
- Product-level and variant-level quantities must not be double-counted.
- Checkout stock reservation must use a separate transactional flow.

## 9. Required Security Review

1. Verify inventory_movements column names.
2. Verify admin_roles column names and allowed roles.
3. Verify database grants and RLS policies.
4. Review SECURITY INVOKER function permissions.
5. Verify RPC response shape.
6. Prevent general product update API from bypassing inventory history.
7. Add tests for concurrent changes and rollback.
8. Verify variant-level inventory handling.
9. Verify admin identity is recorded correctly.

## 10. Current Milestone

Inventory API initial code and architecture documentation have been created.

This module is not deployed and must not be treated as live inventory management.
