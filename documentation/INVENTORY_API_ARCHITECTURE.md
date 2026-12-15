
# SHOPJOY — INVENTORY API ARCHITECTURE

## 1. Status

Status: Architecture planning.
Database connection: Not configured.
API deployment: Not completed.

## 2. Objectives

The Inventory API will manage product stock safely and maintain a complete movement history.

## 3. Planned Operations

- Read inventory summary.
- Read individual product stock.
- Search and filter inventory.
- Adjust stock with a mandatory reason.
- View stock movement history.
- Identify low-stock products.
- Identify out-of-stock products.

## 4. Stock Adjustment Requirements

Every adjustment must record:

- Product ID
- Previous stock
- Quantity changed
- New stock
- Reason
- Admin user ID
- Timestamp

Stock must never become negative.

## 5. Transaction Safety

Stock adjustment and inventory movement creation must happen in one database transaction.

If either operation fails, both operations must roll back.

Concurrent adjustments must not overwrite one another.

## 6. Authorization

Planned permissions:

- inventory:read
- inventory:write

Every protected endpoint must verify the authenticated admin and required permission.

## 7. Inventory Ownership

Products without variants use product-level stock.

Products with variants must use variant-level stock.

The system must not count both levels as independent available inventory.

This rule must be enforced consistently in catalogue, checkout and reporting.

## 8. Planned Endpoint Files

backend/supabase/functions/admin-inventory/

- index.ts — inventory listing and summary
- details.ts — individual inventory details
- adjust.ts — safe stock adjustment
- history.ts — movement history

## 9. Security Requirements

- Never trust stock values sent by the browser.
- Validate product and variant ownership.
- Never allow negative stock.
- Require an adjustment reason.
- Record the authenticated admin identity.
- Protect inventory history from unauthorized modification.
- Use database transactions or secure database functions.

## 10. Deployment Requirements

Before deployment:

1. Verify exact database column names.
2. Create and review transactional SQL functions.
3. Verify RLS and SQL grants.
4. Add authorization and concurrency tests.
5. Connect the Admin Studio to the API.
6. Test stock adjustments and rollback behaviour.

## 11. Current Milestone

Inventory API architecture has been documented.

No live inventory operation is available yet.
