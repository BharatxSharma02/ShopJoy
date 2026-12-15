
# SHOPJOY — ADMIN PRODUCTS API

## 1. Status

Status: Initial implementation created.
Database connection: Not configured.
Supabase deployment: Not completed.
End-to-end testing: Deferred until project completion.

## 2. Implemented Endpoint Files

Location:
backend/supabase/functions/admin-products/

| File | Method | Purpose |
|---|---|---|
| index.ts | POST | Create product |
| update.ts | PATCH | Update product |
| list.ts | GET | List and filter products |
| details.ts | GET | Retrieve product details |
| archive.ts | POST | Archive a product |

## 3. Authorization

Endpoints use the shared admin authorization utility.

Required permissions:
- products:read
- products:write

Actual role assignment and database permissions are not configured.

## 4. Product Creation

Supports:
- Name
- Slug
- Description
- Category
- Selling price
- Compare-at price
- Initial stock quantity
- Draft or active status
- Optional SKU

Image upload is intentionally separate.

## 5. Product Updates

Supports:
- Name
- Slug
- Description
- Category
- Selling price
- Compare-at price
- Stock quantity
- Product status

Important: Stock changes must eventually be routed through the dedicated inventory module so every adjustment has an audit record.

## 6. Product Listing

Supports:
- Pagination
- Search by product name
- Status filter
- Category filter
- Total record count

## 7. Product Details

Returns:
- Product information
- Product images
- Active variants
- Prices and stock quantities

Internal cost price and SKU are not included in the response.

## 8. Product Archiving

Products are archived instead of permanently deleted.

This helps preserve references from:
- Historical orders
- Reports
- Inventory records
- Audit history

## 9. Required Work Before Deployment

1. Match all queried column names against the actual SQL schema.
2. Verify admin permission definitions and role assignments.
3. Review RLS policies and SQL grants.
4. Add transactional audit logging.
5. Prevent direct stock changes through the general product update endpoint.
6. Add request and authorization tests.
7. Verify image and variant relationships.
8. Configure Supabase environment variables.
9. Deploy and test all endpoints.

## 10. Important Security Rules

- Never expose service-role credentials in frontend code.
- Never expose internal cost prices publicly.
- Verify admin authorization on every protected request.
- Do not trust frontend prices or stock quantities.
- Preserve historical order data.
- Use database transactions for operations requiring multiple related writes.

## 11. Current Milestone

Admin Products API initial code files and documentation have been created.

This is not a production-ready or deployed API yet.
