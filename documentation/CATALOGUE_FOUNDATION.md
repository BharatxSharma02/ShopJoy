
# ShopJoy — Catalogue Foundation

Last updated: 14 December 2026

## 1. Project identity

- Project: ShopJoy
- Type: Multi-category e-commerce storefront
- Repository: https://github.com/BharatxSharma02/ShopJoy
- Local project: `C:\Users\USER\ECOMMERCE-PLATFORM`
- Frontend: React, Vite and TypeScript
- Current stage: Frontend and catalogue architecture development

## 2. Business and launch constraints

- Personal investment must remain ₹0 until the first genuine order.
- Prefer free tools, free tiers and free subdomains.
- No paid APIs, paid hosting, paid advertising or hired developers before that point.
- Never accept orders until supplier availability, fulfilment, shipping, refunds, returns and payment arrangements are verified.
- The initial catalogue target is 30–50 or more genuine products.
- Current sample products are demonstration data, not verified inventory.

## 3. Brand and experience direction

- Working brand: ShopJoy.
- Proposed tagline: Discover More. Love Every Find.
- Direction: premium, editorial, immersive and product-discovery focused.
- Proposed palette: Midnight, Ivory, Champagne and Sage.
- The tagline and final brand/legal availability are not yet verified.

## 4. Catalogue architecture added

### `frontend/src/data/catalogueTypes.ts`

Defines the TypeScript interfaces:

- `CatalogueProduct`
- `CatalogueCategory`
- `ProductImage`
- `ProductVariant`
- `ProductSpecification`

Also defines:

- `ProductStatus`
- `StockStatus`

These are frontend data structures. They are not a connected database or inventory service.

### `frontend/src/data/catalogueCategories.ts`

Defines eight proposed categories:

1. Fashion
2. Electronics
3. Home & Living
4. Accessories
5. Beauty & Personal Care
6. Sports & Fitness
7. Toys & Games
8. Books & Stationery

These categories are proposed catalogue structure. The actual assortment is not finalized.

### `frontend/src/data/catalogueValidation.ts`

Adds `validateProduct()`.

Checks include:

- Required product name, slug, SKU and category
- Slug format
- Positive selling price
- Compare-at price consistency
- Non-negative whole-number stock quantity
- Exactly one primary image when images exist
- Duplicate SKU and slug checks against supplied products

Returns validation errors and warnings. It does not save products or enforce server-side rules.

### `frontend/src/data/catalogueHelpers.ts`

Adds:

- `createSlug()` — generates URL-friendly slugs.
- `calculateDiscountPercentage()` — calculates a discount percentage.
- `deriveStockStatus()` — derives stock status from quantity.
- `toPublicCatalogueProduct()` — removes internal `costPrice` and `sku` fields from the returned public product object.

These helpers are frontend utilities, not a security boundary. Sensitive fields must also be protected by backend/database access rules before a real launch.

## 5. Existing storefront status

Already implemented in the frontend:

- Premium homepage and hero showcase
- Responsive styling and CSS-based depth/hover effects
- Demo product cards and product detail view
- Cart drawer with browser localStorage persistence
- Wishlist drawer with browser localStorage persistence
- Product category filters
- Checkout currently disabled
- WhatsApp contact link remains a placeholder

The existing storefront's original demo product categories are still separate from the new catalogue category definitions. Integration is pending.

## 6. Current limitations

- No connected backend or production database yet.
- No real admin authentication or product management interface yet.
- No verified suppliers or genuine stock records.
- No live payment gateway or order processing.
- Cart and wishlist are browser-local only.
- No real customer accounts or server-synced order history.
- No confirmed WhatsApp number.
- No production launch or checkout readiness.

## 7. Next development milestones

1. Integrate catalogue categories with storefront filtering.
2. Build the admin product-management foundation.
3. Create product entry and editing workflows.
4. Plan database schema and backend access controls.
5. Connect authentication and persistent catalogue storage.
6. Add verified product images, descriptions, prices and supplier data.
7. Build and test cart, checkout and order management.
8. Complete legal, shipping, return and refund policies.
9. Verify free hosting and deployment terms before publishing.
10. Complete launch testing and begin organic customer acquisition.

## 8. Quality checkpoint

The user reported successful frontend production builds after adding:

- Catalogue types
- Catalogue categories
- Product validation
- Catalogue helper utilities

A successful Vite build confirms compilation and bundling. It does not establish production security, database connectivity, supplier readiness, or end-to-end checkout functionality.

## 9. Working rules

- Preserve the ₹0 investment constraint.
- Use complete file replacements for code changes.
- Provide exact Windows paths.
- Put each CMD command in its own code block.
- Avoid repeatedly requesting screenshots, source code or logs when not essential.
- Update project documentation at meaningful milestones.
- Commit and push stable milestones to GitHub.
