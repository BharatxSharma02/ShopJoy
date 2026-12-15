
# ShopJoy Orders Backend API

## Status
Initial API foundation created.
Not deployed. Not connected to a live Supabase project.

## Implemented endpoints

### 1. Order listing
File: backend/supabase/functions/admin-orders/index.ts

Method: GET

Permission: orders:read

Features:
- Paginated order listing.
- Filter by order_status.
- Filter by payment_status.
- Search by order number.
- Includes order item snapshots.
- Newest orders appear first.

### 2. Order details
File: backend/supabase/functions/admin-orders/details.ts

Method: GET

Permission: orders:read

Query parameter:
- id: Order UUID.

Returns:
- Order details.
- Order item snapshots.
- Payment records.
- Refund records.

### 3. Order status update
File: backend/supabase/functions/admin-orders/update-status.ts

Method: PATCH

Permission: orders:write

Query parameter:
- id: Order UUID.

Accepted order statuses:
- pending
- confirmed
- processing
- shipped
- delivered
- cancelled
- returned

Initial transition rules:
- pending -> confirmed or cancelled
- confirmed -> processing or cancelled
- processing -> shipped or cancelled
- shipped -> delivered or returned
- delivered -> returned
- cancelled -> no further transition
- returned -> no further transition

Payment status cannot be changed through this endpoint.

Paid orders cannot be cancelled through this basic endpoint.

## Database fields

The endpoints use the following verified schema fields:

### orders
- id
- user_id
- address_id
- order_number
- subtotal
- shipping_charge
- discount
- total_amount
- currency
- payment_status
- order_status
- customer_email_snapshot
- customer_phone_snapshot
- shipping_address_snapshot
- created_at
- updated_at

### order_items
- id
- order_id
- product_id
- variant_id
- product_name_snapshot
- sku_snapshot
- unit_price
- quantity
- line_total
- created_at

### payments
- id
- order_id
- provider
- provider_reference
- amount
- currency
- payment_status
- payment_method
- created_at
- updated_at

### refunds
- id
- order_id
- payment_id
- provider_reference
- amount
- reason
- refund_status
- created_at
- updated_at

## Required security and reliability work

Before deployment:

1. Verify RLS policies and database grants for every queried table.
2. Confirm admin role permissions for order read and write.
3. Add transactional order status changes.
4. Add immutable order status audit history.
5. Add cancellation and inventory restoration workflow.
6. Add verified payment webhook processing.
7. Add idempotency protection.
8. Add refund processing through the payment provider.
9. Prevent unauthorized access to customer personal information.
10. Add automated API tests.
11. Review status transitions against actual fulfilment and return policies.

## Important limitations

- These are initial Edge Function implementations.
- No live database connection exists yet.
- No payment gateway is configured.
- No shipping provider is connected.
- No actual customer orders are being processed.
- The initial status transition logic is not a complete fulfilment workflow.
- Search currently targets order number, not customer name or email.
- Status updates currently do not create an audit record.
- Database permissions and RLS have not been verified for deployment.

## Next milestone

Complete Orders API security, audit logging, transaction design and automated tests before connecting it to Admin Studio.
