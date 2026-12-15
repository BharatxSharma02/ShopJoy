
# ShopJoy — Inventory Management Module

## Status
Frontend inventory module implemented.
Build check submitted by user.
Comprehensive browser testing deferred until feature completion.

## Features implemented
- Inventory dashboard with product count and total stock.
- In-stock, low-stock and out-of-stock summaries.
- Product and category search.
- Stock status filters.
- Add-stock and remove-stock adjustments.
- Positive whole-number quantity validation.
- Prevents stock from going below zero.
- Requires a reason for each stock adjustment.
- Recent inventory movement history.
- Low-stock alerts.
- Manual refresh control.

## Shared local storage
- Product records: `shopjoy-admin-products`
- Inventory history: `shopjoy-inventory-history`
- Product stock is shared with the Admin Product Manager.
- Inventory history is limited to the latest 200 movements.

## Current rules
- Low-stock threshold: 5 units.
- Stock quantity must be a non-negative whole number.
- Every recorded movement stores product, previous stock, new stock, change, reason and timestamp.

## Important limitations
- Data is stored in the current browser's localStorage.
- No backend or database connection exists yet.
- Data is not synchronized across devices or browsers.
- No concurrency-safe stock transactions.
- Local browser history is not a secure audit trail.
- Admin access is not yet protected by real authentication.
- Demo products and stock are not verified real inventory.

## Files involved
- `frontend/src/admin/data/adminStore.ts`
- `frontend/src/admin/pages/InventoryPage.tsx`
- `frontend/src/admin/pages/InventoryPage.css`
- `frontend/src/admin/pages/AdminDashboard.tsx`

## Testing policy
The user has chosen to postpone comprehensive manual browser testing until the storefront and Admin Studio are fully developed and connected to the real backend/database.

## Next milestone
Orders Management Module.

After the admin modules are developed, the project will move toward backend, database, authentication and shared storefront/admin integration.
