
# ShopJoy — Orders Management Module

## Status
Initial frontend Orders Management module implemented.
Build check submitted by user.
Comprehensive manual browser testing deferred until project feature completion.

## Features
- Orders dashboard summary cards.
- Total order count.
- Pending order count.
- In-fulfilment order count.
- Order value excluding cancelled orders.
- Search by order number, customer name and email.
- Filters for all order statuses.
- Order status updates.
- Order date formatting.
- Empty state when no orders exist.
- Manual refresh.
- Responsive table layout.

## Order statuses
- Pending
- Confirmed
- Processing
- Shipped
- Delivered
- Cancelled

## Local storage
Storage key: `shopjoy-admin-orders`

Order records currently live in the browser's localStorage only.

## Files
- `frontend/src/admin/pages/OrdersPage.tsx`
- `frontend/src/admin/pages/OrdersPage.css`
- `frontend/src/admin/pages/AdminDashboard.tsx`

## Current limitations
- No real storefront checkout connection.
- No real customer orders are being received.
- No backend or database persistence.
- No secure order authorization.
- No payment verification.
- No shipping carrier integration.
- No automated email, SMS or WhatsApp notifications.
- No cancellation/refund workflow.
- No verified customer data.

The current module is a frontend development preview, not a production order-processing system.

## Testing policy
Comprehensive browser and end-to-end testing will happen after the storefront and Admin Studio are connected to the shared backend/database and the planned features are complete.

## Next milestone
Customer Management Module, followed by remaining admin operations and backend integration.
