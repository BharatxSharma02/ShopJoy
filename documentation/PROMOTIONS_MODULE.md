
# ShopJoy — Promotions & Discount Management

## Status
Initial frontend Promotions module implemented.
Connected to Admin Dashboard.
Production build completed successfully.
Manual browser testing deferred until feature completion.

## Features
- Create discount promotions.
- Edit existing promotions.
- Delete promotions.
- Unique coupon code validation.
- Percentage discounts.
- Fixed-amount discounts.
- Minimum order value.
- Usage limit.
- Expiry date.
- Active and inactive status.
- Search by coupon code or promotion title.
- Filter all, active, inactive and expired promotions.
- Summary statistics.
- Refresh promotion list.

## Validation
- Coupon code must contain 3–24 permitted characters.
- Duplicate coupon codes are rejected.
- Percentage discount must be between 1 and 100.
- Fixed discount must be greater than zero.
- Minimum order value must be a non-negative whole number.
- Usage limit must be at least one.
- Expiry date must be today or later.

## Local storage
Storage key: `shopjoy-admin-promotions`

Promotions are stored in the current browser only.

## Files
- `frontend/src/admin/pages/PromotionsPage.tsx`
- `frontend/src/admin/pages/PromotionsPage.css`
- `frontend/src/admin/pages/AdminDashboard.tsx`

## Current limitations
- No backend/database connection.
- No real checkout integration.
- Coupon redemption is not implemented.
- Discount calculations are not applied to cart totals.
- Usage counts are demo records and are not automatically updated.
- Usage limits are not enforced during checkout.
- No campaign scheduling or customer targeting.
- Local browser storage is not secure or shared between devices.

## Security
All coupon rules and discount calculations must eventually be validated on the server. Client-side values must never be trusted for payment or order totals.

## Testing policy
Comprehensive browser and end-to-end testing will be performed after storefront and Admin Studio are integrated with the shared backend/database.

## Next milestone
GitHub checkpoint, followed by the next Admin Studio operational module.
