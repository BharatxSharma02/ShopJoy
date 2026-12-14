
# ShopJoy — Admin Studio Development Record

Last updated: 14 December 2026

## Admin page

- Entry page: `frontend/admin.html`
- React entry: `frontend/src/admin/main.tsx`
- Dashboard: `frontend/src/admin/pages/AdminDashboard.tsx`
- Dashboard styling: `frontend/src/admin/pages/AdminDashboard.css`
- Vite multi-page build configuration: `frontend/vite.config.ts`

## Product Manager

- Component: `frontend/src/admin/pages/ProductsPage.tsx`
- Styling: `frontend/src/admin/pages/ProductsPage.css`
- Storage key: `shopjoy-admin-products`

### Implemented preview functionality

- Display demo products.
- Add a product.
- Edit an existing product.
- Delete a product after browser confirmation.
- Search by product name and category.
- Select one of the eight proposed catalogue categories.
- Enter selling price and stock quantity.
- Select Active or Draft status.
- Validate product name, price and stock.
- Save product changes in browser localStorage.

## Important limitations

- Product data is stored locally in the current browser only.
- This module does not use the catalogue database or backend.
- It does not update the public storefront.
- It does not provide real authentication or authorization.
- Browser storage can be edited or deleted by the browser user.
- Demo products are not verified inventory.
- The admin URL is not protected merely because it is separate.
- Do not use this preview module to accept real orders.

## Current admin sections

- Overview: preview dashboard.
- Products: local browser-based product manager.
- Categories: planned.
- Inventory: planned.
- Orders: planned.
- Customers: planned.
- Settings: planned.

## Next milestones

1. Connect the admin product manager to the shared catalogue data model.
2. Build category management.
3. Add product images and detailed descriptions.
4. Implement secure admin authentication and server-side authorization.
5. Connect a persistent database.
6. Connect admin-managed products to the public storefront.
7. Add inventory and order management.

## Verification

The user reported a successful Vite production build after integrating the Product Manager.

This verifies successful frontend compilation and bundling, not production security or end-to-end functionality.
