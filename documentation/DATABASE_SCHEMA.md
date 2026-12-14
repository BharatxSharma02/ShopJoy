
# SHOPJOY — DATABASE SCHEMA PLAN

## 1. Database Technology
Proposed database: PostgreSQL through Supabase.

Status: Proposed, not connected or implemented.

## 2. Planned Tables

### profiles
Purpose: Customer profile information.
- id
- full_name
- phone
- created_at
- updated_at

### addresses
Purpose: Customer delivery addresses.
- id
- user_id
- full_name
- phone
- address_line_1
- address_line_2
- city
- state
- postal_code
- country
- created_at

### categories
Purpose: Product category management.
- id
- name
- slug
- description
- image_url
- is_active
- created_at

### products
Purpose: Product catalogue.
- id
- category_id
- name
- slug
- description
- price
- compare_at_price
- sku
- stock_quantity
- is_active
- created_at
- updated_at

### product_images
Purpose: Product image management.
- id
- product_id
- image_url
- alt_text
- display_order

### product_variants
Purpose: Product options such as size and colour.
- id
- product_id
- variant_name
- variant_value
- sku
- price_adjustment
- stock_quantity

### carts
Purpose: Customer shopping carts.
- id
- user_id
- created_at
- updated_at

### cart_items
Purpose: Products in shopping carts.
- id
- cart_id
- product_id
- variant_id
- quantity

### wishlists
Purpose: Saved products.
- id
- user_id
- product_id
- created_at

### orders
Purpose: Customer orders.
- id
- user_id
- address_id
- order_number
- subtotal
- shipping_charge
- discount
- total_amount
- payment_status
- order_status
- created_at

### order_items
Purpose: Products included in orders.
- id
- order_id
- product_id
- product_name_snapshot
- sku_snapshot
- unit_price
- quantity
- line_total

### payments
Purpose: Payment transaction records.
- id
- order_id
- provider
- provider_reference
- amount
- payment_status
- created_at

### inventory_movements
Purpose: Track stock changes.
- id
- product_id
- quantity_change
- reason
- reference_id
- created_at

### reviews
Purpose: Verified customer product reviews.
- id
- user_id
- product_id
- order_id
- rating
- review_text
- created_at

### admin_roles
Purpose: Administrator authorization.
- id
- user_id
- role
- created_at

## 3. Security Requirements
- Use UUID identifiers where appropriate.
- Enforce foreign-key relationships.
- Apply Row Level Security (RLS).
- Customers must access only their own private records.
- Admin permissions must be checked securely.
- Never expose service-role keys in frontend code.
- Never store raw card information.
- Validate prices and inventory on the server.
- Prevent customers from changing order totals.

## 4. Data Integrity
- Save product and price snapshots in order items.
- Use database transactions for order creation.
- Prevent overselling through atomic stock updates.
- Keep payment and order statuses synchronized.
- Maintain inventory movement history.

## 5. Privacy
- Collect only necessary customer information.
- Protect addresses and phone numbers.
- Define retention and deletion rules.
- Publish a clear privacy policy.

## 6. Pending Implementation
- [ ] Confirm final database architecture.
- [ ] Create database tables.
- [ ] Create relationships and indexes.
- [ ] Implement RLS policies.
- [ ] Test customer permissions.
- [ ] Test admin permissions.
- [ ] Test order and inventory transactions.
- [ ] Configure backup strategy.

IMPORTANT:
This is a preliminary schema plan, not an implemented database.
It may change after the final business and technical architecture is confirmed.
